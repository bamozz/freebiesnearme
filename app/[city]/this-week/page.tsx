import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCity } from '@/lib/cities';
import { GUIDE_COPY } from '@/lib/city-guide-copy';
import { addDays, formatKey, happensBetween, loadCityListings } from '@/lib/city-guide';
import { torontoDateKey } from '@/lib/datetime';
import { guideMetadata } from '@/lib/guide-metadata';
import CityGuide from '@/app/components/CityGuide';

// /<city>/this-week: listings for today and the next 6 days in the city's time
// zone, grouped by day (SEO brief P3.3). A listing on several of those days
// sits under the first of them. Stays indexable when empty and then shows
// what is coming up next.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const copy = GUIDE_COPY[city];
  if (!getCity(city) || !copy) return {};
  return guideMetadata(city, 'this-week', copy.weekTitle, copy.weekDescription);
}

export default async function ThisWeekPage({ params }: Props) {
  const { city } = await params;
  const copy = GUIDE_COPY[city];
  if (!getCity(city) || !copy) notFound();
  const today = torontoDateKey(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const listings = await loadCityListings(city);
  const placed = new Set<string>();
  const sections = days.map((day, i) => {
    const items = listings.filter((l) => !placed.has(l.id) && happensBetween(l, day, day));
    items.forEach((l) => placed.add(l.id));
    const date = formatKey(day, { weekday: 'long', month: 'long', day: 'numeric' });
    return { heading: i === 0 ? `Today, ${date}` : i === 1 ? `Tomorrow, ${date}` : date, items };
  });
  const upcoming = listings.filter((l) => !placed.has(l.id)).slice(0, 6);
  const range = `${formatKey(days[0], { month: 'long', day: 'numeric' })} to ${formatKey(days[6], { month: 'long', day: 'numeric' })}`;
  return (
    <CityGuide
      city={city}
      path="this-week"
      h1={copy.weekH1}
      intro={[`Free events, samples and giveaways in ${copy.place} for the next 7 days, ${range}, day by day. Every listing is checked by hand, and ones that have ended drop off by themselves.`]}
      sections={sections}
      emptyText="Nothing listed yet for this week."
      fallback={upcoming}
      fallbackHeading="Coming up next"
    />
  );
}
