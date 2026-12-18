import { torontoDateKey } from '@/lib/datetime';

// Original text for the hubs search engines keep (SEO list, Nov 27 2026). Each
// entry is unique to its page and says only what is true of the place or the
// category: no invented facts or numbers. Toronto uses Canadian spelling, New
// York US spelling. A hub without an entry shows no text block.
export type HubCopy = { heading: string; paragraphs: string[]; second?: { heading: string; text: string } };

// A seasonal example, shown up to and including its last day. Replace it when it
// ends (SEO brief P8.6): search this file for "until:".
type Part = string | { until: string; text: string };
type HubText = { heading: string; paragraphs: (string | Part[])[]; second?: { heading: string; text: string } };

const CHECKED_TO =
  'Every listing here is checked against the organizer’s own page before it goes live, and listings that have ended come off the page by themselves each day, so what you see is what is still on.';
const CHECKED_NY =
  'Every listing here is checked against the organizer’s own page before it goes live, and listings that have ended come off the page by themselves each day, so what you see is what is still on.';

export const HUB_COPY: Record<string, HubText> = {
  'toronto/class-workshop': {
    heading: 'Free classes and workshops in Toronto',
    paragraphs: [
      'This page collects free classes and workshops across Toronto: hands on sessions where you make, learn or practise something, from cookie decorating and craft tables to song writing circles run by community groups. Most are short, drop in friendly and aimed at beginners, and many are planned with families in mind.',
      'Workshops cluster around weekends and school holidays, and the weeks before the winter holidays bring the most seasonal making, like gingerbread and ornament tables. Community spaces, libraries and shopping centres host a good share of them.',
      'Bring patience for a short line and, for craft sessions, something to carry your work home in. Some workshops cap the number of seats, so arriving near the start time gives you the best chance of a spot.',
      CHECKED_TO,
    ],
  },
  'toronto/concert-screening': {
    heading: 'Free concerts and shows in Toronto',
    paragraphs: [
      'Here you will find free live music, performances and screenings around Toronto: jazz and rock sets in market clubhouses, carollers, outdoor fire and light shows, and the occasional film night. No ticket is needed for anything listed here; you just show up.',
      'Evenings and weekends carry most of the shows. In winter, Harbourfront Centre and STACKT Market both programme regular free sets, and holiday season adds carolling and outdoor performances across downtown.',
      'Outdoor shows by the lake run cold after dark, so dress for standing still. Indoor clubhouse sets fill up as the evening goes on, and getting there for the first set is the easiest way to find a spot near the stage.',
      CHECKED_TO,
    ],
  },
  'toronto/festival': {
    heading: 'Free festivals and community celebrations in Toronto',
    paragraphs: [
      'This page lists free festivals, fairs and community celebrations in Toronto: tree lightings, holiday fairs, neighbourhood street parties and multi day events in public squares. Entry is free for everything here, though some events also have paid extras on site.',
      'Late November and December are the busiest stretch, with opening nights at Nathan Phillips Square, holiday fairs at Sankofa Square and neighbourhood events like those in Cabbagetown. Summer brings the other big wave of street festivals.',
      'Opening nights draw the biggest crowds, so a later evening in a festival’s run is usually calmer if you want to look around. Many squares sit right on the subway, which beats looking for parking downtown.',
      CHECKED_TO,
    ],
  },
  'toronto/food-drink': {
    heading: 'Free food and drinks in Toronto',
    paragraphs: [
      'This page gathers free food and drink in Toronto: brand pop ups handing out samples, launch days with a free bowl or coffee, tastings, and seasonal drinks at holiday events. Everything listed is free to try, with no purchase needed unless a listing says otherwise.',
      'Brand pop ups tend to land on weekends and around product launches, and they often run for a set number of hours or until supplies run out. Downtown venues like STACKT Market and The Well host many of them.',
      'Go early on the first day of a pop up, since giveaways with a limited supply can end before the listed closing time. If a listing mentions an age limit for alcohol samples, bring photo ID.',
      CHECKED_TO,
    ],
  },
  'toronto/stackt-market': {
    heading: 'Free things at STACKT Market',
    paragraphs: [
      'STACKT Market is the shipping container market at 28 Bathurst Street, at the corner of Front and Bathurst. It hosts a steady run of free events: live bands in the Clubhouse, brand pop ups with samples, makers markets and seasonal community days with hot chocolate by the fire.',
      'Weekends carry most of the pop ups and markets, while live music often lands on Friday and Saturday evenings. In the holiday season the market adds carolling and themed weekends.',
      'The 511 Bathurst streetcar stops at Front Street, right by the market, and the 504 King streetcar is a short walk north. Much of the market is outdoors, so dress for the weather even when the event itself is in the Clubhouse.',
      CHECKED_TO,
    ],
  },
  'toronto/harbourfront': {
    heading: 'Free things at Harbourfront',
    paragraphs: [
      'Harbourfront runs along Queens Quay on the lake, with Harbourfront Centre at 235 Queens Quay West at its heart. The centre programmes a lot of free events: outdoor performances, winter festivals like HarbourFrost, family activities and talks.',
      'Summer weekends are packed with free outdoor programming, and winter brings fire shows, light displays and seasonal rides. Many events repeat across several days, so a missed evening usually has another date.',
      'The 509 Harbourfront and 510 Spadina streetcars run along Queens Quay from Union Station. It is noticeably colder and windier by the water than a few blocks north, so bring a warmer layer than you think you need.',
      CHECKED_TO,
    ],
  },
  'toronto/the-well': {
    heading: 'Free things at The Well',
    paragraphs: [
      'The Well is the shopping and dining complex at 486 Front Street West, near Spadina Avenue. Its Upper Ground level hosts brand pop ups through the year: tiny pubs with samples, holiday workshops with photos, and launch events with treats and keepsakes.',
      'Pop ups here usually run for a few days or weekends in a row, and the holiday season brings the busiest calendar. Weekday afternoons are often quieter than weekend evenings.',
      'The 510 Spadina streetcar stops close by, and the 504 King streetcar is a short walk north. Several pop ups have limited daily supplies, so going earlier in the day gives you the best chance at samples.',
      CHECKED_TO,
    ],
  },
  'toronto/yonge-and-st-clair': {
    heading: 'Free things at Yonge and St. Clair',
    paragraphs: [
      'Yonge and St. Clair is a midtown crossroads with offices, shops and community spaces around the intersection. Free events here tend to be neighbourhood scale: holiday drinks along a decorated lane, family cookie decorating and seasonal activities run by local groups.',
      'Most of what turns up here is seasonal, with the weeks before the winter holidays the busiest. Daytime weekend events suit families, while evening events are often short, so check the listed hours.',
      'St. Clair station on Line 1 sits right at the intersection, and the 512 St. Clair streetcar runs east and west from it. The area is compact, so it is easy to pair a listing here with a walk along Yonge.',
      CHECKED_TO,
    ],
  },
  'new-york/class-workshop': {
    heading: 'Free classes and workshops in New York',
    paragraphs: [
      'This page collects free classes and workshops across New York City: natural dye sessions, weaving and crochet, wreath making, map and compass skills and other hands on programs. Many are run by NYC Parks Urban Park Rangers at nature centers, and others by local shops and community groups.',
      'Weekends carry most of the sessions, and nature center programs follow the seasons, so winter brings wreaths and fire building while spring and summer lean toward gardens and wildlife.',
      'Nature center workshops often happen partly outdoors, so wear shoes that can handle mud and dress for the weather. Some programs have limited spots, so arriving at the listed start time helps.',
      CHECKED_NY,
    ],
  },
  'new-york/festival': {
    heading: 'Free festivals and celebrations in New York',
    paragraphs: [
      'This page lists free festivals and community celebrations across New York City: tree lightings, holiday fests, cultural celebrations with music and food samples, and neighborhood street events. Entry is free for everything here, though some have paid extras on site.',
      'Late November and December are the busiest stretch, with tree lightings in parks and plazas across all five boroughs. Summer brings the other big wave of street fairs and outdoor celebrations.',
      'Tree lightings draw the biggest crowds in the half hour before the lighting itself, so arriving early helps if you want to be close. Most of these events sit near a subway stop, which is easier than driving.',
      CHECKED_NY,
    ],
  },
  'new-york/tour': {
    heading: 'Free tours and guided walks in New York',
    paragraphs: [
      'This page lists free tours and guided walks in New York City: Urban Park Rangers leading bird walks, tree identification walks, geology hikes, history talks and visits to landmarked sites. A guide leads each one, and no ticket is needed.',
      'Most walks run on weekend mornings and early afternoons. The subject follows the season: winter is good for spotting resident birds and naming trees by their bark and buds, while spring and fall bring migration and foliage walks.',
      'Wear comfortable shoes and dress for being outside the whole time, since most walks stay on trails or park paths. Meet a few minutes early at the listed meeting point, because walks usually leave on time.',
      CHECKED_NY,
    ],
  },
  'new-york/beauty': {
    heading: 'Free beauty events in New York',
    paragraphs: [
      'This page lists free beauty events in New York City: shade matching, scent bars, flash facials, skin consultations and brand pop ups with samples. Everything here is free to try, with no purchase needed unless the listing says so.',
      'Beauty pop ups tend to run over a few days, often Friday through Sunday, and many land around product launches and the holiday shopping season. Nolita and Flatiron host a good share of them.',
      'Weekend afternoons are the busiest, so a weekday or the first hour of a pop up usually means a shorter wait for a consultation. Some brands hand out samples only while supplies last.',
      CHECKED_NY,
    ],
  },
  'new-york/harlem': {
    heading: 'Free things to do in Harlem',
    paragraphs: [
      'Harlem has a strong run of free events, many in its parks. Urban Park Rangers lead history walks and talks in Marcus Garvey Park, including at the restored Mount Morris Fire Watchtower, and tree walks in St. Nicholas Park, alongside community events through the year.',
      'Ranger programs here run mostly on weekends, and the topics change with the seasons. Summer adds outdoor concerts and festivals in the parks.',
      'The 2 and 3 trains stop at 125th Street on Lenox Avenue, a short walk from Marcus Garvey Park, and the A, B, C and D trains stop at 125th Street on St. Nicholas Avenue. Marcus Garvey Park is hilly, so wear shoes with grip for the walk up to the watchtower.',
      CHECKED_NY,
    ],
  },
  'new-york/flatiron': {
    heading: 'Free things to do in Flatiron',
    paragraphs: [
      'Flatiron centers on Madison Square Park and the blocks around Fifth Avenue and Broadway in the 20s. Free events here include holiday fests in the park, brand pop ups with giveaways, and markets with makers and flash treatments.',
      'The park programs events through the year, and the holiday season brings tree lightings and festive markets. Brand pop ups in the area usually run for a weekend or a few days in a row.',
      'The R and W trains stop at 23rd Street on Broadway and the 6 train stops at 23rd Street on Park Avenue South, both close to the park. Park events can get crowded right after work, so earlier in the evening is calmer.',
      CHECKED_NY,
    ],
  },
  'new-york/hudson-yards': {
    heading: 'Free things to do at Hudson Yards',
    paragraphs: [
      'Hudson Yards is the development on the far west side of Manhattan, around 20 Hudson Yards and its Public Square and Gardens. It hosts brand pop ups through the year, with free drinks, take home treats, family activities and photo moments.',
      'Pop ups here usually run over a weekend or a short stretch of days, and the holiday season brings the busiest calendar, with themed installations and seasonal treats.',
      'The 7 train ends at 34th Street Hudson Yards, right next to the plaza. The High Line also starts here, so a listing at Hudson Yards pairs well with a walk south along it.',
      CHECKED_NY,
    ],
  },
  'new-york/van-cortlandt-park': {
    heading: 'Free things to do in Van Cortlandt Park',
    paragraphs: [
      'Van Cortlandt Park is one of the largest parks in the Bronx, with woods, trails and the Van Cortlandt Nature Center near West 246th Street and Broadway. The nature center runs free programs such as wreath making, owl pellet discovery and seasonal nature activities.',
      'Programs run mostly on weekends, and the topics follow the seasons, with crafts and wildlife sessions in winter and more trail based programs in warmer months.',
      'The 1 train ends at Van Cortlandt Park 242nd Street, a short walk from the nature center. Trails can be muddy after rain or snow, so wear boots or shoes you do not mind getting dirty.',
      CHECKED_NY,
    ],
  },
  'toronto/beauty': {
    heading: 'Free beauty events in Toronto',
    paragraphs: [
      'This page lists free beauty events in Toronto: brand pop ups with samples, shade matching, skin consultations, mini makeovers and launch events from beauty and skincare brands. Everything here is free to try, with no purchase needed unless a listing says so.',
      'Beauty pop ups tend to run over a weekend or a few days in a row, often around product launches and the holiday shopping season. Downtown shopping areas and malls host many of them.',
      'Weekend afternoons are the busiest, so a weekday or the first hour of a pop up usually means a shorter wait for a consultation. Samples are often handed out only while supplies last.',
      CHECKED_TO,
    ],
  },
  'toronto/mirvish-village': {
    heading: 'Free things at Mirvish Village',
    paragraphs: [
      'Mirvish Village is the stretch of Markham Street just south of Bloor Street West, by Bathurst Street, on the former site of Honest Ed’s. The area has been rebuilt with new homes, shops and a public market lane.',
      'Free things here are mostly neighbourhood events: shop openings, markets and seasonal community events in and around the market lane.',
      'Bathurst station on Line 2 is right at the corner of Bloor and Bathurst, and the 511 Bathurst streetcar starts there. The area is an easy walk from the Annex and Koreatown on Bloor.',
      CHECKED_TO,
    ],
  },
  'toronto/st-lawrence-market': {
    heading: 'Free things around St. Lawrence Market',
    paragraphs: [
      'St. Lawrence Market sits at Front and Jarvis Streets in Old Town Toronto, one of the city’s best known food markets, surrounded by St. Lawrence Hall, the Esplanade and the St. Lawrence neighbourhood.',
      'Free things here include community workshops and events in the neighbourhood, seasonal celebrations and food and drink tastings. The market area is busiest on Saturdays.',
      'The 504 King streetcar stops at Jarvis Street, a short walk south of King, and King station on Line 1 is a few blocks west. Many events nearby are indoors, which makes the area a good pick in winter.',
      CHECKED_TO,
    ],
  },
  'toronto/regent-park': {
    heading: 'Free things in Regent Park',
    paragraphs: [
      'Regent Park is a neighbourhood just east of downtown Toronto, between Gerrard Street and Shuter Street and around Parliament and River Streets. Its rebuilding added a park, an aquatic centre, an athletic field and the Daniels Spectrum arts centre on Dundas Street East.',
      'Free things here are often community and arts events, such as screenings, performances and workshops, along with neighbourhood festivals in warmer months. The Regent Park Film Festival is free to attend.',
      'The 505 Dundas streetcar runs through the neighbourhood, and the 506 Carlton streetcar runs along its northern edge on Gerrard Street.',
      CHECKED_TO,
    ],
  },
  'new-york/cunningham-park': {
    heading: 'Free things to do in Cunningham Park',
    paragraphs: [
      'Cunningham Park is a large park in eastern Queens, near Fresh Meadows and Hollis Hills, with woodlands, trails, ball fields and open lawns.',
      'Free things here are mostly outdoors, such as walks and programs led by NYC Parks Urban Park Rangers, including geology and nature walks about how the area’s hills were shaped, plus seasonal community events.',
      'No subway line reaches the park; the Q46 bus runs along Union Turnpike on its southern side. Trails can be uneven and muddy, so wear shoes for walking.',
      CHECKED_NY,
    ],
  },
  'new-york/brooklyn-bridge-park': {
    heading: 'Free things to do in Brooklyn Bridge Park',
    paragraphs: [
      'Brooklyn Bridge Park runs along the East River waterfront in Brooklyn, from the piers near Atlantic Avenue up past the Brooklyn and Manhattan Bridges into DUMBO, with lawns, playgrounds and views across to Lower Manhattan.',
      'Free things here follow the seasons: summer brings outdoor movies, fitness classes and other park programs, and brand pop ups and community events turn up on weekends through the year.',
      'The A and C trains stop at High Street, the 2 and 3 at Clark Street and the F at York Street, each a short walk downhill to the park. NYC Ferry also stops at DUMBO.',
      CHECKED_NY,
    ],
  },
  'new-york/bryant-park': {
    heading: 'Free things to do in Bryant Park',
    paragraphs: [
      'Bryant Park sits in Midtown Manhattan between 40th and 42nd Streets and Fifth and Sixth Avenues, right behind the main branch of the New York Public Library.',
      'It is one of the busiest free event spaces in the city: summer brings outdoor movies and classes on the lawn, and winter brings the Winter Village, with tree lighting and holiday events around the rink.',
      'The B, D, F and M trains stop at 42nd Street Bryant Park, and the 7 train stops at Fifth Avenue on the park’s north side.',
      CHECKED_NY,
    ],
  },
  'new-york/chelsea': {
    heading: 'Free things to do in Chelsea',
    paragraphs: [
      'Chelsea is the Manhattan neighborhood on the west side, roughly between 14th and 30th Streets, home to Chelsea Market, the High Line and many art galleries.',
      'Free things here include gallery openings and exhibitions, brand pop ups and sample days around Chelsea Market, and seasonal events along the High Line.',
      'The C and E trains stop at 14th and 23rd Streets on Eighth Avenue, the 1 train stops at 18th and 23rd Streets on Seventh Avenue, and the L stops at Eighth Avenue.',
      CHECKED_NY,
    ],
  },
  'new-york/east-village': {
    heading: 'Free things to do in the East Village',
    paragraphs: [
      'The East Village is the Manhattan neighborhood east of Third Avenue and the Bowery, between Houston and 14th Streets, centered on Tompkins Square Park.',
      'Free things here lean local: events in Tompkins Square Park, community gardens that open to visitors, shop launches and pop ups, and neighborhood festivals in warmer months.',
      'The L train stops at First and Third Avenues on 14th Street, and the 6 train stops at Astor Place. The neighborhood is easy to walk, so listings here pair well with a stroll through the park.',
      CHECKED_NY,
    ],
  },
  'new-york/pelham-bay-park': {
    heading: 'Free things to do in Pelham Bay Park',
    paragraphs: [
      'Pelham Bay Park in the northeast Bronx is the largest park in New York City, with woods, salt marsh, trails and Orchard Beach on Long Island Sound.',
      'Free things here are mostly outdoors: nature walks and programs led by NYC Parks Urban Park Rangers, seasonal events, and summer days at Orchard Beach.',
      'The 6 train ends at Pelham Bay Park station, at the park’s western edge. The park is large, so check where a listing meets before you go, and wear shoes for trails.',
      CHECKED_NY,
    ],
  },
  'new-york/cypress-hills': {
    heading: 'Free things to do in Cypress Hills',
    paragraphs: [
      'Cypress Hills is a residential neighborhood in Brooklyn on the border with Queens, next to Highland Park and the cemeteries that give the area its green edge.',
      'Free things here are usually community scale: park programs in Highland Park, local library events and neighborhood celebrations through the year.',
      'The J train runs along Jamaica Avenue through the neighborhood, with a stop at Cypress Hills. Highland Park sits on a ridge, so expect a short climb from the avenue.',
      CHECKED_NY,
    ],
  },
  'new-york/forest-park': {
    heading: 'Free things to do in Forest Park',
    paragraphs: [
      'Forest Park in Queens is a large park with one of the biggest stretches of woodland in the borough, along with trails, a carousel and a bandshell.',
      'Free things here follow the seasons, from guided nature walks and park programs to summer concerts at the bandshell and community events.',
      'The J train stops at 85th Street Forest Parkway and at Woodhaven Boulevard, along the park’s southern side. Trails can be muddy after rain, so wear shoes that can take it.',
      CHECKED_NY,
    ],
  },
  'new-york/herald-square': {
    heading: 'Free things to do at Herald Square',
    paragraphs: [
      'Herald Square is the busy crossing of Broadway and Sixth Avenue at 34th Street in Midtown Manhattan, home to the Macy’s flagship store and a small public plaza.',
      'Free things here include brand pop ups and product launches near the shopping strip and, in the holiday season, the decorated store windows, which anyone can stop and see.',
      'The B, D, F, M, N, Q, R and W trains all stop at 34th Street Herald Square, and PATH trains stop at 33rd Street. Weekday lunchtimes and holiday weekends are the most crowded.',
      CHECKED_NY,
    ],
  },
  'new-york/koreatown': {
    heading: 'Free things to do in Koreatown',
    paragraphs: [
      'Koreatown in Manhattan centers on West 32nd Street between Fifth Avenue and Broadway, a short block packed with Korean restaurants, cafes, beauty shops and karaoke.',
      'Free things here include beauty and skincare pop ups, food and drink tastings, and launch events from the shops along the strip.',
      'The 34th Street Herald Square station, served by the B, D, F, M, N, Q, R and W trains, is a short walk away. The block is busiest in the evening, so daytime visits are calmer.',
      CHECKED_NY,
    ],
  },
  'new-york/ridgewood': {
    heading: 'Free things to do in Ridgewood',
    paragraphs: [
      'Ridgewood is a neighborhood in Queens on the border with Bushwick in Brooklyn, known for its rows of brick houses, local shops and arts spaces.',
      'Free things here are mostly neighborhood events: shop openings, markets, gallery and studio events, and community celebrations.',
      'The M train stops at Forest Avenue, Fresh Pond Road and Seneca Avenue, and the L and M trains meet at Myrtle Wyckoff Avenues on the neighborhood’s western edge.',
      CHECKED_NY,
    ],
  },
  'new-york/soundview': {
    heading: 'Free things to do in Soundview',
    paragraphs: [
      'Soundview is a neighborhood in the South Bronx between the Bronx River and the East River, with Soundview Park running along the water.',
      'Free things here include park programs and community events in Soundview Park, along with seasonal neighborhood celebrations.',
      'The 6 train stops at Elder Avenue and at Morrison Avenue Soundview, and NYC Ferry has a Soundview landing at Clason Point. The park is open to the wind off the water, so bring a layer.',
      CHECKED_NY,
    ],
  },
  'new-york/times-square': {
    heading: 'Free things to do in Times Square',
    paragraphs: [
      'Times Square is the crossing of Broadway and Seventh Avenue between 42nd and 47th Streets in Midtown Manhattan, with pedestrian plazas under its giant screens.',
      'Brands use the plazas for product launches, giveaways and sampling, and the square hosts free public events through the year, including the New Year’s Eve celebration.',
      'The 1, 2, 3, 7, N, Q, R, W and S trains stop at Times Square 42nd Street, and the A, C and E stop at 42nd Street Port Authority. Giveaways here often draw lines, so arrive early.',
      CHECKED_NY,
    ],
  },
  'new-york/tottenville': {
    heading: 'Free things to do in Tottenville',
    paragraphs: [
      'Tottenville is the southernmost neighborhood in New York City, at the tip of Staten Island, with Conference House Park on the water.',
      'Free things here are mostly outdoors and historic: park programs, walks and events at Conference House Park, and local community events.',
      'The Staten Island Railway ends at Tottenville station and runs to St. George, where the free Staten Island Ferry crosses to Lower Manhattan.',
      CHECKED_NY,
    ],
  },
  'new-york/west-farms': {
    heading: 'Free things to do in West Farms',
    paragraphs: [
      'West Farms is a neighborhood in the Bronx along the Bronx River, next to the Bronx Zoo.',
      'Free things here include events along the Bronx River, park programs and community celebrations in the neighborhood.',
      'The 2 and 5 trains stop at West Farms Square East Tremont Avenue. The Bronx River Greenway runs nearby, which makes a listing here easy to pair with a walk by the river.',
      CHECKED_NY,
    ],
  },
  'new-york/williamsburg': {
    heading: 'Free things to do in Williamsburg',
    paragraphs: [
      'Williamsburg is the Brooklyn neighborhood on the East River across from Manhattan, with Domino Park and McCarren Park, busy shopping streets and a lot of food and drink.',
      'Brand pop ups, product launches, sample days and free park programs turn up here often, especially on weekends.',
      'The L train stops at Bedford Avenue, and the J, M and Z trains stop at Marcy Avenue. NYC Ferry stops at North Williamsburg and South Williamsburg along the waterfront.',
      CHECKED_NY,
    ],
  },
  'new-york/tech': {
    heading: 'Free tech events in New York',
    paragraphs: [
      'This page lists free tech events in New York City: product demos, launch events, hands on gadget pop ups and free workshops run by stores and brands.',
      'Tech pop ups usually run around product launches and often last a few days. Many offer stations where you can try things yourself, and some hand out small giveaways while supplies last.',
      'Bring your phone, since some events ask you to scan a code or download an app to join in. Nothing listed here requires a purchase unless the listing says so.',
      CHECKED_NY,
    ],
  },
  'new-york/wellness': {
    heading: 'Free wellness events in New York',
    paragraphs: [
      'This page lists free wellness events in New York City: fitness classes, yoga, meditation and brand pop ups focused on health and self care.',
      'Outdoor classes are common in parks in warmer months, and NYC Parks runs free fitness classes through its Shape Up NYC program.',
      'Bring water, and a mat if a class does not say mats are provided, and wear clothes you can move in.',
      CHECKED_NY,
    ],
  },
  // The three pages below: SEO brief P8, Dec 18 2026, used as written.
  'toronto/tour': {
    heading: 'What Counts as a Free Tour Here',
    paragraphs: [
      [
        'We list tours that cost nothing to join: self guided walks, artist led tours and guided visits.',
        {
          until: '2026-12-27',
          text: 'This month that includes Gingerbread Lane, a self guided walk past 15 gingerbread displays near Yonge and St. Clair, on until December 27. In December an artist also led a tour of the new Skate Trail installation at The Bentway, by Fort York.',
        },
      ],
    ],
    second: {
      heading: 'Before You Join a Free Walking Tour',
      text: 'Some tours advertised as free ask for a tip at the end. Read the organizer’s page first, check the meeting point, and see if you need to book. We list tours with no fee to join. If one asks for a fee, tell us.',
    },
  },
  'new-york/food-drink': {
    heading: 'Where Free Food Turns Up in New York',
    paragraphs: [
      'Shop openings are the pattern in our listings. Bacio di Latte gave away gelato at its West Village opening, and Scoop N Scootery gave sundaes to the first 50 people in Greenwich Village. Brands also run holiday pop ups: Panera handed out lattes and a take home baguette at Hudson Yards in December 2026.',
    ],
    second: {
      heading: 'How to Get There Before It Runs Out',
      text: 'Look for a number in the listing, such as “first 50” or “first 300”. That tells you to arrive before the start time. If there is no number, go early in the day anyway.',
    },
  },
  'new-york/concert-screening': {
    heading: 'What Kind of Free Concerts We List',
    paragraphs: [
      [
        'Most of our listings so far are small and local: chamber music, film nights, jazz, a choir and a silent disco.',
        {
          until: '2026-12-27',
          text: 'This December, Bargemusic plays free one hour chamber concerts at the Brooklyn Bridge Park Boathouse, with no tickets or reservations. Doors open 20 minutes before the 2pm start. Check Bargemusic’s site for each day’s players.',
        },
      ],
    ],
    second: {
      heading: 'Tips for Free Concerts in New York',
      text: 'Free seats are usually first come, first served. Check if the listing asks for a reservation, and plan to arrive when doors open. Outdoor shows can change with the weather, so read the organizer’s page on the day of the show.',
    },
  },
};

export function hubCopy(city: string, hub: string): HubCopy | null {
  const entry = HUB_COPY[`${city}/${hub}`];
  if (!entry) return null;
  const today = torontoDateKey(new Date());
  const paragraphs = entry.paragraphs.map((p) =>
    typeof p === 'string' ? p : p.flatMap((x) => (typeof x === 'string' ? [x] : today <= x.until ? [x.text] : [])).join(' '),
  );
  return { ...entry, paragraphs };
}
