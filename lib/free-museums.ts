import type { Listing } from '@/types/pseo_types';
import type { MUSEUM_PHOTOS } from '@/lib/guide-photos';

// Facts for /toronto/free-museums (SEO brief P6), read on each place's own
// website on the lastChecked date. A recheck (every 3 months) is an edit to
// this file only: the page's "Last updated" line and the sitemap date read
// MUSEUMS_LAST_CHECKED and never change by themselves.
export const MUSEUMS_LAST_CHECKED = '2026-12-14';

type Place = {
  name: string;
  url: string;
  type: 'Museum' | 'ArtGallery';
  // Finds our own listings held at this place, from the listing's address.
  // Fort York goes by name only: The Bentway next door shares its street number.
  venue: RegExp;
  // Left out when no photo of the place has a licence we accept.
  photo?: keyof typeof MUSEUM_PHOTOS;
};
export type FreePlace = Place & { hours: string; note: string };
export type FreeDayPlace = Place & {
  freeWhen: string;
  booking: string;
  // A word of freeWhen that links to a second official page.
  freeWhenLink?: { text: string; url: string };
};

export const CITY_MUSEUMS_URL = 'https://www.toronto.ca/explore-enjoy/history-art-culture/museums/';
export const ZION_URL = `${CITY_MUSEUMS_URL}zion-schoolhouse/`;
export const LIBRARY_PASS_URL = 'https://tpl.ca/using-the-library/services/map/';

const CITY_HOURS = 'Wed to Sun, 11 a.m. to 4 p.m.';

// The first nine are run by the City of Toronto; the page says so.
export const ALWAYS_FREE: FreePlace[] = [
  { name: 'Fort York National Historic Site', photo: 'fort-york', url: `${CITY_MUSEUMS_URL}fort-york-national-historic-site/`, type: 'Museum', venue: /fort york (national historic site|museum|visitor cent)/i, hours: CITY_HOURS, note: 'Free 45 minute tours on the hour, last tour at 3 p.m. 250 Fort York Blvd.' },
  { name: 'Spadina Museum', photo: 'spadina-museum', url: `${CITY_MUSEUMS_URL}spadina-museum/`, type: 'Museum', venue: /spadina museum|\b285 spadina r/i, hours: 'House: Wed to Sun, 11 a.m. to 4 p.m. Grounds: daily, 11 a.m. to 4 p.m.', note: 'See the house on a free guided tour. Near Dupont station.' },
  { name: 'Colborne Lodge', photo: 'colborne-lodge', url: `${CITY_MUSEUMS_URL}colborne-lodge/`, type: 'Museum', venue: /colborne lodge(?! dr)/i, hours: CITY_HOURS, note: 'See the house on a free guided tour at 11:30 a.m., 1:30 p.m. or 3:30 p.m. In High Park.' },
  { name: 'Mackenzie House', photo: 'mackenzie-house', url: `${CITY_MUSEUMS_URL}mackenzie-house/`, type: 'Museum', venue: /mackenzie house|\b82 bond st/i, hours: CITY_HOURS, note: 'The historic part of the house is being restored. The printshop has drop in workshops.' },
  { name: 'Market Gallery', photo: 'market-gallery', url: `${CITY_MUSEUMS_URL}market-gallery/`, type: 'ArtGallery', venue: /\bmarket gallery/i, hours: 'Wed to Sun, 11 a.m. to 4 p.m. Closed on statutory holidays.', note: 'Inside St. Lawrence Market.' },
  { name: 'Gibson House Museum', photo: 'gibson-house', url: `${CITY_MUSEUMS_URL}gibson-house-museum/`, type: 'Museum', venue: /gibson house/i, hours: CITY_HOURS, note: 'An 1850s farmhouse near North York Centre station.' },
  { name: "Montgomery's Inn", url: `${CITY_MUSEUMS_URL}montgomerys-inn/`, type: 'Museum', venue: /montgomery['’]?s inn/i, hours: CITY_HOURS, note: 'An 1830s inn at Dundas Street West and Islington Avenue.' },
  { name: 'Scarborough Museum', photo: 'scarborough-museum', url: `${CITY_MUSEUMS_URL}scarborough-museum/`, type: 'Museum', venue: /scarborough museum/i, hours: CITY_HOURS, note: 'Four heritage buildings in Thomson Memorial Park.' },
  { name: 'Todmorden Mills', photo: 'todmorden-mills', url: `${CITY_MUSEUMS_URL}todmorden-mills/`, type: 'Museum', venue: /todmorden mills/i, hours: CITY_HOURS, note: 'Free tours at 11:30 a.m., 1 p.m. and 2:30 p.m. In the Don Valley.' },
  { name: 'The Power Plant Contemporary Art Gallery', photo: 'power-plant', url: 'https://www.thepowerplant.org/visit', type: 'ArtGallery', venue: /power plant|\b231 queens quay/i, hours: 'Wed to Sat, 11 a.m. to 7:30 p.m. Sun, 11 a.m. to 6 p.m.', note: 'Contemporary art on the waterfront. 231 Queens Quay W.' },
  { name: 'Art Museum at the University of Toronto', photo: 'university-college', url: 'https://artmuseum.utoronto.ca/visiting/', type: 'Museum', venue: /art museum at the university|university of toronto art (museum|centre)|justina m\.? barnicke/i, hours: 'Tue, Thu, Fri and Sat, noon to 5 p.m. Wed, noon to 8 p.m. Closed on statutory holidays.', note: 'No tickets needed. Two galleries, in Hart House and University College.' },
];

export const FREE_DAYS: FreeDayPlace[] = [
  { name: 'Royal Ontario Museum (ROM)', photo: 'rom', url: 'https://www.rom.on.ca/whats-on/special-programs/third-tuesday-nights-free', type: 'Museum', venue: /royal ontario museum|\b100 queen'?s park\b/i, freeWhen: 'Third Tuesday of every month, 4 p.m. to 8:30 p.m.', booking: 'Advance ticket required, no walk ins. Tickets come out two weeks before. Special exhibitions cost extra.' },
  { name: 'Art Gallery of Ontario (AGO)', photo: 'ago', url: 'https://ago.ca/visit/visit-free', type: 'ArtGallery', venue: /art gallery of ontario|\b317 dundas/i, freeWhen: 'First Wednesday of the month, 6 p.m. to 9 p.m.', booking: 'Book online. Tickets come out at 10 a.m. on the Monday before. The date can move around holidays.' },
  { name: 'Aga Khan Museum', photo: 'aga-khan-museum', url: 'https://agakhanmuseum.org/plan-your-visit/', type: 'Museum', venue: /aga khan museum|\b77 wynford/i, freeWhen: 'Wednesdays, 4 p.m. to 8 p.m.', booking: "See the museum's site." },
  { name: 'Gardiner Museum', photo: 'gardiner-museum', url: 'https://www.gardinermuseum.on.ca/visit/hours-admission/', type: 'Museum', venue: /gardiner museum|\b111 queen'?s park\b/i, freeWhen: 'Wednesdays after 4 p.m., open until 9 p.m.', booking: 'No registration needed.' },
  { name: 'Museum of Contemporary Art (MOCA)', photo: 'moca', url: 'https://moca.ca/free-friday-nights/', type: 'Museum', venue: /museum of contemporary art|\bMOCA\b|\b158 sterling/i, freeWhen: "Friday, 5 p.m. to 8 p.m., and Sunday, 11 a.m. to 5 p.m., of the month's first full weekend. The ground floor is always free.", freeWhenLink: { text: 'Sunday', url: 'https://moca.ca/td-community-sunday/' }, booking: 'Book ahead or drop in.' },
  { name: 'Bata Shoe Museum', photo: 'bata-shoe-museum', url: 'https://batashoemuseum.ca/visit-us/', type: 'Museum', venue: /bata shoe museum|\b327 bloor/i, freeWhen: 'Sundays, noon to 5 p.m.', booking: 'Tickets are recommended, not required.' },
];

export const FREE_ANY_DAY = [
  'AGO: Ontarians under 25.',
  'Gardiner Museum: visitors 18 and under, and students with valid ID. Children under 12 need an adult with them.',
  'MOCA: visitors 18 and under. Children under 15 need an adult with them.',
];

const PLACES: Place[] = [...ALWAYS_FREE, ...FREE_DAYS];

export function isAtMuseum(row: Pick<Listing, 'address'>): boolean {
  return PLACES.some((p) => p.venue.test(row.address ?? ''));
}

export function museumItemListJsonLd(): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Free Museums in Toronto',
    numberOfItems: PLACES.length,
    itemListElement: PLACES.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': p.type, name: p.name, url: p.url },
    })),
  }).replace(/</g, '\\u003c');
}
