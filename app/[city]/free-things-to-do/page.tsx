import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCity } from '@/lib/cities';
import { CATEGORIES } from '@/lib/categories';
import { GUIDE_COPY } from '@/lib/city-guide-copy';
import { loadCityListings } from '@/lib/city-guide';
import { guideMetadata } from '@/lib/guide-metadata';
import CityGuide, { type AreaGroup } from '@/app/components/CityGuide';
import { SKATING_COPY, skatingIndexable } from '@/lib/skating';
import { BOROUGHS, activeAreas, loadAllCityRows } from '@/lib/areas';

// /<city>/free-things-to-do: every live and upcoming listing of the city,
// grouped by category, in the raw HTML (SEO brief P1.3).
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const copy = GUIDE_COPY[city];
  if (!getCity(city) || !copy) return {};
  return guideMetadata(city,
    'free-things-to-do',
    copy.hubTitle, copy.hubDescription);
}

export default async function FreeThingsToDoPage({ params }: Props) {
  const { city } = await params;
  const copy = GUIDE_COPY[city];
  if (!getCity(city) || !copy) notFound();
  const [listings, allRows] = await Promise.all([loadCityListings(city), loadAllCityRows(city)]);
  // Every indexable area and venue page of the city (P2.3), by borough in New York.
  const areas = activeAreas(city, allRows);
  const areaGroups: AreaGroup[] =
    city === 'new-york'
      ? [
          ...BOROUGHS.map((b) => ({ heading: b.label, areas: areas.filter((a) => a.borough === b.slug) })),
          { heading: 'Across the city', areas: areas.filter((a) => !a.borough) },
        ]
      : [{ heading: 'By neighbourhood and venue', areas }];
  const sections = CATEGORIES.map((c) => ({
    heading: c.id === 'misc' ? 'Other free things' : c.label,
    items: listings.filter((l) => l.category === c.id),
  }));
  // The skating page (P4.2), linked while it is indexable.
  const skatingLink = SKATING_COPY[city] && (await skatingIndexable(city)) ? [{ href: `/${city}/skating`, label: SKATING_COPY[city].title, key: 'skating' }] : [];
  // Toronto's samples guide (P8), linked from here and from Union Station.
  const samplesLink = city === 'toronto' ? [{ href: '/toronto/free-samples', label: 'Free samples in Toronto', key: 'free-samples' }] : [];
  // New York's pop ups guide (P11), linked from here, SoHo and food and drink.
  const popUpsLink = city === 'new-york' ? [{ href: '/new-york/pop-ups', label: 'Free pop ups in NYC', key: 'pop-ups' }] : [];
  return (
    <CityGuide
      extraGuides={[...samplesLink, ...popUpsLink, ...skatingLink]}
      city={city}
      path="free-things-to-do"
      h1={copy.hubH1}
      intro={copy.hubIntro}
      sections={sections}
      emptyText="Nothing listed right now. New listings are added often, so check back soon."
      areaGroups={areaGroups}
    />
  );
}
