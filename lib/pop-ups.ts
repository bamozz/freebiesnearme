import { groupListings, type GroupedListing } from '@/lib/group-listings';
import { liveHubListings } from '@/lib/hub-live';
import { withClearedImages } from '@/lib/image-hosts';
import { assignStockPhotos } from '@/lib/stock-photos';
import { loadAllCityRows } from '@/lib/areas';
import type { Listing, ListingCategory } from '@/types/pseo_types';

// /new-york/pop-ups (SEO brief P11, Dec 18 2026). Set this to the day the guide
// goes live, then change it only when the guide's text changes: the page shows
// it as "Last updated" and the sitemap uses it.
export const POP_UPS_TEXT_UPDATED = '2026-12-18';

const POP_UP_CATEGORIES = new Set<ListingCategory>(['beauty', 'fashion', 'food', 'tech']);

// SEO's rule for the live list: these categories, plus any listing with
// "pop up" in its name. Wellness is out: it brought in guided walks and hikes.
export function isPopUp(listing: Pick<Listing, 'category' | 'brand'>): boolean {
  return POP_UP_CATEGORIES.has(listing.category) || /pop[\s-]?up/i.test(listing.brand);
}

const MIN_CARDS = 3;

const endOf = (listing: GroupedListing) => new Date(listing.end_time ?? listing.start_time).getTime();

// Current and coming ones, nearest date first, then the latest ended ones when
// there are fewer than MIN_CARDS.
export async function loadPopUps(city: string): Promise<{ current: GroupedListing[]; ended: GroupedListing[] }> {
  const rows = withClearedImages((await loadAllCityRows(city)).filter(isPopUp));
  const current = liveHubListings(rows.filter((row) => row.is_active)).sort((a, b) =>
    a.groupStatus === b.groupStatus
      ? new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
      : a.groupStatus === 'live' ? -1 : 1,
  );
  const ended = groupListings(rows)
    .filter((listing) => listing.groupStatus === 'ended')
    .sort((a, b) => endOf(b) - endOf(a))
    .slice(0, Math.max(0, MIN_CARDS - current.length));
  // Photos are picked for all the cards at once, so none shows twice.
  const cards = assignStockPhotos([...current, ...ended]);
  return { current: cards.slice(0, current.length), ended: cards.slice(current.length) };
}
