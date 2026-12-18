import type { Listing } from '@/types/pseo_types';
import { groupListings, type GroupedListing } from '@/lib/group-listings';

// The one definition of "this hub has something to show": the hub's rows,
// grouped the way the page groups them, minus every group that has wrapped
// up. The hub page, its <meta robots> decision and the sitemap all use this
// function, so a hub is listed in the sitemap, indexable and non-empty for
// exactly the same reason.
export function liveHubListings(rows: Listing[]): GroupedListing[] {
  return groupListings(rows).filter((listing) => listing.groupStatus !== 'ended');
}

// A hub with fewer live listings than this is thin for search: its page asks
// search engines not to index it and the sitemap leaves it out, and both switch
// back by themselves once enough listings are live. Category and neighbourhood
// hubs follow the same rule (SEO check, Nov 27 2026, for the AdSense review).
export const MIN_INDEXABLE_LISTINGS = 2;

// The misc hubs are never indexed: the category name carries no search intent.
const NEVER_INDEXED = new Set(['misc']);

// A recurring place stays indexable even on a day with nothing live: a hub with
// at least RECURRING_MIN_EVENTS separate events starting in the last
// RECURRING_WINDOW_DAYS days (SEO brief P1.1, Dec 11 2026). Only one-off or
// dead hubs drop to noindex.
export const RECURRING_MIN_EVENTS = 3;
export const RECURRING_WINDOW_DAYS = 90;

// Hubs that are always indexable, whatever their listings (city/hub).
// Union Station is the site's best search earner (SEO brief P1.1).
export const ALWAYS_INDEXED = new Set(['toronto/union-station']);

// Separate events among the rows whose start falls in the last
// RECURRING_WINDOW_DAYS days. Rows of one event (a shared group_id, or the same
// brand on several days) count once. Pass every approved row of the hub, active
// or not: an event that has ended still counts.
export function recentEventCount(rows: Pick<Listing, 'start_time' | 'group_id' | 'brand'>[], now = new Date()): number {
  const since = now.getTime() - RECURRING_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const events = new Set<string>();
  for (const row of rows) {
    if (new Date(row.start_time).getTime() >= since) events.add(row.group_id || `brand-${row.brand}`);
  }
  return events.size;
}

// Is this hub active enough to point people to? It picks the
// area links on the free things to do page and the skating pages' indexing.
// Hub pages are indexed by their written text instead: hubIndexable() in
// lib/hub-index.ts.
// 1. misc hubs: never.
// 2. ALWAYS_INDEXED hubs: always.
// 3. A hub with its own original text (lib/hub-copy.ts): always, since the page
//    has real content of its own even with no listings.
// 4. A recurring place (recentEvents >= RECURRING_MIN_EVENTS): always.
// 5. Anything else: only with at least MIN_INDEXABLE_LISTINGS live listings.
export function hubActive(
  rows: Listing[],
  hub: string,
  opts: { city?: string; hasCopy?: boolean; recentEvents?: number } = {},
): boolean {
  if (NEVER_INDEXED.has(hub)) return false;
  if (opts.city && ALWAYS_INDEXED.has(`${opts.city}/${hub}`)) return true;
  if (opts.hasCopy) return true;
  if ((opts.recentEvents ?? 0) >= RECURRING_MIN_EVENTS) return true;
  return liveHubListings(rows).length >= MIN_INDEXABLE_LISTINGS;
}
