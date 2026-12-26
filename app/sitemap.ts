import type { MetadataRoute } from 'next';
import { createServerClient, LISTING_PUBLIC_COLUMNS } from '@/lib/supabase';
import { CATEGORIES } from '@/lib/categories';
import { CITIES } from '@/lib/cities';
import { ALWAYS_INDEXED } from '@/lib/hub-live';
import { hubIndexable } from '@/lib/hub-index';
import { HUB_COPY } from '@/lib/hub-copy';
import { BOROUGHS } from '@/lib/areas';
import { SKATING_RE, skatingRowsIndexable } from '@/lib/skating';
import { BIRTHDAY_LAST_CHECKED } from '@/lib/birthday-freebies';
import { MUSEUMS_LAST_CHECKED } from '@/lib/free-museums';
import { SAMPLES_TEXT_UPDATED } from '@/lib/free-samples';
import { POP_UPS_TEXT_UPDATED } from '@/lib/pop-ups';
import { NYE_TEXT_UPDATED } from '@/lib/new-years-eve';
import type { Listing } from '@/types/pseo_types';

const BASE_URL = 'https://www.freebiesnearme.app';

// Built on every request, never from Next's route or data cache. The listings
// read below used to sit in the data cache with the route's one hour
// revalidate, and production kept serving the hub list from the last deploy
// (Oct 30) instead of today's data. The sitemap is fetched a few times a day,
// so one small query per request is cheap.
export const dynamic = 'force-dynamic';

// Core static pages use their real live paths (/toronto, /toronto/map,
// /toronto/submit). The front page at / is the city picker and a real page in
// its own right, so it is listed alongside each city's home. None of these
// carry a lastModified: their content changes all the time but nothing records
// when, and the time of generation is not a real change date. Only the hubs
// below get one, from a real timestamp.
function staticRoutes(): MetadataRoute.Sitemap {
  const root = { url: `${BASE_URL}/`, changeFrequency: 'daily' as const, priority: 1.0 };
  const cities = Object.keys(CITIES).flatMap((slug) => [
    { url: `${BASE_URL}/${slug}`, changeFrequency: 'daily' as const, priority: 1.0 },
    { url: `${BASE_URL}/${slug}/free-things-to-do`, changeFrequency: 'daily' as const, priority: 0.9 },
    { url: `${BASE_URL}/${slug}/today`, changeFrequency: 'daily' as const, priority: 0.9 },
    { url: `${BASE_URL}/${slug}/this-week`, changeFrequency: 'daily' as const, priority: 0.9 },
    { url: `${BASE_URL}/${slug}/this-weekend`, changeFrequency: 'daily' as const, priority: 0.9 },
    { url: `${BASE_URL}/${slug}/calendar`, changeFrequency: 'daily' as const, priority: 0.8 },
    { url: `${BASE_URL}/${slug}/submit`, changeFrequency: 'monthly' as const, priority: 0.5 },
    { url: `${BASE_URL}/${slug}/advertise`, changeFrequency: 'monthly' as const, priority: 0.6 },
  ]);
  // New York's borough pages (SEO brief P2.2 and P4.2).
  const boroughs = BOROUGHS.filter((b) => b.page).map((b) => ({
    url: `${BASE_URL}/new-york/${b.slug}`,
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));
  // Toronto guides built on outside facts (SEO briefs P6 and P7), where the date
  // is the last fact check, and the samples (P8) and New York pop ups (P11)
  // guides, where it is the last change to the text.
  const factGuides = [
    { path: 'toronto/free-museums', checked: MUSEUMS_LAST_CHECKED },
    { path: 'toronto/birthday-freebies', checked: BIRTHDAY_LAST_CHECKED },
    { path: 'toronto/free-samples', checked: SAMPLES_TEXT_UPDATED },
    { path: 'new-york/pop-ups', checked: POP_UPS_TEXT_UPDATED },
    { path: 'toronto/new-years-eve', checked: NYE_TEXT_UPDATED },
    { path: 'new-york/new-years-eve', checked: NYE_TEXT_UPDATED },
  ].map((g) => ({
    url: `${BASE_URL}/${g.path}`,
    lastModified: new Date(`${g.checked}T12:00:00Z`),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));
  // Sitewide pages have one address for every city.
  const sitewide = [
    { url: `${BASE_URL}/about`, changeFrequency: 'monthly' as const, priority: 0.5 },
    { url: `${BASE_URL}/contact`, changeFrequency: 'yearly' as const, priority: 0.4 },
    { url: `${BASE_URL}/feedback`, changeFrequency: 'yearly' as const, priority: 0.2 },
    { url: `${BASE_URL}/privacy`, changeFrequency: 'yearly' as const, priority: 0.2 },
    { url: `${BASE_URL}/terms`, changeFrequency: 'yearly' as const, priority: 0.2 },
  ];
  return [root, ...cities, ...boroughs, ...factGuides, ...sitewide];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = staticRoutes();

  try {
    const supabase = createServerClient();

    // Every approved row, every city: the active ones are what the hub pages
    // show, and the rest count towards the recurring-place rule.
    const { data, error } = await supabase
      .from('listings')
      .select(LISTING_PUBLIC_COLUMNS)
      .eq('moderation_status', 'approved')
      .returns<Listing[]>();
    if (error) throw error;

    // One bucket per hub (category or neighbourhood), keyed by its URL path.
    const hubs = new Map<string, Listing[]>();
    const addToHub = (city: string, slug: string | null, row: Listing) => {
      if (!slug) return;
      const key = `${city}/${slug}`;
      const rows = hubs.get(key);
      if (rows) rows.push(row);
      else hubs.set(key, [row]);
    };
    for (const row of data ?? []) {
      if (!CITIES[row.city_slug]) continue;
      addToHub(row.city_slug, row.category_slug, row);
      if (row.neighbourhood_slug !== row.category_slug) addToHub(row.city_slug, row.neighbourhood_slug, row);
    }

    // A hub (category, neighbourhood or venue) goes in only when its page is
    // indexable, by the same rule the page uses for its robots tag
    // (hubIndexable in lib/hub-index.ts).
    // The map and changelog pages are noindex and stay out too.
    // lastModified is the time the newest listing was added to that hub
    // (listings.created_at), a real timestamp.
    const newestCreated = (rows: Listing[]) =>
      rows.reduce((max, row) => (row.created_at > max ? row.created_at : max), rows[0].created_at);
    const hubRoutes: MetadataRoute.Sitemap = [];
    // Hubs with their own text, and the always-indexed ones, are listed even
    // when no listing is there yet.
    const paths = new Set([...hubs.keys(), ...Object.keys(HUB_COPY), ...ALWAYS_INDEXED]);
    for (const path of paths) {
      const allRows = hubs.get(path) ?? [];
      const [city, hub] = path.split('/');
      if (!CITIES[city]) continue;
      if (!hubIndexable(city, hub)) continue;
      hubRoutes.push({
        url: `${BASE_URL}/${path}`,
        lastModified: allRows.length ? new Date(newestCreated(allRows)) : undefined,
        changeFrequency: 'daily',
        priority: 0.8,
      });
    }
    // Skating pages (SEO brief P4.2): listed when indexable by the same rule.
    for (const city of Object.keys(CITIES)) {
      const all = (data ?? []).filter((row) => row.city_slug === city && SKATING_RE.test(`${row.what ?? ''} ${row.description ?? ''} ${row.brand}`));
      if (!skatingRowsIndexable(city, all)) continue;
      hubRoutes.push({ url: `${BASE_URL}/${city}/skating`, changeFrequency: 'daily', priority: 0.8 });
    }
    hubRoutes.sort((a, b) => a.url.localeCompare(b.url));
    routes.push(...hubRoutes);
  } catch (err) {
    // Database unreachable, env vars missing, etc. - never let sitemap
    // generation fail the build or the route; fall back to static-only.
    console.error('sitemap: falling back to static routes only', err);
  }

  return routes;
}
