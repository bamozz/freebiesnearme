import { createServerClient, LISTING_PUBLIC_COLUMNS } from '@/lib/supabase';
import { liveHubListings } from '@/lib/hub-live';
import { withClearedImages } from '@/lib/image-hosts';
import { assignStockPhotos } from '@/lib/stock-photos';
import type { GroupedListing, ListingStop } from '@/lib/group-listings';
import type { Listing } from '@/types/pseo_types';

// What an empty area, venue or category page shows instead (SEO brief P9.2,
// Dec 18 2026): up to NEARBY_MAX live or coming listings of the same city.
export const NEARBY_MAX = 6;

type Point = { lat: number; lng: number };

// Approximate centres of the listed places we have never had a listing in, used
// only to sort by distance. Every other place uses its own listings.
const CENTRES: Record<string, [number, number]> = {
  'toronto/liberty-village': [43.638, -79.42],
  'toronto/corso-italia': [43.677, -79.446],
  'toronto/davisville-village': [43.702, -79.389],
  'toronto/forest-hill': [43.694, -79.414],
  'toronto/greektown': [43.678, -79.351],
  'toronto/high-park': [43.6465, -79.4637],
  'toronto/lawrence-park': [43.722, -79.396],
  'toronto/weston': [43.7, -79.516],
  'toronto/mount-dennis': [43.688, -79.489],
  'toronto/oakwood-village': [43.687, -79.438],
  'new-york/brooklyn-heights': [40.696, -73.9936],
  'new-york/chinatown': [40.7158, -73.997],
  'new-york/civic-center': [40.7141, -74.0031],
  'new-york/dumbo': [40.7033, -73.9881],
  'new-york/fordham': [40.8615, -73.89],
  'new-york/gramercy': [40.7368, -73.9845],
  'new-york/hudson-square': [40.7265, -74.0075],
  'new-york/little-italy': [40.7191, -73.9973],
  'new-york/long-island-city': [40.7447, -73.9485],
  'new-york/mott-haven': [40.809, -73.9229],
  'new-york/murray-hill': [40.7479, -73.9757],
  'new-york/noho': [40.7287, -73.9926],
  'new-york/park-slope': [40.671, -73.9814],
  'new-york/red-hook': [40.6734, -74.0083],
  'new-york/rockaway-beach': [40.5861, -73.8116],
  'new-york/snug-harbor': [40.6444, -74.1027],
  'new-york/st-george': [40.6437, -74.0736],
};

function median(values: number[]): number {
  return values.slice().sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

// A place's position: the middle of its own listings, past ones included.
function centreOf(city: string, hub: string, rows: Listing[]): Point | null {
  if (rows.length) return { lat: median(rows.map((r) => r.lat)), lng: median(rows.map((r) => r.lng)) };
  const c = CENTRES[`${city}/${hub}`];
  return c ? { lat: c[0], lng: c[1] } : null;
}

// Squared distance, flat earth: enough to sort places within one city.
function distance(a: Point, b: Point): number {
  const dx = (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180);
  const dy = a.lat - b.lat;
  return dx * dx + dy * dy;
}

// On now first, then by start time.
function soonest(a: GroupedListing, b: GroupedListing): number {
  if (a.groupStatus !== b.groupStatus) return a.groupStatus === 'live' ? -1 : 1;
  return new Date(a.start_time).getTime() - new Date(b.start_time).getTime();
}

// Two stops are one venue when they are within about 150 m of each other or share
// a street address ("28 Bathurst St").
const SAME_VENUE = (150 / 111000) ** 2;
const VENUE_MAX = 2;
const street = (address: string | null) => address?.match(/\b\d+ [A-Z][\w.'’]*(?: [A-Z][\w.'’]*)?/)?.[0].toLowerCase() ?? null;

function sameVenue(a: ListingStop, b: ListingStop): boolean {
  return distance(a, b) < SAME_VENUE || (street(a.address) !== null && street(a.address) === street(b.address));
}

export type NearbyListing = { listing: GroupedListing; area: { slug: string; label: string } };

// hubRows: every approved row of the empty page itself, for its position. A
// category page passes no near, and gets the soonest listings of the city.
export async function nearbyListings(city: string, near?: { hub: string; hubRows: Listing[] }): Promise<NearbyListing[]> {
  const { data } = await createServerClient()
    .from('listings')
    .select(LISTING_PUBLIC_COLUMNS)
    .eq('city_slug', city)
    .eq('moderation_status', 'approved')
    .eq('is_active', true)
    .order('start_time', { ascending: true })
    .returns<Listing[]>();
  const items = liveHubListings(withClearedImages(data ?? [])).sort(soonest);
  const centre = near ? centreOf(city, near.hub, near.hubRows) : null;
  const ranked = items.map((listing) => {
    // A listing with several stops counts from its closest one.
    const stop = centre ? listing.stops.reduce((a, b) => (distance(centre, b) < distance(centre, a) ? b : a)) : listing.stops[0];
    return { listing, stop, d: centre ? distance(centre, stop) : 0 };
  });
  let top = ranked.slice(0, NEARBY_MAX);
  if (centre) {
    ranked.sort((a, b) => a.d - b.d);
    // At most VENUE_MAX from one venue; more only when the city has too few venues.
    const picked: typeof ranked = [];
    for (const r of ranked) {
      if (picked.length === NEARBY_MAX) break;
      if (picked.filter((p) => sameVenue(p.stop, r.stop)).length < VENUE_MAX) picked.push(r);
    }
    const rest = ranked.filter((r) => !picked.includes(r));
    top = [...picked, ...rest].slice(0, NEARBY_MAX).sort((a, b) => a.d - b.d);
  }
  const withPhotos = assignStockPhotos(top.map((r) => r.listing));
  return top.map((r, i) => ({
    listing: withPhotos[i],
    area: { slug: r.stop.neighbourhood_slug, label: r.stop.neighbourhood },
  }));
}
