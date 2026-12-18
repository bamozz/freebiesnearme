import { headers } from 'next/headers';
import { CATEGORIES } from '@/lib/categories';
import { getCity, popularNeighbourhoods, type CityConfig } from '@/lib/cities';
import { buildHubItemList } from '@/lib/jsonld';
import type { GroupedListing } from '@/lib/group-listings';
import ListingCard from '@/app/components/ListingCard';
import EqualCards from '@/app/components/EqualCards';
import SiteFooter from '@/app/components/SiteFooter';
import Breadcrumbs, { cityCrumbs } from '@/app/components/Breadcrumbs';

export type GuideSection = { heading: string | null; items: GroupedListing[] };
export type AreaGroup = { heading: string; areas: { slug: string; label: string }[] };

// New York's borough pages, linked from every New York guide.
const NYC_BOROUGH_GUIDES = [
  { href: '/new-york/manhattan', label: 'Free things to do in Manhattan', key: 'manhattan' },
  { href: '/new-york/brooklyn', label: 'Free things to do in Brooklyn', key: 'brooklyn' },
  { href: '/new-york/queens', label: 'Free things to do in Queens', key: 'queens' },
  { href: '/new-york/bronx', label: 'Free things to do in the Bronx', key: 'bronx' },
];

// Toronto's guides built on outside facts (P6 and P7), linked from every Toronto guide.
const TORONTO_FACT_GUIDES = [
  { href: '/toronto/free-museums', label: 'Free museums in Toronto', key: 'free-museums' },
  { href: '/toronto/birthday-freebies', label: 'Birthday freebies in Toronto', key: 'birthday-freebies' },
];

// The breadcrumb name of each guide page (SEO brief P4.3).
const CRUMB_NAMES: Record<string, string> = {
  'free-things-to-do': 'Free things to do',
  today: 'Today',
  'this-week': 'This week',
  'this-weekend': 'This weekend',
  manhattan: 'Manhattan',
  brooklyn: 'Brooklyn',
  queens: 'Queens',
  bronx: 'The Bronx',
  skating: 'Skating',
  'free-museums': 'Free museums',
  'birthday-freebies': 'Birthday freebies',
  'free-samples': 'Free samples',
  'pop-ups': 'Pop ups',
};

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
  areaGroups,
  browseHeading,
  extraGuides = [],
  childListings,
  children,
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
  // Replaces the default area line with grouped area links (P2.3).
  areaGroups?: AreaGroup[];
  browseHeading?: string;
  // Extra links in the guide pill row, e.g. a seasonal page (P4.2).
  extraGuides?: { href: string; label: string; key: string }[];
  // Listings the page shows inside its own content, for the Event data (P11).
  childListings?: GroupedListing[];
  // The page's own content, shown above the listings. With it, a page with no
  // listings shows no empty state and no Event data (P6).
  children?: React.ReactNode;
}) {
  const cityConfig = getCity(city) as CityConfig;
  const isAndroid = /android/i.test((await headers()).get('user-agent') || '');
  const shown = sections.flatMap((s) => s.items);
  const listed = shown.length ? shown : fallback ?? childListings ?? [];
  const url = `https://www.freebiesnearme.app/${city}/${path}`;
  const jsonLd = buildHubItemList(listed, h1, url);
  const base = `/${city}`;
  const areaWord = city === 'toronto' ? 'neighbourhood' : 'neighborhood';
  const areas = showAllAreas ? cityConfig.neighbourhoods : popularNeighbourhoods(cityConfig);
  const guides = [
    { href: `${base}/free-things-to-do`, label: `Free things to do in ${cityConfig.name}`, key: 'free-things-to-do' },
    { href: `${base}/today`, label: 'Free events today', key: 'today' },
    { href: `${base}/this-week`, label: 'Free things to do this week', key: 'this-week' },
    { href: `${base}/this-weekend`, label: 'Free events this weekend', key: 'this-weekend' },
    ...(city === 'new-york' ? NYC_BOROUGH_GUIDES : []),
    ...(city === 'toronto' ? TORONTO_FACT_GUIDES : []),
    ...extraGuides,
  ].filter((g) => g.key !== path);

  return (
    <>
      {(!children || listed.length > 0) && (
        // eslint-disable-next-line react/no-danger
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      )}
      <div className="hub-wrap">
        <EqualCards />
        <Breadcrumbs items={[...cityCrumbs(city, cityConfig.name), { name: CRUMB_NAMES[path] ?? h1, path: `/${city}/${path}` }]} />
        <h1 className="hub-title display">
          {/* Fact guides show the city's name in its colour, as the city homes do. */}
          {children && h1.endsWith(cityConfig.name) ? (
            <>{h1.slice(0, -cityConfig.name.length)}<span className="city-name">{cityConfig.name}</span></>
          ) : h1}
        </h1>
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

        {children}

        {shown.length === 0 ? (children ? null : (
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
        )) : (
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
          <h2>{browseHeading ?? `Browse free things to do in ${cityConfig.name}`}</h2>
          <p>
            <strong>By category:</strong>{' '}
            {CATEGORIES.filter((c) => c.slug !== 'misc').map((c, i, arr) => (
              <span key={c.slug}>
                <a href={`${base}/${c.slug}`}>{c.label}</a>
                {i < arr.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
          {areaGroups ? (
            areaGroups
              .filter((g) => g.areas.length > 0)
              .map((g) => (
                <p key={g.heading}>
                  <strong>{g.heading}:</strong>{' '}
                  {g.areas.map((n, i, arr) => (
                    <span key={n.slug}>
                      <a href={`${base}/${n.slug}`}>{n.label}</a>
                      {i < arr.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </p>
              ))
          ) : (
            <p>
            <strong>By {areaWord}:</strong>{' '}
            {areas.map((n, i, arr) => (
              <span key={n.slug}>
                <a href={`${base}/${n.slug}`}>{n.label}</a>
                {i < arr.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
          )}
        </section>
      </div>
      <SiteFooter city={city} categories={CATEGORIES} neighbourhoods={popularNeighbourhoods(cityConfig)} />
    </>
  );
}
