import { CATEGORY_LABEL } from '@/lib/categories';
import { torontoDateKey, TORONTO_TZ } from '@/lib/datetime';
import { rowEndKey } from '@/lib/group-listings';
import type { Listing } from '@/types/pseo_types';
import { RECURRING_WINDOW_DAYS } from '@/lib/hub-live';

// The evergreen section of a recurring venue page (SEO brief P1.1, Dec 11
// 2026): fixed text plus figures counted from our own listings on every
// request, so nothing on it is a claim we cannot back with the database. Only
// the venues listed in VENUES get one.

// prep: "at" for a single place, "in" for a neighbourhood. heading and missed
// default to the general wording; Union Station keeps its sampling wording.
// Every place claim in an intro is backed by our own listing addresses (counts
// of separate events as of Dec 11 2026 in the comment above each entry).
type Venue = { city: string; name: string; prep: 'at' | 'in'; intro: string; heading?: string; missed?: string };

const VENUES: Record<string, Venue> = {
  'toronto/union-station': {
    city: 'Toronto',
    name: 'Union Station',
    prep: 'at',
    heading: 'Free samples at Union Station: what to expect',
    missed: 'a sampling table',
    intro:
      'Union Station is where Toronto commuters run into brand sampling most often in our listings. Brands set up in the station’s concourses and hand out drinks, snacks, skincare and other small samples to people passing through. Nothing listed here requires a purchase unless the listing says so. Many end when the samples run out, so it pays to check on the day and go early.',
  },
  // 28 Bathurst St: 30 events; Clubhouse: 8; West Commons: 2; West Lawn: 2.
  'toronto/stackt-market': {
    city: 'Toronto',
    name: 'Stackt Market',
    prep: 'at',
    intro:
      'Stackt Market, at 28 Bathurst Street, is the place we list free events most often in Toronto. Live music, screenings, food and brand pop ups take turns in its spaces, most often the Clubhouse, with others on the West Commons and the West Lawn. Every event we list here is free to attend, though some ask you to register first.',
  },
  // 235 Queens Quay W: 12 events; Harbourfront Centre named: 4; Community Square: 5.
  'toronto/harbourfront': {
    city: 'Toronto',
    name: 'Harbourfront',
    prep: 'at',
    intro:
      'Most free events we list at Harbourfront are at Harbourfront Centre, 235 Queens Quay West, often outdoors in Community Square. Concerts and screenings come up here more than anything else, along with food, workshops and festivals. Every event we list here is free to attend, though some ask you to register first.',
  },
  // 460 Front St W: 3; 486 Front St W: 2; "The Well": 3.
  'toronto/the-well': {
    city: 'Toronto',
    name: 'The Well',
    prep: 'at',
    intro:
      'The Well, on Front Street West, hosts brand pop ups with free food, beauty samples and classes in our listings. Every event we list here is free, though some ask you to register first.',
  },
  // "Sankofa Square": 9 events; Dundas St E addresses: 4.
  'toronto/sankofa-square': {
    city: 'Toronto',
    name: 'Sankofa Square',
    prep: 'at',
    intro:
      'Sankofa Square, on Dundas Street East, hosts free festivals and food giveaways in our listings, set up on the square itself or on the Dundas Street side. Every event we list here is free to attend.',
  },
  // 220 Yonge St: 5; "CF Toronto Eaton Centre": 4; Indigo: 2; Kiehl's: 1.
  'toronto/cf-eaton-centre': {
    city: 'Toronto',
    name: 'CF Eaton Centre',
    prep: 'at',
    intro:
      'Free beauty samples are the most common thing we list at CF Toronto Eaton Centre, 220 Yonge Street, from pop ups in the mall and from stores inside it such as Indigo and Kiehl’s, along with food and other giveaways.',
  },
  // "Nathan Phillips Square": 4; 100 Queen St W: 2; festival: 6 of 6.
  'toronto/nathan-phillips-square': {
    city: 'Toronto',
    name: 'Nathan Phillips Square',
    prep: 'at',
    intro:
      'Every event we have listed at Nathan Phillips Square, 100 Queen Street West, so far has been a festival or public celebration on the square, free to attend with no ticket.',
  },
  // Toronto Reference Library: 4; Village of Yorkville Park: 1; 55 Bloor St W: 1.
  'toronto/yorkville': {
    city: 'Toronto',
    name: 'Yorkville',
    prep: 'in',
    intro:
      'Free things to do in Yorkville in our listings range from talks and events at the Toronto Reference Library to festivals, concerts and beauty pop ups around Bloor Street West and the Village of Yorkville Park. Every event we list here is free to attend, though some ask you to register first.',
  },
  // The Bentway Skate Trail: 3; Canoe Landing Park: 1.
  'toronto/fort-york': {
    city: 'Toronto',
    name: 'Fort York',
    prep: 'at',
    intro:
      'Most free events we list around Fort York are on The Bentway Skate Trail, with others in Canoe Landing Park. Festivals are the most common. Every event we list here is free to attend.',
  },
  // fashion: 6 of 12; 430 West Broadway: 2; Shopify SoHo: 2; 494 Broadway: 1.
  'new-york/soho': {
    city: 'New York',
    name: 'SoHo',
    prep: 'in',
    intro:
      'In SoHo, most free events we list are fashion and beauty pop ups, on West Broadway, Broadway and the streets around them, plus brand events at Shopify SoHo.',
  },
  // Marcus Garvey Park, Harlem Rose Garden, Mount Morris Fire Watchtower, Ralph Ellison Plaza: 1 each; concerts 3, tours 3.
  'new-york/harlem': {
    city: 'New York',
    name: 'Harlem',
    prep: 'in',
    intro:
      'Free events in Harlem in our listings are spread across its parks and plazas, from Marcus Garvey Park and the Mount Morris Fire Watchtower to the Harlem Rose Garden and Ralph Ellison Plaza. Concerts and walking tours come up most often. Every event we list here is free to attend.',
  },
  // 475 Fifth Ave: 2; Le Carrousel: 1; Bryant Park Shop: 1.
  'new-york/bryant-park': {
    city: 'New York',
    name: 'Bryant Park',
    prep: 'at',
    intro:
      'Bryant Park hosts a mix of free events in our listings, from brand pop ups with free samples to tours and seasonal festivals, around the park, Le Carrousel and 475 Fifth Avenue. Every event we list here is free to attend.',
  },
  // Environmental Education Center: 3; Boathouse: 1; Pier 6: 1; Emily Warren Roebling Plaza: 1; workshops 3.
  'new-york/brooklyn-bridge-park': {
    city: 'New York',
    name: 'Brooklyn Bridge Park',
    prep: 'at',
    intro:
      'Free events at Brooklyn Bridge Park in our listings are often hands on workshops at the park’s Environmental Education Center, with others at the Boathouse, Pier 6 and Emily Warren Roebling Plaza. Every event we list here is free, though some ask you to register first.',
  },
  // McCarren Park: 2; Bedford Ave: 1; workshops 2.
  'new-york/williamsburg': {
    city: 'New York',
    name: 'Williamsburg',
    prep: 'in',
    intro:
      'Free events in Williamsburg in our listings include workshops, tours and brand pop ups, from McCarren Park to Bedford Avenue. Every event we list here is free to attend, though some ask you to register first.',
  },
  // Public Square and Gardens: 3; festivals 2.
  'new-york/hudson-yards': {
    city: 'New York',
    name: 'Hudson Yards',
    prep: 'at',
    intro:
      'Most free events we list at Hudson Yards are in its Public Square and Gardens, from seasonal festivals to concerts and food giveaways. Every event we list here is free to attend.',
  },
  // Charles A. Dana Discovery Center: 1; The Overlook at Wollman Rink: 1; tours 2.
  'new-york/central-park': {
    city: 'New York',
    name: 'Central Park',
    prep: 'in',
    intro:
      'Free events in Central Park in our listings include guided walks and tours, concerts and festivals, at places such as the Charles A. Dana Discovery Center and the Overlook at Wollman Rink. Every event we list here is free to attend.',
  },
  // Rockefeller Plaza: 1; South Plaza: 1.
  'new-york/rockefeller-center': {
    city: 'New York',
    name: 'Rockefeller Center',
    prep: 'at',
    intro:
      'Free events we list at Rockefeller Center are brand pop ups and food giveaways on Rockefeller Plaza and the South Plaza.',
  },
};

export function hasVenueRecord(city: string, hub: string): boolean {
  return `${city}/${hub}` in VENUES;
}

export function venuePrep(city: string, hub: string): 'at' | 'in' | null {
  return VENUES[`${city}/${hub}`]?.prep ?? null;
}

export type VenueRecordData = {
  venue: Venue;
  citySlug: string;
  total: number;
  recent: number;
  knownEnd: number;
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
  const ended = [...events.values()].filter((list) => list.every((row) => row.end_time));
  const earliest = firsts.reduce((a, b) => (a.start_time < b.start_time ? a : b));
  return {
    venue,
    citySlug: city,
    total: firsts.length,
    recent: firsts.filter((row) => new Date(row.start_time).getTime() >= since).length,
    // First and last dates are the same day in the city's time zone (both cities
    // are Eastern), among listings with a known end date (SEO brief P10).
    knownEnd: ended.length,
    singleDay: ended.filter(
      (list) => new Set(list.flatMap((row) => [torontoDateKey(new Date(row.start_time)), rowEndKey(row)])).size === 1,
    ).length,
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
      <h2>{venue.heading ?? `Free events ${venue.prep} ${venue.name}: what to expect`}</h2>
      <p>{venue.intro}</p>
      <p>
        Since {record.firstMonth} we have listed {record.total} free {record.total === 1 ? 'event' : 'events'} {venue.prep} {venue.name},{' '}
        {record.recent} of them in the last {RECURRING_WINDOW_DAYS} days.
        {record.topCategories.length > 0 && <> The most common were {listCategories(record.topCategories)}.</>}{' '}
        {record.weekday} of them started on a weekday rather than a weekend.
        {record.singleDay > 0 && record.knownEnd >= 3 && (
          <>
            {' '}Of the {record.knownEnd} with a known end date, {record.singleDay} ran on a single day
            {record.singleDay * 2 > record.knownEnd && record.knownEnd * 2 >= record.total ? ', so most are a one day stop rather than a long run.' : '.'}
          </>
        )}
        {record.latest && <> The most recent was {record.latest.brand}, on {record.latest.date}.</>}
      </p>
      <p>
        Listings submitted through the site are screened automatically and approved by a person before they appear. Listings we
        add from public event sources are checked by software and published without a separate review by a person. A listing
        comes off this page by itself once it has ended. When nothing is on, the page shows the last few listings here, so you can see what
        usually turns up.
      </p>
      <p>
        To hear about the next one, subscribe to our <a href={`${base}/calendar.ics`}>{venue.city} calendar feed</a> in your
        calendar app, which updates as new listings are added, or keep an eye on the <a href={`${base}/calendar`}>{venue.city} calendar</a>{' '}
        and <a href={`${base}/free-things-to-do`}>free things to do in {venue.city}</a>. Spotted {venue.missed ?? 'a free event here'} that we have missed?{' '}
        <a href={`${base}/submit`}>Send it in</a> and we will check it.
      </p>
    </section>
  );
}
