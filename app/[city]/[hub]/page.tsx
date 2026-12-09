import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { createServerClient, LISTING_PUBLIC_COLUMNS } from '@/lib/supabase';
import { buildHubItemList } from '@/lib/jsonld';
import { formatTimeRange, hasClockTime, TORONTO_TZ } from '@/lib/datetime';
import { CATEGORIES, CATEGORY_COLOR, CATEGORY_LABEL, CATEGORY_SLUG_LABEL } from '@/lib/categories';
import { getCity, neighbourhoodLabels, popularNeighbourhoods, type CityConfig } from '@/lib/cities';
import SiteFooter from '@/app/components/SiteFooter';
import {
  stripFreeWord,
  buildImageAlt,
  directionsUrlForStop,
  availInfo,
  statusLabel,
  buildCalendarUrl,
  buildGoogleCalendarUrl,
  icsFilename,
} from '@/lib/listing-display';
import { hubIndexable, liveHubListings } from '@/lib/hub-live';
import { hubCopy } from '@/lib/hub-copy';
import { creditFor, withClearedImages } from '@/lib/image-hosts';
import PhotoCredit from '@/app/components/PhotoCredit';
import type { Listing, PseoCategoryStats, PseoNeighbourhoodStats } from '@/types/pseo_types';


// Starter dynamic route for both category hubs (/toronto/free-coffee) and
// neighbourhood hubs (/toronto/kensington-market) under one [hub] segment.
// It resolves [hub] against pseo_category_stats first, then
// pseo_neighbourhood_stats, and 404s if it matches neither.

// This page is backed by a live, frequently-changing Supabase table, not
// content Next.js should cache - without this, the App Router's default
// fetch caching (which patches the global fetch() used internally by
// @supabase/supabase-js) permanently caches whatever the first request to
// each unique [city]/[hub] combination happened to return, including a
// false 404 if that first hit landed before the data existed.
export const dynamic = 'force-dynamic';

// City slugs (just "toronto" today) have no curated lookup table, so they
// fall back to title-casing the slug's words directly.
function titleCase(slug: string): string {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function hubDisplayLabel(hub: string, type: 'category' | 'neighbourhood', city: CityConfig): string {
  if (type === 'category') return CATEGORY_SLUG_LABEL[hub] ?? titleCase(hub);
  // Prefer NEIGHBOURHOOD_SLUG_LABEL's proper casing/punctuation (e.g. "St.
  // Lawrence Market", "Church-Wellesley Village") over titleCase(), which
  // can't reconstruct those - titleCase() only stays as a fallback for a
  // neighbourhood with real listings that hasn't been added to the curated
  // list yet.
  return neighbourhoodLabels(city)[hub] ?? titleCase(hub);
}

// "Today" freshness signal for the <title> tag - computed fresh per
// request (this route is force-dynamic already), not cached. Kept out of
// the visible H1/subheading on purpose: the page lists upcoming listings
// too, not just today's, so claiming "Today" in on-page content would
// reintroduce the exact misleading-copy issue already fixed there.
function currentMonthYear(): string {
  return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: TORONTO_TZ });
}

// Same freshness signal, full date - for the visible on-page badge rather
// than the <title> tag. Phrased as the PAGE's own data being current, not
// as a claim that every listing shown is happening today (the page lists
// upcoming listings too) - same distinction as currentMonthYear() above.
function currentFullDate(): string {
  return new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: TORONTO_TZ });
}

// "View on map" jump-link, pre-filtered via map.html's URL param support
// so a hub page visitor lands on a map already showing this hub's
// listings rather than a blank one they'd have to re-filter themselves.
function buildMapUrl(city: string, hub: string, type: 'category' | 'neighbourhood', hubLabel: string): string {
  if (type === 'category') {
    const category = CATEGORIES.find((c) => c.slug === hub);
    return category ? `/${city}/map?cat=${encodeURIComponent(category.id)}` : `/${city}/map`;
  }
  return `/${city}/map?location=${encodeURIComponent(hubLabel)}`;
}

type Props = { params: Promise<{ city: string; hub: string }> };

async function getHub(city: string, hub: string) {
  const cityConfig = getCity(city);
  if (!cityConfig) return null;
  const supabase = createServerClient();

  const { data: categoryStats } = await supabase
    .from('pseo_category_stats')
    .select('*')
    .eq('city_slug', city)
    .eq('category_slug', hub)
    .maybeSingle<PseoCategoryStats>();

  if (categoryStats) {
    return { type: 'category' as const, stats: categoryStats };
  }

  const { data: neighbourhoodStats } = await supabase
    .from('pseo_neighbourhood_stats')
    .select('*')
    .eq('city_slug', city)
    .eq('neighbourhood_slug', hub)
    .maybeSingle<PseoNeighbourhoodStats>();

  if (neighbourhoodStats) {
    return { type: 'neighbourhood' as const, stats: neighbourhoodStats };
  }

  // pseo_category_stats only has a row for a category once it has at least
  // one active listing, so a real, known category (e.g. fashion, tech)
  // 404s the moment it briefly has zero - even though CATEGORIES (a fixed,
  // known list, unlike neighbourhoods which are free-text) says it's a
  // real page. Synthesize an empty result instead of 404ing.
  if (CATEGORIES.some((c) => c.slug === hub)) {
    return {
      type: 'category' as const,
      stats: {
        city_slug: city,
        category_slug: hub,
        active_listing_count: 0,
        neighbourhood_breakdown: {},
        latest_addition_at: null,
      } satisfies PseoCategoryStats,
    };
  }

  // Same idea as the category fallback above, but neighbourhood text is
  // free-form rather than a fixed enum - NEIGHBOURHOODS is a curated
  // allowlist of real places (mirrors the homepage's own filter-chip
  // list), so only those get an empty-state page instead of 404. An
  // arbitrary/mistyped slug not on that list still correctly 404s.
  if (cityConfig.neighbourhoods.some((n) => n.slug === hub)) {
    return {
      type: 'neighbourhood' as const,
      stats: {
        city_slug: city,
        neighbourhood_slug: hub,
        active_listing_count: 0,
        category_breakdown: {},
        latest_addition_at: null,
      } satisfies PseoNeighbourhoodStats,
    };
  }

  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, hub } = await params;
  const resolved = await getHub(city, hub);
  if (!resolved) return {};

  const cityConfig = getCity(city) as CityConfig;
  const label = hubDisplayLabel(hub, resolved.type, cityConfig);
  const cityLabel = cityConfig.name;
  const monthYear = currentMonthYear();
  // Titles stay under ~60 characters so search results do not cut them off;
  // the month and year (a freshness signal) live in the description instead.
  const title =
    resolved.type === 'category'
      ? `Free ${label} in ${cityLabel} Today | Freebies Near Me`
      : `Free Things in ${label}, ${cityLabel} | Freebies Near Me`;

  // active_listing_count (from the stats view) counts every is_active row
  // regardless of whether its time window has already ended, so it can't be
  // reused here - this counts only listings that haven't wrapped up yet,
  // matching what the page itself actually shows.
  const supabase = createServerClient();
  const filterColumn = resolved.type === 'category' ? 'category_slug' : 'neighbourhood_slug';
  const { data: listings } = await supabase
    .from('listings')
    .select(LISTING_PUBLIC_COLUMNS)
    .eq('city_slug', city)
    .eq(filterColumn, hub)
    .eq('is_active', true)
    .eq('moderation_status', 'approved')
    .returns<Listing[]>();
  const activeCount = liveHubListings(listings ?? []).length;
  const indexable = hubIndexable(listings ?? [], hub, hubCopy(city, hub) !== null);

  const where = resolved.type === 'category' ? `${label.toLowerCase()} in ${cityLabel}` : `${label}, ${cityLabel}`;
  const description =
    activeCount > 0
      ? `${activeCount} free ${activeCount === 1 ? 'listing' : 'listings'} for ${where}, happening now or coming up. Giveaways, samples, classes and pop ups, checked by our team, updated ${monthYear}.`
      : `Free giveaways, samples, classes and pop ups for ${where}. New listings are added every day, checked by our team.`;
  const url = `https://www.freebiesnearme.app/${city}/${hub}`;
  const image = `https://www.freebiesnearme.app/${city}/assets/og-image.png`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // A hub with too few live listings keeps its status code and text but asks
    // search engines not to index it; the links on it can still be followed.
    // The sitemap omits the same hubs (lib/hub-live.ts, hubIndexable).
    ...(indexable ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: 'website',
      siteName: 'Freebies Near Me',
      title,
      description,
      url,
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default async function HubPage({ params }: Props) {
  const { city, hub } = await params;
  const resolved = await getHub(city, hub);
  if (!resolved) notFound();

  // Google Calendar is the default app on nearly every Android device, so
  // Android gets its zero-download "quick add" URL instead of the .ics
  // link everyone else gets - see buildGoogleCalendarUrl()'s comment.
  const userAgent = (await headers()).get('user-agent') || '';
  const isAndroid = /android/i.test(userAgent);

  const supabase = createServerClient();
  const filterColumn = resolved.type === 'category' ? 'category_slug' : 'neighbourhood_slug';
  const { data: listings } = await supabase
    .from('listings')
    .select(LISTING_PUBLIC_COLUMNS)
    .eq('city_slug', city)
    .eq(filterColumn, hub)
    .eq('is_active', true)
    .eq('moderation_status', 'approved')
    .order('start_time', { ascending: true })
    .returns<Listing[]>();

  // Wrapped-up listings stay is_active until the deactivation cron sweeps
  // them, so they'd otherwise still show up here (and inflate the visible
  // count) for however long that gap lasts. Grouped first so a
  // multi-location promo (matching group_id, e.g. Krispy Kreme's downtown
  // locations) reads as one card with multiple stops instead of one card
  // per row - see lib/group-listings.ts.
  const items = liveHubListings(withClearedImages(listings ?? []));
  // map.html's pins only ever show currently-live events, by design (it
  // answers "what can I go to right now," not "what's coming up"). A hub
  // with only upcoming ("soon") listings would send the map CTA into a
  // guaranteed-blank filtered map, so it only shows when there's actually
  // something live to see there.
  const hasLiveListing = items.some((listing) => listing.groupStatus === 'live');
  const cityConfig = getCity(city) as CityConfig;
  const hubLabel = hubDisplayLabel(hub, resolved.type, cityConfig);
  const cityLabel = cityConfig.name;
  const hubUrl = `https://www.freebiesnearme.app/${city}/${hub}`;
  const jsonLd = buildHubItemList(items, hubLabel, hubUrl);
  const about = hubCopy(city, hub);

  return (
    <>
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="hub-wrap">
        <h1 className="hub-title display">
          {resolved.type === 'category' ? (
            <>Free {hubLabel} Pop-ups, Giveaways &amp; Samples in <span className="city-name">{cityLabel}</span></>
          ) : (
            <>Free Pop-ups, Giveaways &amp; Samples at {hubLabel}, <span className="city-name">{cityLabel}</span></>
          )}
        </h1>
        <div className="hub-badges">
          <span className="hub-freshness-badge">&#10003; Verified active today: {currentFullDate()}</span>
          {hasLiveListing && (
            <a href={buildMapUrl(city, hub, resolved.type, hubLabel)} className="hub-map-cta">
              &#128506; View on map
            </a>
          )}
        </div>
        <p className="hub-sub">
          {items.length} free listings happening now or coming up in {hubLabel}, {cityLabel}. Updated {currentMonthYear()}.
        </p>

        {items.length === 0 ? (
          <div className="hub-empty">No free listings here right now. Check back soon, or explore the full map.</div>
        ) : (
          <ul className="hub-list">
            {items.map((listing) => {
              const status = listing.groupStatus;
              const avail = availInfo(listing);
              return (
                <li
                  key={listing.id}
                  className={`card${listing.sponsored ? ' sponsored' : ''}`}
                  style={listing.sponsored ? undefined : { borderLeftColor: CATEGORY_COLOR[listing.category] }}
                >
                  {listing.sponsored && <div className="sponsored-flag">Sponsored</div>}
                  <div className={`card-main${listing.image_url ? '' : ' no-media'}`}>
                    {listing.image_url && (
                      <div
                        className="card-media"
                        data-image={listing.image_url}
                        data-insta={listing.insta_url ?? ''}
                        data-image-source={listing.image_source ?? ''}
                        data-fit={listing.image_fit ?? ''}
                        data-author={creditFor(listing)?.author ?? ''}
                        data-licence={creditFor(listing)?.licence ?? ''}
                        style={listing.image_fit === 'contain' ? { background: `${CATEGORY_COLOR[listing.category]}1F` } : undefined}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={listing.image_url} alt={buildImageAlt(listing)} loading="lazy" />
                      </div>
                    )}
                    <div className="card-content">
                      <div className="card-top">
                        <div className="tag-row">
                          <span className="tag cat" style={{ color: CATEGORY_COLOR[listing.category] }}>
                            {CATEGORY_LABEL[listing.category]}
                          </span>
                        </div>
                        <span className={`status-badge ${status}`}>
                          {status !== 'ended' && <span className="dot" />}
                          {statusLabel(status, listing.start_time)}
                        </span>
                      </div>
                      <div className="card-text">
                        <div className="card-what">{stripFreeWord(listing.what)}</div>
                        <div className="card-brand">{listing.brand}</div>
                      </div>
                    </div>
                  </div>
                  <PhotoCredit listing={listing} />
                  {listing.description && <div className="card-description">{listing.description}</div>}
                  {listing.stops.length > 1 && (
                    <div className="card-stops">
                      {listing.stops.map((stop, i) => (
                        <div className="card-stop" key={i}>
                          <div className="card-stop-meta-group">
                            <span className="card-stop-meta card-stop-location">{stop.neighbourhood}</span>
                            {stop.windows.map((w, wi) => (
                              <span className="card-stop-meta" key={wi}>
                                {formatTimeRange(w.start_time, w.end_time)}
                              </span>
                            ))}
                          </div>
                          <a
                            href={directionsUrlForStop(stop, cityConfig)}
                            target="_blank"
                            rel="noopener"
                            className="directions-link"
                          >
                            &#128205; Get directions
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="card-meta">
                    {listing.stops.length <= 1 && (
                      <span>
                        {formatTimeRange(listing.start_time, listing.end_time)} &middot; {listing.neighbourhood}
                      </span>
                    )}
                    {avail && <span className={`avail ${avail.cls}`}>{avail.text}</span>}
                  </div>
                  <div className="card-actions">
                    {listing.signup_url && (
                      <a
                        href={listing.signup_url}
                        target="_blank"
                        rel="noopener"
                        className="signup-link"
                      >
                        &#128221; Register
                      </a>
                    )}
                    {hasClockTime(new Date(listing.start_time)) && (
                      isAndroid ? (
                        <a
                          href={buildGoogleCalendarUrl(listing)}
                          target="_blank"
                          rel="noopener"
                          className="calendar-link"
                        >
                          &#128197; Add to calendar
                        </a>
                      ) : (
                        <a
                          href={buildCalendarUrl(listing)}
                          download={icsFilename(listing)}
                          className="calendar-link"
                        >
                          &#128197; Add to calendar
                        </a>
                      )
                    )}
                    {listing.stops.length <= 1 && (
                      <a
                        href={directionsUrlForStop(listing.stops[0], cityConfig)}
                        target="_blank"
                        rel="noopener"
                        className="directions-link"
                      >
                        &#128205; Get directions
                      </a>
                    )}
                    {/* Invisible stand-ins for any missing action keep the gap the same as a row with all three. */}
                    {!listing.signup_url && <span className="card-action-ghost" aria-hidden="true">&#128221; Register</span>}
                    {!hasClockTime(new Date(listing.start_time)) && <span className="card-action-ghost" aria-hidden="true">&#128197; Add to calendar</span>}
                    {listing.stops.length > 1 && <span className="card-action-ghost" aria-hidden="true">&#128205; Get directions</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {about && (
          <section className="hub-about">
            <h2>{about.heading}</h2>
            {about.paragraphs.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </section>
        )}
      </div>

      {/* Internal linking mesh: every hub page cross-links to the other
          category hubs and a curated set of popular neighbourhood hubs,
          excluding itself, so crawlers (and users) can reach every page
          from any page rather than relying solely on the sitemap. Each
          page renders its own <footer> (rather than a shared one in
          app/layout.tsx) because this list needs per-page self-exclusion. */}
      <SiteFooter
        city={city}
        categories={CATEGORIES.filter((c) => c.slug !== hub)}
        neighbourhoods={popularNeighbourhoods(cityConfig).filter((n) => n.slug !== hub)}
      />
    </>
  );
}
