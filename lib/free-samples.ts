import { createServerClient, LISTING_PUBLIC_COLUMNS } from '@/lib/supabase';
import { CATEGORY_LABEL } from '@/lib/categories';
import { torontoDateKey, TORONTO_TZ } from '@/lib/datetime';
import { rowEndKey } from '@/lib/group-listings';
import type { Listing } from '@/types/pseo_types';

// /toronto/free-samples (SEO brief P8, Dec 18 2026). Change this date only when
// the page's text changes: "Last updated" and the sitemap date read it.
export const SAMPLES_TEXT_UPDATED = '2026-12-18';

export const SAMPLE_PLACES = [
  { slug: 'union-station', name: 'Union Station', top: 2 },
  { slug: 'cf-eaton-centre', name: 'CF Toronto Eaton Centre', top: 2 },
  { slug: 'the-well', name: 'The Well', top: 3 },
  { slug: 'sankofa-square', name: 'Sankofa Square', top: 2 },
  { slug: 'stackt-market', name: 'STACKT Market', top: 2 },
];

const PLURAL: Record<string, string> = { class_workshop: 'classes', concert_screening: 'concerts and screenings', festival: 'festivals', tour: 'tours' };

export type PlaceCount = { slug: string; name: string; total: number; weekday: number; oneDay: number; top: string };

// Counted from our own listings on every request, the way the venue pages count
// (VenueRecord): one event per group_id, or per brand and offering without one,
// and Misc. is not named as a kind. oneDay looks at the dates themselves, so one
// record that runs for a week, or has no end date, is not a single day.
export async function countSamplePlaces(): Promise<PlaceCount[]> {
  const { data } = await createServerClient()
    .from('listings')
    .select(LISTING_PUBLIC_COLUMNS)
    .eq('city_slug', 'toronto')
    .eq('moderation_status', 'approved')
    .in('neighbourhood_slug', SAMPLE_PLACES.map((p) => p.slug))
    .gte('start_time', '2026-08-01T04:00:00Z')
    .returns<Listing[]>();
  return SAMPLE_PLACES.map((place) => {
    const events = new Map<string, Listing[]>();
    for (const row of data ?? []) {
      if (row.neighbourhood_slug !== place.slug) continue;
      const key = row.group_id || `${row.brand}|${row.what}`;
      events.set(key, [...(events.get(key) ?? []), row]);
    }
    const kinds = new Map<string, number>();
    let weekday = 0;
    let oneDay = 0;
    for (const rows of events.values()) {
      const first = rows.reduce((a, b) => (a.start_time < b.start_time ? a : b));
      const day = new Date(first.start_time).toLocaleDateString('en-US', { weekday: 'short', timeZone: TORONTO_TZ });
      if (day !== 'Sat' && day !== 'Sun') weekday += 1;
      if (rows.every((r) => r.end_time) && new Set(rows.flatMap((r) => [torontoDateKey(new Date(r.start_time)), rowEndKey(r)])).size === 1) oneDay += 1;
      if (first.category !== 'misc') kinds.set(first.category, (kinds.get(first.category) ?? 0) + 1);
    }
    const top = [...kinds.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, place.top)
      .map(([id, n]) => `${PLURAL[id] ?? (CATEGORY_LABEL[id as keyof typeof CATEGORY_LABEL] ?? id).toLowerCase().replace(' & ', ' and ')} (${n})`)
      .join(', ');
    return { slug: place.slug, name: place.name, total: events.size, weekday, oneDay, top: top.charAt(0).toUpperCase() + top.slice(1) };
  });
}
