import type { Listing } from '@/types/pseo_types';
import { loadAllCityRows } from '@/lib/areas';
import { hubIndexable } from '@/lib/hub-live';

// Skating listings (SEO brief P4.2): a listing whose name, short line or
// description mentions skating or a skate (skate, skates, skating). "Rink" on
// its own is not enough: a film shown at a rink is not skating.
export const SKATING_RE = /\bskat(e|es|ing)\b/i;

export function isSkating(row: Pick<Listing, 'what' | 'description' | 'brand'>): boolean {
  return SKATING_RE.test(`${row.what ?? ''} ${row.description ?? ''} ${row.brand}`);
}

// Page copy. Every place named is from our own listings (counts in the P4
// report); nothing about hours, prices or rentals.
export const SKATING_COPY: Record<string, { title: string; h1: string; description: string; intro: string }> = {
  toronto: {
    title: 'Free Skating in Toronto',
    h1: 'Free Skating in Toronto',
    description: 'Free skating events in Toronto: skate nights, rink openings and winter festivals with skating, from our own listings, updated daily.',
    intro:
      'Free skating events in Toronto: skate nights with live DJs, rink and skate trail openings, and winter festivals with skating. Recent listings have been at the Bentway Skate Trail, the Harbourfront Centre rink, Nathan Phillips Square and the Coca-Cola Coliseum. Each card has the date, the place and a link to the organizer.',
  },
  'new-york': {
    title: 'Free Ice Skating in NYC',
    h1: 'Free Ice Skating in New York City',
    description: 'Free ice skating events in New York City: rink openings and winter festivals with skating, from our own listings, updated daily.',
    intro:
      'Free ice skating events in New York City: rink opening days and winter festivals with skating. Recent listings include free skating on opening day at Roebling Rink in Brooklyn Bridge Park, pop up skating at the Highland Park Winter Fest and the Bryant Park tree lighting, with public skating after the show. Each card has the date, the place and a link to the organizer.',
  },
};

// Indexed only with 2+ live skating listings (SEO P4 fix): the 90 day
// recurring rule is off here, so a skating page with one card left drops to
// noindex and out of the sitemap, and comes back by itself when 2 are live.
export function skatingRowsIndexable(city: string, rows: Listing[]): boolean {
  return hubIndexable(rows.filter((r) => r.is_active), 'skating', { city, hasCopy: false, recentEvents: 0 });
}

export async function skatingIndexable(city: string): Promise<boolean> {
  return skatingRowsIndexable(city, (await loadAllCityRows(city)).filter(isSkating));
}
