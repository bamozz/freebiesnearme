import { createServerClient, LISTING_PUBLIC_COLUMNS } from '@/lib/supabase';
import { CATEGORIES } from '@/lib/categories';
import { getCity } from '@/lib/cities';
import { hubCopy } from '@/lib/hub-copy';
import { hubActive, recentEventCount } from '@/lib/hub-live';
import type { Listing } from '@/types/pseo_types';

// Area and venue pages of a city, and New York's boroughs (SEO brief P2.2 and
// P2.3, Dec 11 2026).

export type Borough = 'manhattan' | 'brooklyn' | 'queens' | 'bronx' | 'staten-island';

export const BOROUGHS: { slug: Borough; label: string; page: boolean }[] = [
  { slug: 'manhattan', label: 'Manhattan', page: true },
  { slug: 'brooklyn', label: 'Brooklyn', page: true },
  { slug: 'queens', label: 'Queens', page: true },
  { slug: 'bronx', label: 'The Bronx', page: true },
  { slug: 'staten-island', label: 'Staten Island', page: false },
];

// The borough of one New York address, from its ZIP code (Manhattan 100xx to
// 102xx, Staten Island 103xx, the Bronx 104xx, Brooklyn 112xx, Queens 110xx,
// 111xx, 113xx, 114xx and 116xx) or, without one, the word Brooklyn.
export function boroughOfAddress(address: string | null): Borough | null {
  if (!address) return null;
  const zips = address.match(/\b1\d{4}\b/g) ?? [];
  for (const z of zips) {
    const n = Number(z);
    if (n >= 10000 && n <= 10299) return 'manhattan';
    if (n >= 10300 && n <= 10399) return 'staten-island';
    if (n >= 10400 && n <= 10499) return 'bronx';
    if (n >= 11200 && n <= 11299) return 'brooklyn';
    if ((n >= 11000 && n <= 11199) || (n >= 11300 && n <= 11499) || (n >= 11600 && n <= 11699)) return 'queens';
  }
  if (/\bbrooklyn\b/i.test(address)) return 'brooklyn';
  return null;
}

// Each area's borough: the one most of its addresses name. An address with no
// ZIP code takes its area's borough.
export function boroughsByArea(rows: Pick<Listing, 'neighbourhood_slug' | 'address'>[]): Map<string, Borough> {
  const votes = new Map<string, Map<Borough, number>>();
  for (const row of rows) {
    const b = boroughOfAddress(row.address);
    if (!b) continue;
    const v = votes.get(row.neighbourhood_slug) ?? new Map<Borough, number>();
    v.set(b, (v.get(b) ?? 0) + 1);
    votes.set(row.neighbourhood_slug, v);
  }
  const out = new Map<string, Borough>();
  for (const [slug, v] of votes) out.set(slug, [...v.entries()].sort((a, b) => b[1] - a[1])[0][0]);
  return out;
}

export function rowBorough(row: Pick<Listing, 'neighbourhood_slug' | 'address'>, byArea: Map<string, Borough>): Borough | null {
  return boroughOfAddress(row.address) ?? byArea.get(row.neighbourhood_slug) ?? null;
}

export type Area = { slug: string; label: string; borough: Borough | null };

// Every approved row of a city, active or not.
export async function loadAllCityRows(city: string): Promise<Listing[]> {
  const { data } = await createServerClient()
    .from('listings')
    .select(LISTING_PUBLIC_COLUMNS)
    .eq('city_slug', city)
    .eq('moderation_status', 'approved')
    .returns<Listing[]>();
  return data ?? [];
}

// The city's area and venue pages worth linking to (hubActive), sorted by name.
// Some are noindex until they have a written section (lib/hub-index.ts); they
// stay open to visitors, so they stay linked.
export function activeAreas(city: string, rows: Listing[]): Area[] {
  const cityConfig = getCity(city);
  const categorySlugs = new Set(CATEGORIES.map((c) => c.slug));
  const byArea = boroughsByArea(rows);
  const groups = new Map<string, Listing[]>();
  for (const row of rows) {
    if (!row.neighbourhood_slug || categorySlugs.has(row.neighbourhood_slug)) continue;
    const list = groups.get(row.neighbourhood_slug);
    if (list) list.push(row);
    else groups.set(row.neighbourhood_slug, [row]);
  }
  const labels = new Map((cityConfig?.neighbourhoods ?? []).map((n) => [n.slug, n.label]));
  // Areas with their own text are listed even with no listings yet.
  for (const n of cityConfig?.neighbourhoods ?? []) if (hubCopy(city, n.slug) && !groups.has(n.slug)) groups.set(n.slug, []);
  const areas: Area[] = [];
  for (const [slug, all] of groups) {
    const active = all.filter((r) => r.is_active);
    if (!hubActive(active, slug, { city, hasCopy: hubCopy(city, slug) !== null, recentEvents: recentEventCount(all) })) continue;
    areas.push({ slug, label: labels.get(slug) ?? all[0]?.neighbourhood ?? slug, borough: city === 'new-york' ? byArea.get(slug) ?? null : null });
  }
  return areas.sort((a, b) => a.label.localeCompare(b.label));
}
