import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCity } from '@/lib/cities';
import { loadCityListings } from '@/lib/city-guide';
import { guideMetadata } from '@/lib/guide-metadata';
import { isSkating, SKATING_COPY, skatingIndexable } from '@/lib/skating';
import CityGuide from '@/app/components/CityGuide';

// /<city>/skating (SEO brief P4.2): live and upcoming skating listings. Indexed
// by the hub rule: 2+ live listings, or 3+ skating events in the last 90 days.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const copy = SKATING_COPY[city];
  if (!getCity(city) || !copy) return {};
  const meta = guideMetadata(city, 'skating', copy.title, copy.description);
  return (await skatingIndexable(city)) ? meta : { ...meta, robots: { index: false, follow: true } };
}

export default async function SkatingPage({ params }: Props) {
  const { city } = await params;
  const copy = SKATING_COPY[city];
  if (!getCity(city) || !copy) notFound();
  const listings = (await loadCityListings(city)).filter(isSkating);
  return (
    <CityGuide
      city={city}
      path="skating"
      h1={copy.h1}
      intro={[copy.intro]}
      sections={[{ heading: null, items: listings }]}
      emptyText="No skating events listed right now."
    />
  );
}
