// Fixed text for the city guide pages (SEO brief P1.3 and P1.4, Dec 11 2026).
// Facts only, no figures we cannot back; Canadian English for Toronto and US
// English for New York.

export type GuideCopy = {
  hubTitle: string;
  hubH1: string;
  hubIntro: string[];
  todayTitle: string;
  todayH1: string;
  weekendTitle: string;
  weekendH1: string;
  place: string;
};

export const GUIDE_COPY: Record<string, GuideCopy> = {
  toronto: {
    hubTitle: 'Free Things to Do in Toronto, Updated Daily',
    hubH1: 'Free Things to Do in Toronto',
    hubIntro: [
      'Freebies Near Me lists free things to do in Toronto, checked by hand and updated every day. You will find brand pop ups with free samples, free food and drink, classes and workshops, live music and screenings, guided tours and festivals across old Toronto, York and East York.',
      'Everything here is free to attend and needs no paid ticket, though some events ask you to register first. The listings below are grouped by type and show what is on now and what is coming up, and each one is checked against the organizer’s own page before it goes live. Listings that have ended come off by themselves. For a single day, see what is on today or this weekend, or browse by neighbourhood to find something close to you. Know of a free event we have missed? Send it in and we will check it before it appears.',
    ],
    todayTitle: 'Free Events in Toronto Today',
    todayH1: 'Free Events in Toronto Today',
    weekendTitle: 'Free Things to Do in Toronto This Weekend',
    weekendH1: 'Free Things to Do in Toronto This Weekend',
    place: 'Toronto',
  },
  'new-york': {
    hubTitle: 'Free Things to Do in NYC, Updated Daily',
    hubH1: 'Free Things to Do in New York City',
    hubIntro: [
      'Freebies Near Me lists free things to do in New York City, checked by hand and updated every day. You will find brand pop ups with free samples, free food and drinks, classes and workshops, live music and screenings, guided tours and festivals across the five boroughs.',
      'Everything here is free to attend and needs no paid ticket, though some events ask you to register first. The listings below are grouped by type and show what is on now and what is coming up, and each one is checked against the organizer’s own page before it goes live. Listings that have ended come off by themselves. For a single day, see what is on today or this weekend, or browse by neighborhood to find something close to you. Know of a free event we missed? Send it in and we will check it before it appears.',
    ],
    todayTitle: 'Free Events in NYC Today',
    todayH1: 'Free Events in New York City Today',
    weekendTitle: 'Free Things to Do in NYC This Weekend',
    weekendH1: 'Free Things to Do in New York City This Weekend',
    place: 'New York City',
  },
};
