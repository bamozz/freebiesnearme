import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCity } from '@/lib/cities';
import { GUIDE_COPY } from '@/lib/city-guide-copy';
import { loadCityListings, todayLabel } from '@/lib/city-guide';
import { guideMetadata } from '@/lib/guide-metadata';
import CityGuide from '@/app/components/CityGuide';

// /<city>/today: listings on today's date in the city's time zone (SEO brief
// P1.4). Stays indexable when empty and then shows what is coming up next.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const copy = GUIDE_COPY[city];
  if (!getCity(city) || !copy) return {};
  return guideMetadata(city, 'today', copy.todayTitle, `Free events and giveaways happening in ${copy.place} today, checked by hand and updated through the day.`);
}

export default async function TodayPage({ params }: Props) {
  const { city } = await params;
  const copy = GUIDE_COPY[city];
  if (!getCity(city) || !copy) notFound();
  const listings = await loadCityListings(city);
  const today = listings.filter((l) => l.groupStatus === 'live');
  const upcoming = listings.filter((l) => l.groupStatus === 'soon').slice(0, 6);
  return (
    <CityGuide
      city={city}
      path="today"
      h1={copy.todayH1}
      intro={[`Free events, samples and giveaways on in ${copy.place} today, ${todayLabel()}. Every listing is checked by hand, and ones that have ended drop off by themselves.`]}
      sections={[{ heading: null, items: today }]}
      emptyText="Nothing listed yet for today."
      fallback={upcoming}
      fallbackHeading="Coming up next"
    />
  );
}
