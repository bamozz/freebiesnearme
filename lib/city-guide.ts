import { createServerClient, LISTING_PUBLIC_COLUMNS } from '@/lib/supabase';
import { groupListings, rowEndKey, type GroupedListing } from '@/lib/group-listings';
import { torontoDateKey, TORONTO_TZ } from '@/lib/datetime';
import { withClearedImages } from '@/lib/image-hosts';
import { assignStockPhotos } from '@/lib/stock-photos';
import type { Listing } from '@/types/pseo_types';

// Shared data for the city guide pages (/<city>/free-things-to-do, /today,
// /this-weekend; SEO brief P1.3 and P1.4, Dec 11 2026). Dates use the city's
// own time zone; both cities are Eastern (lib/datetime.ts).

// Every approved, active listing of the city that has not wrapped up, grouped
// the way the hub pages group them, soonest first.
export async function loadCityListings(city: string, excludeStock: string[] = []): Promise<GroupedListing[]> {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('listings')
    .select(LISTING_PUBLIC_COLUMNS)
    .eq('city_slug', city)
    .eq('is_active', true)
    .eq('moderation_status', 'approved')
    .order('start_time', { ascending: true })
    .returns<Listing[]>();
  return groupListings(assignStockPhotos(withClearedImages(data ?? []), excludeStock))
    .filter((listing) => listing.groupStatus !== 'ended')
    .sort((a, b) => (a.groupStatus === b.groupStatus ? 0 : a.groupStatus === 'live' ? -1 : 1));
}

export function addDays(key: string, days: number): string {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Friday to Sunday. From Friday to Sunday it is the current weekend; from
// Monday to Thursday it is the coming one.
export function weekendKeys(now = new Date()): { friday: string; sunday: string } {
  const today = torontoDateKey(now);
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(
    now.toLocaleDateString('en-US', { weekday: 'short', timeZone: TORONTO_TZ }),
  );
  const friday = dow === 5 || dow === 6 || dow === 0 ? addDays(today, -((dow + 2) % 7)) : addDays(today, 5 - dow);
  return { friday, sunday: addDays(friday, 2) };
}

// Does any date of the listing fall between two date keys (inclusive)?
export function happensBetween(listing: GroupedListing, from: string, to: string): boolean {
  return listing.stops.some((stop) =>
    stop.windows.some((w) => {
      const start = torontoDateKey(new Date(w.start_time));
      const end = rowEndKey(w);
      return start <= to && end >= from;
    }),
  );
}

export function formatKey(key: string, opts: Intl.DateTimeFormatOptions): string {
  return new Date(`${key}T12:00:00Z`).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });
}

export function todayLabel(now = new Date()): string {
  return now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: TORONTO_TZ });
}
