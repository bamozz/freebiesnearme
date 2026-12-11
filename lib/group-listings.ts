import type { Listing } from '@/types/pseo_types';
import { hasClockTime, torontoDateKey } from '@/lib/datetime';

export type ListingWindow = {
  start_time: string;
  end_time: string | null;
};

export type ListingStop = {
  address: string | null;
  neighbourhood: string;
  neighbourhood_slug: string;
  lat: number;
  lng: number;
  windows: ListingWindow[];
};

export type GroupedListing = Listing & {
  stops: ListingStop[];
  groupStatus: 'live' | 'soon' | 'ended';
};

// A row's own last calendar date, Toronto-local - the half-open-midnight
// convention (a date-only end landing exactly at midnight represents the
// end of the previous day) is honoured the same way formatTimeRange() and
// CalendarGrid's stopDateKeys() do.
export function rowEndKey(row: { start_time: string; end_time: string | null }): string {
  const startKey = torontoDateKey(new Date(row.start_time));
  if (!row.end_time) return startKey;
  const end = new Date(row.end_time);
  const endKey = hasClockTime(end) ? torontoDateKey(end) : torontoDateKey(new Date(end.getTime() - 60000));
  return endKey < startKey ? startKey : endKey;
}

// A row with a real end clock time (e.g. 6pm, not a date-only listing's
// midnight marker) is done once that moment passes, even if today's date
// is still within its range - a 4-6pm pop-up should read "wrapped up" at
// 6:01pm, not stay "live" for the rest of the day.
function isRowPastExactEnd(row: { end_time: string | null }, now: Date): boolean {
  if (!row.end_time) return false;
  const end = new Date(row.end_time);
  return hasClockTime(end) && now > end;
}

// "Live" means today's date falls somewhere in the row's own date range -
// not that the current time is precisely between its start and end clock
// times. A class starting at 6pm today reads as live all day today, not
// just from 6pm on. The exception is the end boundary: a row with an
// exact end time is excluded once that time has actually passed (see
// isRowPastExactEnd) - date-only listings have no such moment, so they
// stay live for their whole last calendar day.
function isRowLiveToday(row: { start_time: string; end_time: string | null }, todayKey: string, now: Date): boolean {
  if (isRowPastExactEnd(row, now)) return false;
  const startKey = torontoDateKey(new Date(row.start_time));
  return todayKey >= startKey && todayKey <= rowEndKey(row);
}

// Mirrors groupRows()/transformGroup()/statusFromWindows() in
// public/toronto/index.html and map.html, so a multi-location promo
// (e.g. Krispy Kreme's downtown locations) reads as one card everywhere
// on the site instead of one card per row, and the map gets one pin per
// stop instead of the whole group collapsing onto a single point.
//
// Grouping key: rows sharing an explicit group_id always group together
// (the multi-stop-promo case). Rows without one only auto-group when
// brand, neighbourhood, AND offering (what) all match - the same brand
// at the same spot on different dates becomes one card with multiple
// time windows, but different locations stay split unless group_id ties
// them together on purpose.
export function groupListings(rows: Listing[]): GroupedListing[] {
  const groups = new Map<string, Listing[]>();
  const order: string[] = [];
  for (const row of rows) {
    const key = row.group_id || `brand-${row.brand}|loc-${row.neighbourhood}|what-${row.what}`;
    if (!groups.has(key)) {
      groups.set(key, []);
      order.push(key);
    }
    groups.get(key)!.push(row);
  }

  return order.map((key) => {
    const group = groups
      .get(key)!
      .slice()
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
    const primary = group[0];

    // Deduped on coordinates alone (rounded to ~11m, not an exact address
    // string match - two rows for the same real place can have slightly
    // different address text) rather than coordinates+time, so the same
    // location on different dates (e.g. a book sale running Oct 1, 2, 3)
    // collapses into one pin with multiple dates listed, instead of one
    // identical pin per date.
    const stopsByLocation = new Map<string, ListingStop>();
    const stopOrder: string[] = [];
    for (const r of group) {
      const locationKey = `${r.lat.toFixed(4)}|${r.lng.toFixed(4)}`;
      let stop = stopsByLocation.get(locationKey);
      if (!stop) {
        stop = {
          address: r.address,
          neighbourhood: r.neighbourhood,
          neighbourhood_slug: r.neighbourhood_slug,
          lat: r.lat,
          lng: r.lng,
          windows: [],
        };
        stopsByLocation.set(locationKey, stop);
        stopOrder.push(locationKey);
      }
      // Guards against a literal duplicate row (same place, same window)
      // adding the same date twice.
      const windowKey = `${r.start_time}|${r.end_time}`;
      if (!stop.windows.some((w) => `${w.start_time}|${w.end_time}` === windowKey)) {
        stop.windows.push({ start_time: r.start_time, end_time: r.end_time });
      }
    }
    const stops = stopOrder.map((k) => stopsByLocation.get(k)!);

    // A row whose own date range includes today, if any - checked per
    // row rather than the group's overall min/max span, so a recurring
    // listing (e.g. weekly Tuesday evening classes) doesn't read as
    // "live" on the days between sessions just because it's after the
    // first session and before the last.
    const now = new Date();
    const todayKey = torontoDateKey(now);
    const activeRow = group.find((r) => isRowLiveToday(r, todayKey, now));
    const upcomingRows = group.filter((r) => torontoDateKey(new Date(r.start_time)) > todayKey);
    const groupStatus: 'live' | 'soon' | 'ended' = activeRow ? 'live' : upcomingRows.length ? 'soon' : 'ended';

    // The occurrence relevant right now: today's, else the soonest
    // upcoming one, else the most recent past one (group is already
    // sorted ascending) - used as the base for start_time/end_time below
    // so statusLabel's day count, calendar-add, and the single "time"
    // display all reflect what's actually next, not always the group's
    // very first (likely already past) row.
    const referenceRow = activeRow ?? (upcomingRows.length ? upcomingRows[0] : group[group.length - 1]);

    return {
      ...primary,
      start_time: referenceRow.start_time,
      end_time: referenceRow.end_time,
      stops,
      groupStatus,
    };
  });
}
