import type { Metadata } from 'next';
import CityGuide from '@/app/components/CityGuide';
import { loadCityListings } from '@/lib/city-guide';
import { guideMetadata } from '@/lib/guide-metadata';
import { BOROUGHS, boroughsByArea, loadAllCityRows, rowBorough, type Borough } from '@/lib/areas';

// /new-york/manhattan and /new-york/brooklyn (SEO brief P2.2, Dec 11 2026):
// live and upcoming listings in the borough, in the raw HTML, then links to
// every area page in it. A listing's borough comes from its address ZIP code,
// or its area's borough when the address has none (lib/areas.ts).

const COPY: Partial<Record<Borough, { title: string; h1: string; intro: string[]; description?: string }>> = {
  manhattan: {
    title: 'Free Things to Do in Manhattan Today',
    h1: 'Free Things to Do in Manhattan',
    intro: [
      'Free things to do in Manhattan, checked before they go live and updated often: brand pop ups with free samples, free food, concerts and screenings, classes, tours and festivals, from the Financial District to Inwood. Everything here is free to attend and needs no paid ticket, though some events ask you to register first.',
    ],
  },
  brooklyn: {
    title: 'Free Things to Do in Brooklyn Today',
    h1: 'Free Things to Do in Brooklyn',
    intro: [
      'Free things to do in Brooklyn, checked before they go live and updated often: workshops, concerts, tours, festivals and brand pop ups, from Williamsburg and Greenpoint to Coney Island. Everything here is free to attend and needs no paid ticket, though some events ask you to register first.',
    ],
  },
  // P4.2: places named are from our own listings (Queens 13, the Bronx 15 in
  // the 90 days to Dec 11 2026, counts in the P4 report).
  queens: {
    title: 'Free Things to Do in Queens Today',
    h1: 'Free Things to Do in Queens',
    description: 'Free events and things to do in Queens, New York: park walks and hikes, workshops, tours and seasonal events, updated every day.',
    intro: [
      'Free things to do in Queens, updated every day: guided walks and hikes in Cunningham Park, Forest Park and Alley Pond Park, workshops and crafts, a castle tour at Fort Totten, tree lightings and seasonal events. Everything here is free to attend and needs no paid ticket, though some events ask you to register first.',
    ],
  },
  bronx: {
    title: 'Free Things to Do in the Bronx Today',
    h1: 'Free Things to Do in the Bronx',
    description: 'Free events and things to do in the Bronx, New York: nature walks, workshops, tree lightings and festivals, updated every day.',
    intro: [
      'Free things to do in the Bronx, updated every day: nature walks and workshops in Van Cortlandt Park, Pelham Bay Park, Crotona Park and Soundview Park, tree lightings, parades and seasonal festivals. Everything here is free to attend and needs no paid ticket, though some events ask you to register first.',
    ],
  },

};

export function boroughMetadata(borough: Borough): Metadata {
  const copy = COPY[borough]!;
  const label = BOROUGHS.find((b) => b.slug === borough)!.label;
  return guideMetadata('new-york', borough, copy.title, copy.description ?? `Free events, samples and things to do in ${label}, New York, checked before they go live and updated often.`);
}

export default async function BoroughPage({ borough }: { borough: Borough }) {
  const copy = COPY[borough]!;
  const label = BOROUGHS.find((b) => b.slug === borough)!.label;
  const [listings, allRows] = await Promise.all([loadCityListings('new-york'), loadAllCityRows('new-york')]);
  const byArea = boroughsByArea(allRows);
  const inBorough = listings.filter((l) => l.stops.some((s) => rowBorough(s, byArea) === borough));
  const upcoming = listings.filter((l) => l.groupStatus === 'soon').slice(0, 6);
  // Every area page in the borough: each area with an approved listing there.
  const areas = new Map<string, string>();
  for (const row of allRows) {
    if (byArea.get(row.neighbourhood_slug) === borough && !areas.has(row.neighbourhood_slug)) areas.set(row.neighbourhood_slug, row.neighbourhood);
  }
  return (
    <CityGuide
      city="new-york"
      path={borough}
      h1={copy.h1}
      intro={copy.intro}
      sections={[{ heading: null, items: inBorough }]}
      emptyText={`Nothing listed in ${label} right now.`}
      fallback={upcoming}
      fallbackHeading="Coming up elsewhere in New York"
      browseHeading={`Browse free things to do in ${label}`}
      areaGroups={[
        {
          heading: `Areas in ${label}`,
          areas: [...areas.entries()].map(([slug, l]) => ({ slug, label: l })).sort((a, b) => a.label.localeCompare(b.label)),
        },
      ]}
    />
  );
}
