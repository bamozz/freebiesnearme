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
  // SEO brief P3.4: "Free Concerts and Movie Screenings in NYC" is 60 with the suffix, so "Film".
  // The P1.5 Toronto title was 64 with the suffix.
  'toronto/concert-screening': { title: 'Free Concerts and Screenings in Toronto', h1: 'Free Concerts and Movie Screenings in Toronto' },
  'new-york/concert-screening': { title: 'Free Concerts and Film Screenings in NYC', h1: 'Free Concerts and Movie Screenings in New York' },
  // SEO brief P2.1 (Dec 11 2026).
  'toronto/stackt-market': { title: 'Stackt Market Events and Free Pop Ups', h1: 'Free Events and Pop Ups at Stackt Market' },
  'toronto/harbourfront': { title: 'Free Events at Harbourfront Toronto', h1: 'Free Events at Harbourfront, Toronto' },
  'toronto/the-well': { title: 'The Well Toronto Events and Free Samples', h1: 'Free Events and Samples at The Well, Toronto' },
  'toronto/sankofa-square': { title: 'Sankofa Square Events Today, Free', h1: 'Free Events at Sankofa Square, Toronto' },
  'toronto/cf-eaton-centre': { title: 'Eaton Centre Events and Free Samples', h1: 'Free Events and Samples at CF Eaton Centre' },
  'toronto/nathan-phillips-square': { title: 'Nathan Phillips Square Events Today', h1: 'Free Events at Nathan Phillips Square' },
  'toronto/yorkville': { title: 'Free Things to Do in Yorkville Today', h1: 'Free Things to Do in Yorkville, Toronto' },
  'toronto/fort-york': { title: 'Fort York Events Today, Free', h1: 'Free Events at Fort York, Toronto' },
  'new-york/soho': { title: 'Free Things to Do in SoHo NYC Today', h1: 'Free Things to Do in SoHo, New York' },
  'new-york/harlem': { title: 'Free Events in Harlem Today', h1: 'Free Events in Harlem, New York' },
  'new-york/bryant-park': { title: 'Bryant Park Events Today, Free', h1: 'Free Events at Bryant Park, New York' },
  'new-york/brooklyn-bridge-park': { title: 'Brooklyn Bridge Park Events Today, Free', h1: 'Free Events at Brooklyn Bridge Park' },
  'new-york/williamsburg': { title: 'Free Events in Williamsburg Brooklyn', h1: 'Free Events in Williamsburg, Brooklyn' },
  'new-york/hudson-yards': { title: 'Hudson Yards Events Today, Free', h1: 'Free Events at Hudson Yards, New York' },
  'new-york/central-park': { title: 'Free Central Park Events Today', h1: 'Free Events in Central Park, New York' },
  'new-york/rockefeller-center': { title: 'Rockefeller Center Events Today, Free', h1: 'Free Events at Rockefeller Center' },
};

export function hubHeading(city: CityConfig, hub: string, type: 'category' | 'neighbourhood'): { title: string; h1: string } | null {
  const own = HUB_HEADINGS[`${city.slug}/${hub}`];
  if (own) return own;
  const fn = type === 'category' ? CATEGORY_HEADINGS[hub] : undefined;
  if (!fn) return null;
  const text = fn(city.name);
  return { title: text, h1: text };
}

// Page-specific meta descriptions, under 155 characters and without counts
// (SEO brief P3 fix). Other hubs keep the page's template.
const HUB_DESCRIPTIONS: Record<string, string> = {
  'toronto/concert-screening':
    'Free concerts and movie screenings in Toronto: live music, film screenings and shows, free to attend and checked by hand before they are listed.',
  'new-york/concert-screening':
    'Free concerts and movie screenings in New York City: live music, film screenings and shows, free to attend and checked by hand before they are listed.',
};

export function hubDescription(city: string, hub: string): string | null {
  return HUB_DESCRIPTIONS[`${city}/${hub}`] ?? null;
}
