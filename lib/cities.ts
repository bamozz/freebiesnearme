import { NEIGHBOURHOODS as TORONTO_NEIGHBOURHOODS } from '@/lib/neighbourhoods';

// One entry per city the site runs in. The city slug is the first URL
// segment (/toronto, /new-york) and the value stored in listings.city_slug.
//
// Adding a city also means: a public/<slug>/ set of static pages, vercel.json
// rewrites for them, and an entry in ALLOWED_CITY_SLUGS in
// api/submit-listing.js. Timezone handling in lib/datetime.ts is Eastern time, which
// both current cities share - a city in another timezone needs that made
// per-city first.
export type Neighbourhood = { label: string; slug: string };

export type CityConfig = {
  slug: string;
  name: string;
  // Province/state abbreviation used in postal-style addresses ("Toronto, ON").
  region: string;
  // ISO country code and currency, used by the Event JSON-LD on the hub pages.
  country: string;
  currency: string;
  neighbourhoods: Neighbourhood[];
  // Curated subset linked from every page footer, kept short on purpose.
  popularSlugs: string[];
  // City accent colour (CSS variables --city-primary / -dark / -text). The
  // static pages in public/<slug>/ set the same three values in their own
  // :root block; Next-rendered pages get them from app/[city]/layout.tsx.
  primary: string;
  primaryDark: string;
  // Darker shade for small text on white, where the main colour is too light.
  primaryText: string;
  // Event card background and the 'coming up' label on it, when the city does
  // not use the neutral defaults in globals.css.
  eventCard?: string;
  eventBadge?: string;
  eventLink?: string;
};

// Curated New York place list. New York means New York City as defined by
// its five boroughs: Manhattan, Brooklyn, Queens, the Bronx and Staten Island.
// Nothing outside the five boroughs (New Jersey, Long Island, Westchester) is
// covered. Same role as lib/neighbourhoods.ts for Toronto: lets a
// neighbourhood hub resolve (with an empty state) before any listing exists
// there, while still 404ing an arbitrary or mistyped slug. Slugs follow the
// rule the listings trigger uses (lowercase, non-alphanumerics collapsed to
// "-").
const NEW_YORK_NEIGHBOURHOODS: Neighbourhood[] = [
  { label: 'Arthur Avenue', slug: 'arthur-avenue' },
  { label: 'Astoria', slug: 'astoria' },
  { label: 'Battery Park City', slug: 'battery-park-city' },
  { label: 'Bed-Stuy', slug: 'bed-stuy' },
  { label: 'Brooklyn Bridge Park', slug: 'brooklyn-bridge-park' },
  { label: 'Brooklyn Heights', slug: 'brooklyn-heights' },
  { label: 'Bryant Park', slug: 'bryant-park' },
  { label: 'Bushwick', slug: 'bushwick' },
  { label: 'Central Park', slug: 'central-park' },
  { label: 'Chelsea', slug: 'chelsea' },
  { label: 'Chelsea Market', slug: 'chelsea-market' },
  { label: 'Chinatown', slug: 'chinatown' },
  { label: 'Civic Center', slug: 'civic-center' },
  { label: 'Columbus Circle', slug: 'columbus-circle' },
  { label: 'Coney Island', slug: 'coney-island' },
  { label: 'Cunningham Park', slug: 'cunningham-park' },
  { label: 'Cypress Hills', slug: 'cypress-hills' },
  { label: 'Downtown Brooklyn', slug: 'downtown-brooklyn' },
  { label: 'DUMBO', slug: 'dumbo' },
  { label: 'East Village', slug: 'east-village' },
  { label: 'Financial District', slug: 'financial-district' },
  { label: 'Flatiron', slug: 'flatiron' },
  { label: 'Flushing', slug: 'flushing' },
  { label: 'Fordham', slug: 'fordham' },
  { label: 'Forest Park', slug: 'forest-park' },
  { label: 'Gramercy', slug: 'gramercy' },
  { label: 'Grand Central', slug: 'grand-central' },
  { label: 'Greenpoint', slug: 'greenpoint' },
  { label: 'Greenwich Village', slug: 'greenwich-village' },
  { label: 'Harlem', slug: 'harlem' },
  { label: 'Hell\u2019s Kitchen', slug: 'hell-s-kitchen' },
  { label: 'Herald Square', slug: 'herald-square' },
  { label: 'Hudson Square', slug: 'hudson-square' },
  { label: 'Hudson Yards', slug: 'hudson-yards' },
  { label: 'Jackson Heights', slug: 'jackson-heights' },
  { label: 'Koreatown', slug: 'koreatown' },
  { label: 'Little Italy', slug: 'little-italy' },
  { label: 'Long Island City', slug: 'long-island-city' },
  { label: 'Lower East Side', slug: 'lower-east-side' },
  { label: 'Meatpacking District', slug: 'meatpacking-district' },
  { label: 'Midtown', slug: 'midtown' },
  { label: 'Mott Haven', slug: 'mott-haven' },
  { label: 'Murray Hill', slug: 'murray-hill' },
  { label: 'NoHo', slug: 'noho' },
  { label: 'Nolita', slug: 'nolita' },
  { label: 'Park Slope', slug: 'park-slope' },
  { label: 'Pelham Bay Park', slug: 'pelham-bay-park' },
  { label: 'Prospect Park', slug: 'prospect-park' },
  { label: 'Red Hook', slug: 'red-hook' },
  { label: 'Ridgewood', slug: 'ridgewood' },
  { label: 'Riverdale', slug: 'riverdale' },
  { label: 'Rockaway Beach', slug: 'rockaway-beach' },
  { label: 'Rockefeller Center', slug: 'rockefeller-center' },
  { label: 'Snug Harbor', slug: 'snug-harbor' },
  { label: 'SoHo', slug: 'soho' },
  { label: 'Soundview', slug: 'soundview' },
  { label: 'South Street Seaport', slug: 'south-street-seaport' },
  { label: 'St. George', slug: 'st-george' },
  { label: 'The High Line', slug: 'the-high-line' },
  { label: 'Times Square', slug: 'times-square' },
  { label: 'Tottenville', slug: 'tottenville' },
  { label: 'Tribeca', slug: 'tribeca' },
  { label: 'Union Square', slug: 'union-square' },
  { label: 'Upper East Side', slug: 'upper-east-side' },
  { label: 'Upper West Side', slug: 'upper-west-side' },
  { label: 'Van Cortlandt Park', slug: 'van-cortlandt-park' },
  { label: 'Washington Heights', slug: 'washington-heights' },
  { label: 'Washington Square Park', slug: 'washington-square-park' },
  { label: 'West Farms', slug: 'west-farms' },
  { label: 'West Village', slug: 'west-village' },
  { label: 'Williamsburg', slug: 'williamsburg' },
];

export const CITIES: Record<string, CityConfig> = {
  toronto: {
    slug: 'toronto',
    name: 'Toronto',
    region: 'ON',
    country: 'CA',
    currency: 'CAD',
    primary: '#274490',
    primaryDark: '#1C3270',
    primaryText: '#274490',
    neighbourhoods: TORONTO_NEIGHBOURHOODS,
    popularSlugs: [
      'the-well',
      'yorkville',
      'liberty-village',
      'distillery-district',
      'kensington-market',
      'harbourfront',
      'king-west',
      'the-junction',
    ],
  },
  'new-york': {
    slug: 'new-york',
    name: 'New York',
    region: 'NY',
    country: 'US',
    currency: 'USD',
    // NYC flag orange.
    primary: '#FF6600',
    primaryDark: '#CC5200',
    primaryText: '#C24E00',
    eventCard: '#FFF1E4',
    eventBadge: '#FBDDC6',
    eventLink: '#AD4500',
    neighbourhoods: NEW_YORK_NEIGHBOURHOODS,
    popularSlugs: [
      'times-square',
      'soho',
      'chelsea-market',
      'hudson-yards',
      'east-village',
      'williamsburg',
      'dumbo',
      'bryant-park',
    ],
  },
};

export const DEFAULT_CITY_SLUG = 'toronto';

export function getCity(slug: string | null | undefined): CityConfig | undefined {
  return slug ? CITIES[slug] : undefined;
}

// First path segment decides the city for city-scoped chrome (header, tab
// bar); anything that isn't a known city falls back to the default.
export function cityFromPathname(pathname: string | null | undefined): CityConfig {
  const first = (pathname || '').split('/').filter(Boolean)[0];
  return getCity(first) ?? CITIES[DEFAULT_CITY_SLUG];
}

export function cityForListing(listing: { city_slug?: string | null }): CityConfig {
  return getCity(listing.city_slug) ?? CITIES[DEFAULT_CITY_SLUG];
}

export function neighbourhoodLabels(city: CityConfig): Record<string, string> {
  return Object.fromEntries(city.neighbourhoods.map((n) => [n.slug, n.label]));
}

export function popularNeighbourhoods(city: CityConfig): Neighbourhood[] {
  return city.neighbourhoods.filter((n) => city.popularSlugs.includes(n.slug));
}
