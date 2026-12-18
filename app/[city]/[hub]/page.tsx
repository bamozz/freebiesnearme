import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { createServerClient, LISTING_PUBLIC_COLUMNS } from '@/lib/supabase';
import { buildHubItemList } from '@/lib/jsonld';
import { formatTimeRange, TORONTO_TZ } from '@/lib/datetime';
import { CATEGORIES, CATEGORY_COLOR, CATEGORY_LABEL, CATEGORY_SLUG_LABEL } from '@/lib/categories';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getCity, neighbourhoodLabels, popularNeighbourhoods, type CityConfig } from '@/lib/cities';
import SiteFooter from '@/app/components/SiteFooter';
import { stripFreeWord } from '@/lib/listing-display';
import { liveHubListings } from '@/lib/hub-live';
import { hubIndexable } from '@/lib/hub-index';
import { nearbyListings } from '@/lib/nearby';
import { hubDescription, hubHeading } from '@/lib/hub-titles';
import { groupListings } from '@/lib/group-listings';
import VenueRecord, { venuePrep, venueRecordFor } from '@/app/components/VenueRecord';
import { BOROUGHS, boroughsByArea } from '@/lib/areas';
import Breadcrumbs, { cityCrumbs } from '@/app/components/Breadcrumbs';
import { hubCopy } from '@/lib/hub-copy';
import { withClearedImages } from '@/lib/image-hosts';
import { assignStockPhotos } from '@/lib/stock-photos';
import ListingCard from '@/app/components/ListingCard';
import EqualCards from '@/app/components/EqualCards';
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

// Places that read with "the" in a sentence ("in the Financial District"). Names
// that already start with "The" stay as they are.
const WITH_THE = new Set([
  'danforth', 'discovery-district', 'distillery-district', 'east-village', 'entertainment-district',
  'evergreen-brick-works', 'fashion-district', 'financial-district', 'gerrard-india-bazaar',
  'junction-triangle', 'lower-east-side', 'meatpacking-district', 'old-science-centre', 'port-lands',
  'south-street-seaport', 'stockyards', 'upper-east-side', 'upper-west-side', 'west-village',
]);

// "in" or "at" for a place, the way its page already words it: the venue
// section, then the H1, then the written section, else "in".
function placePrep(city: string, hub: string, label: string, texts: (string | undefined)[]): string {
  const own = venuePrep(city, hub);
  if (own) return own;
  for (const text of texts) {
    const found = ['in', 'at'].find((p) => [` ${p} `, ` ${p} the `].some((w) => text?.toLowerCase().includes(w + label.toLowerCase())));
    if (found) return found;
  }
  return 'in';
}

type Props = { params: Promise<{ city: string; hub: string }> };

// Every approved row of a hub, active or not. Live listings are the active
// ones; the full set also gives the recurring-place count (lib/hub-live.ts)
// and the past listings shown when nothing is live.
async function loadHubRows(supabase: SupabaseClient, city: string, column: string, hub: string): Promise<Listing[]> {
  const { data } = await supabase
    .from('listings')
    .select(LISTING_PUBLIC_COLUMNS)
    .eq('city_slug', city)
    .eq(column, hub)
    .eq('moderation_status', 'approved')
    .order('start_time', { ascending: true })
    .returns<Listing[]>();
  return data ?? [];
}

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

  // A place that had approved listings before but has none active today (its
  // stats row is gone) still resolves, so a recurring venue the sitemap lists
  // keeps answering 200 (lib/hub-live.ts, recurring rule).
  const { data: pastRow } = await supabase
    .from('listings')
    .select('id')
    .eq('city_slug', city)
    .eq('neighbourhood_slug', hub)
    .eq('moderation_status', 'approved')
    .limit(1);
  if (pastRow && pastRow.length > 0) {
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

// Meta descriptions stay under 155 characters (SEO brief P3): use the first
// wording that fits, else the shortest one cut at a word.
const DESCRIPTION_MAX = 154;
function fitDescription(options: string[]): string {
  const fit = options.find((o) => o.length <= DESCRIPTION_MAX);
  if (fit) return fit;
  const last = options[options.length - 1];
  return last.slice(0, DESCRIPTION_MAX - 1).replace(/[\s,]+\S*$/, '') + '.';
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
  const heading = hubHeading(cityConfig, hub, resolved.type);
  const title = heading
    ? `${heading.title} | Freebies Near Me`
    : resolved.type === 'category'
      ? `Free ${label} in ${cityLabel} Today | Freebies Near Me`
      : `Free Things in ${label}, ${cityLabel} | Freebies Near Me`;

  // active_listing_count (from the stats view) counts every is_active row
  // regardless of whether its time window has already ended, so it can't be
  // reused here - this counts only listings that haven't wrapped up yet,
  // matching what the page itself actually shows.
  const supabase = createServerClient();
  const filterColumn = resolved.type === 'category' ? 'category_slug' : 'neighbourhood_slug';
  const allRows = await loadHubRows(supabase, city, filterColumn, hub);
  const listings = allRows.filter((row) => row.is_active);
  const activeCount = liveHubListings(listings).length;
  const indexable = hubIndexable(city, hub);

  const where = resolved.type === 'category' ? `${label.toLowerCase()} in ${cityLabel}` : `${label}, ${cityLabel}`;
  const description =
    hubDescription(city, hub) ??
    fitDescription(
      activeCount > 0
        ? [
            `${activeCount} free ${activeCount === 1 ? 'listing' : 'listings'} for ${where}, happening now or coming up. Giveaways, samples, classes and pop ups, checked before they go live, updated ${monthYear}.`,
            `${activeCount} free ${activeCount === 1 ? 'listing' : 'listings'} for ${where}, on now or coming up. Giveaways, samples, classes and pop ups, checked before they go live.`,
            `${activeCount} free ${activeCount === 1 ? 'listing' : 'listings'} for ${where}, on now or coming up, checked before they go live.`,
          ]
        : [
            `Free giveaways, samples, classes and pop ups for ${where}. New listings are added often, checked before they go live.`,
            `Free giveaways, samples and pop ups for ${where}, checked before they go live.`,
          ],
    );
  const url = `https://www.freebiesnearme.app/${city}/${hub}`;
  const image = `https://www.freebiesnearme.app/${city}/assets/og-image.png`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // A hub that fails hubIndexable (lib/hub-index.ts) keeps its status code and
    // text but asks search engines not to index it; the links on it can still be
    // followed. The sitemap leaves out the same hubs. Indexable hubs say so.
    robots: indexable ? { index: true, follow: true } : { index: false, follow: true },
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
  const allRows = await loadHubRows(supabase, city, filterColumn, hub);
  const listings = allRows.filter((row) => row.is_active);

  // Wrapped-up listings stay is_active until the deactivation cron sweeps
  // them, so they'd otherwise still show up here (and inflate the visible
  // count) for however long that gap lasts. Grouped first so a
  // multi-location promo (matching group_id, e.g. Krispy Kreme's downtown
  // locations) reads as one card with multiple stops instead of one card
  // per row - see lib/group-listings.ts.
  const items = liveHubListings(assignStockPhotos(withClearedImages(listings)));
  // When nothing is live, the last three listings that have wrapped up, newest
  // first and marked as ended, so the page still shows what happens here.
  const pastItems = items.length
    ? []
    : groupListings(allRows)
        .filter((listing) => listing.groupStatus === 'ended')
        .sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime())
        .slice(0, 3);
  // An empty page borrows the city's listings: the closest ones for a place, the
  // soonest ones for a category (SEO brief P9.2).
  // "Citywide" is not a place to be near to, so it reads like a category.
  const isPlace = resolved.type === 'neighbourhood' && hub !== 'citywide';
  const nearby = items.length ? [] : await nearbyListings(city, isPlace ? { hub, hubRows: allRows } : undefined);
  // map.html's pins only ever show currently-live events, by design (it
  // answers "what can I go to right now," not "what's coming up"). A hub
  // with only upcoming ("soon") listings would send the map CTA into a
  // guaranteed-blank filtered map, so it only shows when there's actually
  // something live to see there.
  const hasLiveListing = items.some((listing) => listing.groupStatus === 'live');
  const cityConfig = getCity(city) as CityConfig;
  const hubLabel = hubDisplayLabel(hub, resolved.type, cityConfig);
  const placeName = WITH_THE.has(hub) ? `the ${hubLabel}` : hubLabel;
  const cityLabel = cityConfig.name;
  const hubUrl = `https://www.freebiesnearme.app/${city}/${hub}`;
  const jsonLd = buildHubItemList(items, hubLabel, hubUrl);
  // A place with the evergreen venue section (VenueRecord) shows only that: its
  // older hub text carried claims not taken from our data (SEO brief P2 fix).
  const about = venueRecordFor(city, hub, allRows) ? null : hubCopy(city, hub);
  const heading = hubHeading(cityConfig, hub, resolved.type);
  const record = venueRecordFor(city, hub, allRows);
  // Links back to the city's free things to do hub and, in New York, to the
  // area's borough page (SEO brief P2.3).
  const borough = resolved.type === 'neighbourhood' && city === 'new-york' ? boroughsByArea(allRows).get(hub) : undefined;
  const boroughPage = BOROUGHS.find((b) => b.slug === borough && b.page);
  // Home > City > (Borough >) Hub (SEO brief P4.3).
  const crumbs = [
    ...cityCrumbs(city, cityLabel),
    ...(boroughPage ? [{ name: boroughPage.label, path: `/${city}/${boroughPage.slug}` }] : []),
    { name: hubLabel, path: `/${city}/${hub}` },
  ];

  const writtenSection = (
    <>
      {record && <VenueRecord record={record} />}

      {about && (
        <section className="hub-about">
          <h2>{about.heading}</h2>
          {about.paragraphs.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
          {about.second && (
            <>
              <h2>{about.second.heading}</h2>
              <p>{about.second.text}</p>
            </>
          )}
        </section>
      )}
    </>
  );

  return (
    <>
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="hub-wrap">
        {/* Not on an empty page: it sets card heights after load, which would
            move the text below. Cards in a row still match through CSS. */}
        {items.length > 0 && <EqualCards />}
        <Breadcrumbs items={crumbs} />
        <h1 className="hub-title display">
          {heading ? (
            heading.h1
          ) : resolved.type === 'category' ? (
            <>Free {hubLabel} Pop-ups, Giveaways &amp; Samples in <span className="city-name">{cityLabel}</span></>
          ) : (
            <>Free Pop-ups, Giveaways &amp; Samples at {hubLabel}, <span className="city-name">{cityLabel}</span></>
          )}
        </h1>
        <div className="hub-badges">
          {/* "Verified active" only when something is live; an empty page says when it was checked. */}
          <span className="hub-freshness-badge">
            {items.length ? <>&#10003; Verified active today: {currentFullDate()}</> : <>Checked today: {currentFullDate()}</>}
          </span>
          {hasLiveListing && (
            <a href={buildMapUrl(city, hub, resolved.type, hubLabel)} className="hub-map-cta">
              &#128506; View on map
            </a>
          )}
        </div>
        {items.length > 0 && (
          <p className="hub-sub">
            {items.length} free listings happening now or coming up in {hubLabel}, {cityLabel}. Updated {currentMonthYear()}.
          </p>
        )}

        {items.length === 0 ? (
          <>
            {nearby.length > 0 ? (
              <section className="hub-nearby">
                <h2>{isPlace ? `Free Things Near ${placeName}` : `More Free Things in ${cityLabel}`}</h2>
                <p className="hub-sub">
                  {isPlace
                    ? `Nothing is on ${placePrep(city, hub, hubLabel, [heading?.h1, hubCopy(city, hub)?.heading])} ${placeName} right now. These are the closest free things on now or coming up.`
                    : `No ${hubLabel.toLowerCase()} listings right now. Here is what else is on.`}
                </p>
                <ul className="hub-list">
                  {nearby.map(({ listing, area }) => (
                    <ListingCard key={listing.id} listing={listing} cityConfig={cityConfig} isAndroid={isAndroid} area={area} />
                  ))}
                </ul>
              </section>
            ) : (
              <div className="hub-empty"><a href={`/${city}/map`}>Explore the full map</a></div>
            )}

            {writtenSection}

            {pastItems.length > 0 && (
              <section className="hub-past">
                <h2>Recently listed here</h2>
                <ul className="hub-past-list">
                  {pastItems.map((listing) => (
                    <li key={listing.id} className="hub-past-item" style={{ borderLeftColor: CATEGORY_COLOR[listing.category] }}>
                      <span className="status-badge ended">Ended</span>
                      <span className="hub-past-what">{stripFreeWord(listing.what)}</span>
                      <span className="hub-past-meta">
                        {listing.brand} &middot; {CATEGORY_LABEL[listing.category]} &middot; {formatTimeRange(listing.start_time, listing.end_time)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        ) : (
          <ul className="hub-list">
            {items.map((listing) => (
              <ListingCard key={listing.id} listing={listing} cityConfig={cityConfig} isAndroid={isAndroid} />
            ))}
          </ul>
        )}

        {resolved.type === 'neighbourhood' && (
          <div className="guide-links hub-backlinks" role="navigation" aria-label="More free things to do">
            <a href={`/${city}/free-things-to-do`}>Free things to do in {cityConfig.name}</a>
            {boroughPage && <a href={`/${city}/${boroughPage.slug}`}>Free things to do in {boroughPage.label}</a>}
            <a href={`/${city}/today`}>Today</a>
            <a href={`/${city}/this-weekend`}>This weekend</a>
            {city === 'toronto' && hub === 'union-station' && <a href="/toronto/free-samples">Free samples in Toronto</a>}
            {city === 'new-york' && hub === 'soho' && <a href="/new-york/pop-ups">Free pop ups in NYC</a>}
            {city === 'toronto' && hub === 'fort-york' && <a href="/toronto/free-museums">Free museums in Toronto</a>}
          </div>
        )}

        {city === 'new-york' && hub === 'food-drink' && (
          <div className="guide-links hub-backlinks" role="navigation" aria-label="More free things to do">
            <a href="/new-york/pop-ups">Free pop ups in NYC</a>
          </div>
        )}

        {items.length > 0 && writtenSection}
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
