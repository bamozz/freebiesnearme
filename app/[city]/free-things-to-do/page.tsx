import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCity } from '@/lib/cities';
import { CATEGORIES } from '@/lib/categories';
import { GUIDE_COPY } from '@/lib/city-guide-copy';
import { loadCityListings } from '@/lib/city-guide';
import { guideMetadata } from '@/lib/guide-metadata';
import CityGuide from '@/app/components/CityGuide';

// /<city>/free-things-to-do: every live and upcoming listing of the city,
// grouped by category, in the raw HTML (SEO brief P1.3).
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const copy = GUIDE_COPY[city];
  if (!getCity(city) || !copy) return {};
  return guideMetadata(
    city,
    'free-things-to-do',
    copy.hubTitle,
    `Free things to do in ${copy.place}: samples, free food, classes, live music, tours and festivals, checked by hand and updated every day.`,
  );
}

export default async function FreeThingsToDoPage({ params }: Props) {
  const { city } = await params;
  const copy = GUIDE_COPY[city];
  if (!getCity(city) || !copy) notFound();
  const listings = await loadCityListings(city);
  const sections = CATEGORIES.map((c) => ({
    heading: c.id === 'misc' ? 'Other free things' : c.label,
    items: listings.filter((l) => l.category === c.id),
  }));
  return (
    <CityGuide
      city={city}
      path="free-things-to-do"
      h1={copy.hubH1}
      intro={copy.hubIntro}
      sections={sections}
      emptyText="Nothing listed right now. New listings are added every day, so check back soon."
      showAllAreas
    />
  );
}
