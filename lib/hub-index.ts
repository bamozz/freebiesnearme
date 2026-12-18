import { hubCopy } from '@/lib/hub-copy';
import { hubActive, recentEventCount } from '@/lib/hub-live';
import { hasVenueRecord } from '@/app/components/VenueRecord';
import type { Listing } from '@/types/pseo_types';

// Pages kept out of search until they have a written guide (SEO brief P9.1,
// Dec 18 2026, after the AdSense refusal for low value content). They stay open
// to visitors. To lift one, add its text to lib/hub-copy.ts and delete its line.
export const NEEDS_TEXT = new Set([
  'new-york/upper-west-side',
  'new-york/concert-screening',
  'new-york/fort-greene',
  'new-york/crotona-park',
  'new-york/midtown',
  'new-york/marine-park',
  'new-york/prospect-park',
  'new-york/inwood',
  'new-york/nolita',
  'new-york/sunset-park',
  'new-york/fashion',
  'new-york/west-village',
  'new-york/staten-island',
  'new-york/greenwich-village',
  'toronto/king-west',
  'toronto/tour',
  'toronto/entertainment-district',
  'toronto/parkdale',
  'toronto/church-wellesley-village',
  'toronto/financial-district',
  'toronto/the-annex',
  'toronto/west-queen-west',
]);

// Kept in search while its written section waits for approval, because it already
// shows up in Google (SEO correction to P9.1, Dec 18 2026). Delete the line once
// its text is in lib/hub-copy.ts.
const TEXT_COMING = new Set(['new-york/food-drink']);

// "May search engines index this area, venue or category page", used by the
// page's robots tag and by the sitemap. A page needs its own written section of
// about 60 words or more: an entry in lib/hub-copy.ts or a venue section
// (VenueRecord). Live listings alone are not enough, so a new page starts as
// noindex. A page with text must still pass hubActive() (lib/hub-live.ts).
// allRows: every approved row of the hub, active or not.
export function hubIndexable(city: string, hub: string, allRows: Listing[]): boolean {
  const path = `${city}/${hub}`;
  if (NEEDS_TEXT.has(path)) return false;
  const hasCopy = hubCopy(city, hub) !== null;
  if (!hasCopy && !hasVenueRecord(city, hub) && !TEXT_COMING.has(path)) return false;
  return hubActive(
    allRows.filter((row) => row.is_active),
    hub,
    { city, hasCopy, recentEvents: recentEventCount(allRows) },
  );
}
