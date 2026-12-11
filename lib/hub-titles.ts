import type { CityConfig } from '@/lib/cities';

// Search titles and H1s chosen by the SEO brief (P1.1 and P1.5, Dec 11 2026).
// The " | Freebies Near Me" suffix is added by the page. URLs and canonicals
// are unchanged. Hubs not listed keep the page's default wording.
const CATEGORY_HEADINGS: Record<string, (city: string) => string> = {
  'food-drink': (c) => `Free Food and Drinks in ${c} Today`,
  'concert-screening': (c) => `Free Concerts and Movie Screenings in ${c}`,
  'class-workshop': (c) => `Free Classes and Workshops in ${c}`,
  festival: (c) => `Free Festivals in ${c}`,
  tour: (c) => `Free Tours in ${c}`,
  beauty: (c) => `Free Beauty Samples in ${c}`,
};

const HUB_HEADINGS: Record<string, { title: string; h1: string }> = {
  'toronto/union-station': {
    title: 'Union Station Toronto Free Samples Today',
    h1: 'Free Samples at Union Station Toronto',
  },
};

export function hubHeading(city: CityConfig, hub: string, type: 'category' | 'neighbourhood'): { title: string; h1: string } | null {
  const own = HUB_HEADINGS[`${city.slug}/${hub}`];
  if (own) return own;
  const fn = type === 'category' ? CATEGORY_HEADINGS[hub] : undefined;
  if (!fn) return null;
  const text = fn(city.name);
  return { title: text, h1: text };
}
