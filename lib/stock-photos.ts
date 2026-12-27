import stock from '@/public/stock/stock-photos.json';
import type { Listing } from '@/types/pseo_types';

// Stock photos for listings with no picture of their own, picked the same way
// as assignStockPhotos() in public/<city>/index.html so a card looks the same
// on the city home and on the search pages: the brand's own pick first, then
// the category's list, the fallback list and finally any theme, never the same
// photo twice on one page. The database is never written.

type Theme = { file: string; author: string; source: string; alt?: string };
type StockFile = {
  themes: Record<string, Theme>;
  cards?: Record<string, Record<string, string>>;
  categories?: Record<string, string[]>;
  fallback?: string[];
};

export type StockFields = { image_stock?: boolean; image_alt?: string };

const STOCK = stock as unknown as StockFile;

function ok(theme: string | undefined): theme is string {
  if (!theme || !Object.prototype.hasOwnProperty.call(STOCK.themes, theme)) return false;
  const t = STOCK.themes[theme];
  return /^\/stock\/[\w-]+\.jpg$/.test(t.file || '') && /^https:\/\/unsplash\.com\//.test(t.source || '');
}

// A theme by name, only when it passes the same checks as the cards' photos.
export function stockTheme(theme: string): Theme | undefined {
  return ok(theme) ? STOCK.themes[theme] : undefined;
}

// exclude: themes the page already shows elsewhere, so no photo appears twice.
export function assignStockPhotos<T extends Listing>(rows: T[], exclude: Iterable<string> = []): (T & StockFields)[] {
  const picks = new Map<string, string>();
  const used = new Set<string>(exclude);
  for (const r of rows) {
    if (r.image_url || picks.has(r.brand)) continue;
    const t = STOCK.cards?.[r.city_slug]?.[r.brand];
    if (ok(t) && !used.has(t)) {
      picks.set(r.brand, t);
      used.add(t);
    }
  }
  for (const r of rows.slice().sort((a, b) => String(a.id).localeCompare(String(b.id)))) {
    if (r.image_url || picks.has(r.brand)) continue;
    const pool = [...(STOCK.categories?.[r.category_slug] ?? []), ...(STOCK.fallback ?? []), ...Object.keys(STOCK.themes)];
    const t = pool.find((x) => ok(x) && !used.has(x));
    if (t) {
      picks.set(r.brand, t);
      used.add(t);
    }
  }
  return rows.map((r) => {
    const t = r.image_url ? undefined : picks.get(r.brand);
    if (!t) return r;
    const s = STOCK.themes[t];
    return {
      ...r,
      image_url: s.file,
      image_source: s.source,
      image_author: s.author,
      image_licence: null,
      image_fit: null,
      image_stock: true,
      image_alt: s.alt || '',
    };
  });
}
