import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCity } from '@/lib/cities';
import { GUIDE_COPY } from '@/lib/city-guide-copy';
import { formatKey, happensBetween, loadCityListings, weekendKeys } from '@/lib/city-guide';
import { guideMetadata } from '@/lib/guide-metadata';
import CityGuide from '@/app/components/CityGuide';

// /<city>/this-weekend: listings from Friday to Sunday in the city's time zone;
// from Monday to Thursday that is the coming weekend (SEO brief P1.4). Stays
// indexable when empty and then shows what is coming up next.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const copy = GUIDE_COPY[city];
  if (!getCity(city) || !copy) return {};
  return guideMetadata(city, 'this-weekend', copy.weekendTitle, `Free events, samples and things to do in ${copy.place} this weekend, Friday to Sunday, checked by hand.`);
}

export default async function ThisWeekendPage({ params }: Props) {
  const { city } = await params;
  const copy = GUIDE_COPY[city];
  if (!getCity(city) || !copy) notFound();
  const { friday, sunday } = weekendKeys();
  const listings = await loadCityListings(city);
  const weekend = listings.filter((l) => happensBetween(l, friday, sunday));
  const upcoming = listings.filter((l) => !happensBetween(l, friday, sunday)).slice(0, 6);
  const range = `${formatKey(friday, { weekday: 'long', month: 'long', day: 'numeric' })} to ${formatKey(sunday, { weekday: 'long', month: 'long', day: 'numeric' })}`;
  return (
    <CityGuide
      city={city}
      path="this-weekend"
      h1={copy.weekendH1}
      intro={[`Free events, samples and giveaways in ${copy.place} from ${range}. Every listing is checked by hand, and ones that have ended drop off by themselves.`]}
      sections={[{ heading: null, items: weekend }]}
      emptyText="Nothing listed yet for this weekend."
      fallback={upcoming}
      fallbackHeading="Coming up next"
    />
  );
}
