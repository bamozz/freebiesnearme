// /toronto/new-years-eve and /new-york/new-years-eve (SEO brief P16, Dec 26
// 2026). One address per city, updated each December. Change this date only
// when the text changes: the page shows it as "Last updated", and the Article
// data and the sitemap use it.
export const NYE_TEXT_UPDATED = '2026-12-26';

// photo: a theme in public/stock/stock-photos.json (Unsplash licence), shown
// with the stock credit line. Never a picture of the venue itself.
export type NyeEvent = { name: string; where: string; when: string; text: string; photo: string };
export type NyeFaq = { q: string; a: string };

export type NyeCopy = {
  title: string;
  description: string;
  h1: string;
  intro: string;
  short: { label: string; text: string }[];
  eve: NyeEvent[];
  day: NyeEvent[];
  plan: { label: string; text: string }[];
  links: { href: string; label: string }[];
  liveHeading: string;
  faq: NyeFaq[];
};

// Text from the SEO brief, word for word; each event is split into its place,
// its time and the rest of its paragraph so it can sit on a ticket card.
export const NYE_COPY: Record<string, NyeCopy> = {
  toronto: {
    title: "Free New Year's Eve Events in Toronto: 31 December 2026",
    description:
      "Free ways to ring in 2027 in Toronto: the waterfront countdown and fireworks, a DJ skate night and a New Year's Day skate party, with times and transit.",
    h1: "Free New Year's Eve Events in Toronto: 31 December 2026",
    intro:
      "These are the free New Year events we have listed, as each organizer announced them. Plans can change, so check the organizer's page before you go. Freebies Near Me is not affiliated with the organizers, places or people named here. We are not the City of Toronto or the TTC.",
    short: [
      { label: 'Main event:', text: "the City's waterfront countdown, from 10 pm." },
      { label: 'Fireworks planned:', text: 'over the inner harbour at midnight.' },
      { label: 'Before midnight:', text: 'free rink admission and a DJ at Harbourfront Centre.' },
      { label: "New Year's Day:", text: 'a free skate party at Nathan Phillips Square.' },
      { label: 'Getting there:', text: 'the City says the TTC is free from 7 pm to 8 am.' },
    ],
    eve: [
      {
        name: "Toronto New Year's Eve on the waterfront",
        photo: 'fireworks',
        where: 'Harbour Square Park, 25 Queens Quay West.',
        when: 'From 10 pm',
        text: "The City of Toronto's free countdown to 2027 starts at 10 pm along the waterfront, with a 10 minute fireworks show over the inner harbour at midnight. Harbour Square Park has music and DJs. HTO Park, Sugar Beach and Sherbourne Common also list performers and food vendors. No ticket is listed.",
      },
      {
        name: "New Year's Eve Celebrations at Harbourfront Centre",
        photo: 'night-skating',
        where: 'Jumpstart Community Rink, 235 Queens Quay West.',
        when: '8 pm to 12:10 am',
        text: "DJ JJ Rock plays R&B, hip hop, reggae, dancehall and Afrobeats on the waterfront rink from 8 pm to 12:10 am. Rink admission is free with no ticket needed. Skate rentals cost extra: Harbourfront lists $10 for children and $15 for adults for two hours. Harbourfront says you can skate from 8 pm and then watch the City's midnight fireworks. The City lists Harbourfront Centre as an alternative viewing location.",
      },
    ],
    day: [
      {
        name: "New Year's Day Skate Party at Nathan Phillips Square",
        photo: 'hot-chocolate',
        where: '100 Queen Street West',
        when: '1 pm to 5 pm',
        text: 'The City lists free skate rentals, hot chocolate, a live DJ and pop up winter sports for all ages. No registration.',
      },
    ],
    plan: [
      { label: 'Arrive early', text: 'for a spot near the water. The countdown starts at 10 pm.' },
      { label: 'Take transit.', text: 'The City says the TTC is free from 7 pm on 31 December to 8 am on 1 January.' },
      { label: 'Dress for the cold.', text: 'All three events are outdoors.' },
      {
        label: 'Expect road closures.',
        text: 'The City lists Queens Quay eastbound closed from Bathurst Street to Lower Sherbourne Street from 6 pm to 1 am, plus closures on Bay and York Streets. Take your time going to and from the waterfront. Details: toronto.ca/newyearseve and ttc.ca.',
      },
      { label: 'No fireworks at City Hall.', text: 'The City says there are no fireworks at City Hall or Nathan Phillips Square.' },
    ],
    links: [
      { href: '/toronto/harbourfront', label: 'Harbourfront' },
      { href: '/toronto/nathan-phillips-square', label: 'Nathan Phillips Square' },
      { href: '/toronto/this-weekend', label: 'This weekend' },
    ],
    liveHeading: 'Coming Up in Toronto',
    faq: [
      { q: "Is New Year's Eve in Toronto free?", a: 'Some of it. The City of Toronto lists a free waterfront countdown and midnight fireworks, and no ticket is listed.' },
      { q: "What time are the Toronto New Year's fireworks?", a: 'At midnight, over the inner harbour, for about 10 minutes, as the City announced.' },
      { q: "Is the TTC free on New Year's Eve?", a: 'The City says the TTC is free from 7 pm on 31 December to 8 am on 1 January.' },
      { q: "What is free to do in Toronto on New Year's Day?", a: 'The skate party at Nathan Phillips Square, 1 pm to 5 pm, with free skate rentals and hot chocolate.' },
    ],
  },
  'new-york': {
    title: "Free New Year's Eve Events in NYC: 31 December 2026",
    description:
      "Free ways to ring in 2027 in New York: Prospect Park fireworks, a noon countdown for kids, and New Year's Day sunrise and ranger hikes.",
    h1: "Free New Year's Eve Events in NYC: 31 December 2026",
    intro:
      "These are the free New Year events we have listed, as each organizer announced them. Plans can change, so check the organizer's page before you go. Freebies Near Me is not affiliated with the organizers, places or people named here. We are not NYC Parks.",
    short: [
      { label: 'Fireworks planned:', text: 'Prospect Park, Brooklyn, at midnight. Free with an RSVP.' },
      { label: 'For kids:', text: "a Noon Year's Eve countdown at the Brooklyn Children's Museum." },
      { label: 'Afternoon:', text: 'a ranger winter celebration in Morningside Park.' },
      { label: "New Year's Day:", text: 'a sunrise hike in the Bronx and ranger hikes in Prospect Park and Central Park.' },
    ],
    eve: [
      {
        name: "Prospect Park New Year's Eve Fireworks",
        photo: 'fireworks',
        where: 'Grand Army Plaza, Brooklyn.',
        when: 'From 10 pm',
        text: "Prospect Park Alliance lists its free New Year's Eve celebration, a 46 year tradition, with live entertainment from 10 pm and fireworks over the park at midnight. RSVP on the Alliance's Eventbrite page. Fireworks and shows can change for weather or safety, so check the organizer's page before you go.",
      },
      {
        name: "Noon Year's Eve at the Brooklyn Children's Museum",
        photo: 'confetti',
        where: '145 Brooklyn Avenue, Crown Heights.',
        when: '10 am to 3 pm',
        text: "Free entry from 10 am to 3 pm. A DJ dance party starts at 11 am, with a countdown at 11:55 am and a sparkling cider toast, plus party hats, instrument making and a photo booth. RSVP on the museum's event page.",
      },
      {
        name: 'Ranger Winter Celebration in Morningside Park',
        photo: 'bonfire',
        where: 'Meet at West 114th Street and Morningside Drive',
        when: '1 pm to 2 pm',
        text: "NYC Parks Urban Park Rangers list winter games, a campfire and a look at the park's winter wildlife. Free, no registration.",
      },
    ],
    day: [
      {
        name: 'Sunrise hike, Van Cortlandt Park, Bronx',
        photo: 'winter-stars',
        where: 'The Learning Garden, Broadway and Mosholu Avenue',
        when: '6:30 am',
        text: 'Meet at 6:30 am at the Learning Garden, Broadway and Mosholu Avenue, for the 7:19 am sunrise and a guided meditation. Free, RSVP required, space is limited.',
      },
      {
        name: 'Prospect Park Super Hike',
        photo: 'snowy-park-path',
        where: 'Parkside Avenue and South Lake Drive',
        when: 'From 10 am',
        text: 'A two hour ranger led hike from 10 am. Meet at Parkside Avenue and South Lake Drive. Free, no registration.',
      },
      {
        name: 'Central Park Super Hike',
        photo: 'snowy-trail',
        where: 'East 60th Street and Fifth Avenue',
        when: 'From 11 am',
        text: 'A ranger led hike from the south end of the park to the north from 11 am. Meet at East 60th Street and Fifth Avenue. Free, no registration.',
      },
    ],
    plan: [
      { label: 'RSVP early', text: 'for the Prospect Park fireworks, the museum countdown and the sunrise hike.' },
      { label: 'Dress for the cold.', text: 'Most of these events are outdoors.' },
      { label: 'Wear hiking shoes', text: "for the New Year's Day hikes." },
    ],
    links: [
      { href: '/new-york/prospect-park', label: 'Prospect Park' },
      { href: '/new-york/central-park', label: 'Central Park' },
      { href: '/new-york/pop-ups', label: 'Free Pop Ups in NYC' },
    ],
    liveHeading: 'Coming Up in NYC',
    faq: [
      {
        q: "Where can I see free New Year's Eve fireworks in NYC?",
        a: "The free fireworks we have listed are in Prospect Park, Brooklyn, at midnight, with live entertainment from 10 pm. Check the organizer's page on the day, since plans can change.",
      },
      { q: "Are there free New Year's Eve events for kids in NYC?", a: "Yes. The Brooklyn Children's Museum lists a Noon Year's Eve countdown with free entry from 10 am to 3 pm." },
      { q: "What is free to do in NYC on New Year's Day?", a: 'Ranger led hikes in Prospect Park and Central Park, and a sunrise hike in Van Cortlandt Park.' },
    ],
  },
};

// FAQ and Article data for the page. The questions are the ones the page
// shows, word for word.
export function nyeJsonLd(city: string, copy: NyeCopy): string {
  const url = `https://www.freebiesnearme.app/${city}/new-years-eve`;
  const org = { '@type': 'Organization', name: 'Freebies Near Me', url: 'https://www.freebiesnearme.app/' };
  const data = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: copy.h1,
      description: copy.description,
      url,
      mainEntityOfPage: url,
      datePublished: NYE_TEXT_UPDATED,
      dateModified: NYE_TEXT_UPDATED,
      inLanguage: city === 'toronto' ? 'en-CA' : 'en-US',
      author: org,
      publisher: org,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: copy.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
