import { headers } from 'next/headers';
import { CATEGORIES } from '@/lib/categories';
import { getCity, popularNeighbourhoods, type CityConfig } from '@/lib/cities';
import { buildHubItemList } from '@/lib/jsonld';
import type { GroupedListing } from '@/lib/group-listings';
import ListingCard from '@/app/components/ListingCard';
import SiteFooter from '@/app/components/SiteFooter';

export type GuideSection = { heading: string | null; items: GroupedListing[] };

// Layout shared by the city guide pages: H1, intro, listings in the raw HTML,
// an empty state, links to the city's other guide, category and area pages,
// and the footer. Event JSON-LD lists the same listings the page shows.
export default async function CityGuide({
  city,
  path,
  h1,
  intro,
  sections,
  emptyText,
  fallback,
  fallbackHeading,
  showAllAreas = false,
}: {
  city: string;
  path: string;
  h1: string;
  intro: string[];
  sections: GuideSection[];
  emptyText: string;
  fallback?: GroupedListing[];
  fallbackHeading?: string;
  showAllAreas?: boolean;
}) {
  const cityConfig = getCity(city) as CityConfig;
  const isAndroid = /android/i.test((await headers()).get('user-agent') || '');
  const shown = sections.flatMap((s) => s.items);
  const listed = shown.length ? shown : fallback ?? [];
  const url = `https://www.freebiesnearme.app/${city}/${path}`;
  const jsonLd = buildHubItemList(listed, h1, url);
  const base = `/${city}`;
  const areaWord = city === 'toronto' ? 'neighbourhood' : 'neighborhood';
  const areas = showAllAreas ? cityConfig.neighbourhoods : popularNeighbourhoods(cityConfig);
  const guides = [
    { href: `${base}/free-things-to-do`, label: `Free things to do in ${cityConfig.name}`, key: 'free-things-to-do' },
    { href: `${base}/today`, label: 'Free events today', key: 'today' },
    { href: `${base}/this-weekend`, label: 'Free things to do this weekend', key: 'this-weekend' },
  ].filter((g) => g.key !== path);

  return (
    <>
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="hub-wrap">
        <h1 className="hub-title display">{h1}</h1>
        <div className="guide-intro">
          {intro.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
        <div className="guide-links" role="navigation" aria-label="More guides">
          {guides.map((g) => (
            <a key={g.key} href={g.href}>{g.label}</a>
          ))}
          <a href={`${base}/calendar`}>Calendar</a>
          <a href={`${base}/map`}>Map</a>
        </div>

        {shown.length === 0 ? (
          <>
            <div className="hub-empty">{emptyText}</div>
            {fallback && fallback.length > 0 && (
              <>
                {fallbackHeading && <h2 className="guide-heading">{fallbackHeading}</h2>}
                <ul className="hub-list">
                  {fallback.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} cityConfig={cityConfig} isAndroid={isAndroid} />
                  ))}
                </ul>
              </>
            )}
          </>
        ) : (
          sections
            .filter((s) => s.items.length > 0)
            .map((s, i) => (
              <section key={s.heading ?? i} className="guide-section">
                {s.heading && <h2 className="guide-heading">{s.heading}</h2>}
                <ul className="hub-list">
                  {s.items.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} cityConfig={cityConfig} isAndroid={isAndroid} />
                  ))}
                </ul>
              </section>
            ))
        )}

        <section className="hub-about guide-browse">
          <h2>Browse free things to do in {cityConfig.name}</h2>
          <p>
            <strong>By category:</strong>{' '}
            {CATEGORIES.filter((c) => c.slug !== 'misc').map((c, i, arr) => (
              <span key={c.slug}>
                <a href={`${base}/${c.slug}`}>{c.label}</a>
                {i < arr.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
          <p>
            <strong>By {areaWord}:</strong>{' '}
            {areas.map((n, i, arr) => (
              <span key={n.slug}>
                <a href={`${base}/${n.slug}`}>{n.label}</a>
                {i < arr.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
        </section>
      </div>
      <SiteFooter city={city} categories={CATEGORIES} neighbourhoods={popularNeighbourhoods(cityConfig)} />
    </>
  );
}
