import { CATEGORY_LABEL } from '@/lib/categories';
import { TORONTO_TZ } from '@/lib/datetime';
import type { Listing } from '@/types/pseo_types';
import { RECURRING_WINDOW_DAYS } from '@/lib/hub-live';

// The evergreen section of a recurring venue page (SEO brief P1.1, Dec 11
// 2026): fixed text plus figures counted from our own listings on every
// request, so nothing on it is a claim we cannot back with the database. Only
// the venues listed in VENUES get one.

type Venue = { city: string; name: string; intro: string };

const VENUES: Record<string, Venue> = {
  'toronto/union-station': {
    city: 'Toronto',
    name: 'Union Station',
    intro:
      'Union Station is where Toronto commuters run into brand sampling most often in our listings. Brands set up in the station’s concourses and hand out drinks, snacks, skincare and other small samples to people passing through. Every giveaway we list here is free, with nothing to buy and no ticket needed. Many end when the samples run out, so it pays to check on the day and go early.',
  },
};

export type VenueRecordData = {
  venue: Venue;
  citySlug: string;
  total: number;
  recent: number;
  singleDay: number;
  weekday: number;
  firstMonth: string;
  topCategories: { label: string; count: number }[];
  latest: { brand: string; date: string } | null;
};

function weekdayOf(iso: string): number {
  const name = new Date(iso).toLocaleDateString('en-US', { weekday: 'short', timeZone: TORONTO_TZ });
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(name);
}

export function venueRecordFor(city: string, hub: string, rows: Listing[]): VenueRecordData | null {
  const venue = VENUES[`${city}/${hub}`];
  if (!venue || rows.length === 0) return null;
  // One event per group_id, or per brand and offering without one.
  const events = new Map<string, Listing[]>();
  for (const row of rows) {
    const key = row.group_id || `${row.brand}|${row.what}`;
    const list = events.get(key);
    if (list) list.push(row);
    else events.set(key, [row]);
  }
  const firsts = [...events.values()].map((list) =>
    list.reduce((a, b) => (a.start_time < b.start_time ? a : b)),
  );
  const since = Date.now() - RECURRING_WINDOW_DAYS * 86400000;
  const now = Date.now();
  const byCategory = new Map<string, number>();
  // Misc. is a catch-all, not a kind of giveaway worth naming.
  for (const row of firsts) if (row.category !== 'misc') byCategory.set(row.category, (byCategory.get(row.category) ?? 0) + 1);
  const past = firsts.filter((row) => new Date(row.start_time).getTime() <= now);
  const latestRow = past.reduce<Listing | null>((a, b) => (!a || b.start_time > a.start_time ? b : a), null);
  const earliest = firsts.reduce((a, b) => (a.start_time < b.start_time ? a : b));
  return {
    venue,
    citySlug: city,
    total: firsts.length,
    recent: firsts.filter((row) => new Date(row.start_time).getTime() >= since).length,
    singleDay: [...events.values()].filter((list) => list.length === 1).length,
    weekday: firsts.filter((row) => {
      const d = weekdayOf(row.start_time);
      return d >= 1 && d <= 5;
    }).length,
    firstMonth: new Date(earliest.start_time).toLocaleDateString('en-CA', { month: 'long', year: 'numeric', timeZone: TORONTO_TZ }),
    topCategories: [...byCategory.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, count]) => ({ label: (CATEGORY_LABEL[id as keyof typeof CATEGORY_LABEL] ?? id).toLowerCase(), count })),
    latest: latestRow
      ? {
          brand: latestRow.brand,
          date: new Date(latestRow.start_time).toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric', timeZone: TORONTO_TZ }),
        }
      : null,
  };
}

function listCategories(items: { label: string; count: number }[]): string {
  const parts = items.map((c) => `${c.label} (${c.count})`);
  if (parts.length <= 1) return parts.join('');
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

export default function VenueRecord({ record }: { record: VenueRecordData }) {
  const { venue, citySlug } = record;
  const base = `/${citySlug}`;
  return (
    <section className="hub-about venue-record">
      <h2>Free samples at {venue.name}: what to expect</h2>
      <p>{venue.intro}</p>
      <p>
        Since {record.firstMonth} we have listed {record.total} free {record.total === 1 ? 'event' : 'events'} at {venue.name},{' '}
        {record.recent} of them in the last {RECURRING_WINDOW_DAYS} days.
        {record.topCategories.length > 0 && <> The most common were {listCategories(record.topCategories)}.</>}{' '}
        {record.weekday} of them started on a weekday rather than a weekend, and {record.singleDay} ran on a single day only, so most
        sampling here is a one day stop rather than a long run.
        {record.latest && <> The most recent was {record.latest.brand}, on {record.latest.date}.</>}
      </p>
      <p>
        Listings submitted through the site are screened automatically and approved by a person before they appear. Listings we
        add from public event sources are checked by software and published without a separate review by a person. A listing
        comes off this page by itself once it has ended. When nothing is on, the page shows the last few giveaways here, so you can see what
        usually turns up.
      </p>
      <p>
        To hear about the next one, subscribe to our <a href={`${base}/calendar.ics`}>{venue.city} calendar feed</a> in your
        calendar app, which updates as new listings are added, or keep an eye on the <a href={`${base}/calendar`}>{venue.city} calendar</a>{' '}
        and <a href={`${base}/free-things-to-do`}>free things to do in {venue.city}</a>. Spotted a sampling table we have missed?{' '}
        <a href={`${base}/submit`}>Send it in</a> and we will check it.
      </p>
    </section>
  );
}
