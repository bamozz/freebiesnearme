import { groupListings, type GroupedListing } from '@/lib/group-listings';
import { loadCityListings } from '@/lib/city-guide';
import { loadAllCityRows } from '@/lib/areas';
import type { Listing, ListingCategory } from '@/types/pseo_types';

// /new-york/pop-ups (SEO brief P11, Dec 18 2026). Set this to the day the guide
// goes live, then change it only when the guide's text changes: the page shows
// it as "Last updated" and the sitemap uses it.
export const POP_UPS_TEXT_UPDATED = '2026-12-18';

const POP_UP_CATEGORIES = new Set<ListingCategory>(['beauty', 'fashion', 'food', 'tech', 'wellness']);

// The brief's rule for the live list: these categories, plus any listing with
// "pop up" in its name.
export function isPopUp(listing: Pick<Listing, 'category' | 'brand'>): boolean {
  return POP_UP_CATEGORIES.has(listing.category) || /pop[\s-]?up/i.test(listing.brand);
}

// Current and coming ones, nearest date first. Only when there are none, the
// last three that have ended.
export async function loadPopUps(city: string): Promise<{ current: GroupedListing[]; ended: GroupedListing[] }> {
  const current = (await loadCityListings(city)).filter(isPopUp);
  if (current.length) return { current, ended: [] };
  const ended = groupListings((await loadAllCityRows(city)).filter(isPopUp))
    .filter((listing) => listing.groupStatus === 'ended')
    .sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime())
    .slice(0, 3);
  return { current, ended };
}
