import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CATEGORY_COLOR, CATEGORY_LABEL } from '@/lib/categories';
import { getCity, type CityConfig } from '@/lib/cities';
import { formatKey } from '@/lib/city-guide';
import { formatTimeRange } from '@/lib/datetime';
import { guideMetadata } from '@/lib/guide-metadata';
import { stripFreeWord } from '@/lib/listing-display';
import { loadPopUps, POP_UPS_TEXT_UPDATED } from '@/lib/pop-ups';
import CityGuide from '@/app/components/CityGuide';
import ListingCard from '@/app/components/ListingCard';
import type { FactTone } from '@/app/components/FactCards';

// /new-york/pop-ups only (SEO brief P11); the same path under any other city is
// a 404. Always indexed: the guide does not depend on live listings.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  if (city !== 'new-york') return {};
  return guideMetadata(
    city,
    'pop-ups',
    'NYC Pop Ups: Free Events and Where to Find Them',
    "Find free pop ups in NYC. See what's on now, which areas to check from SoHo to Bryant Park, and how to get there before samples run out.",
  );
}

// One area as a ticket, like the places in the Toronto samples guide.
function Area({ tone, name, goodFor, days, children }: { tone: FactTone; name: React.ReactNode; goodFor: string; days: string; children: React.ReactNode }) {
  return (
    <li className={`samples-place tone-${tone}`}>
      <div className="samples-about">
        <h3>{name}</h3>
        <p>{children}</p>
      </div>
      <dl className="samples-stub">
        <div><dt>Good for</dt><dd>{goodFor}</dd></div>
        <div><dt>Most often on</dt><dd>{days}</dd></div>
      </dl>
    </li>
  );
}

export default async function PopUpsPage({ params }: Props) {
  const { city } = await params;
  if (city !== 'new-york') notFound();
  const cityConfig = getCity(city) as CityConfig;
  const isAndroid = /android/i.test((await headers()).get('user-agent') || '');
  const { current, ended } = await loadPopUps(city);
  return (
    <CityGuide
      city={city}
      path="pop-ups"
      h1="Free Pop Ups in NYC: Where to Find Them"
      intro={[
        `Last updated ${formatKey(POP_UPS_TEXT_UPDATED, { month: 'long', day: 'numeric', year: 'numeric' })}. Details come from our own listings and can change, so confirm with the organizer before you go. Freebies Near Me is not affiliated with the brands, shows or places named here.`,
      ]}
      sections={[]}
      emptyText=""
      childListings={current}
    >
      <section className="guide-section guide-facts samples-short popups-short">
        <h2 className="guide-heading">The Short Version (TL;DR)</h2>
        <ul>
          <li><strong>Best place to start:</strong> SoHo, for fashion and beauty.</li>
          <li><strong>Weekdays so far:</strong> Bryant Park and Hudson Yards.</li>
          <li><strong>For food:</strong> The West Village and Greenwich Village.</li>
          <li><strong>Before you go:</strong> Check the date and arrive early. Some gifts stop at the first 50 or 100 people.</li>
        </ul>
      </section>
      <section className="guide-section popups-live">
        <h2 className="guide-heading">Pop Ups On in NYC Now</h2>
        <p>Some listings are checked by software only, and details can change. Confirm with the organizer before you go.</p>
        {current.length > 0 ? (
          <ul className="hub-list">
            {current.map((listing) => (
              <ListingCard key={listing.id} listing={listing} cityConfig={cityConfig} isAndroid={isAndroid} />
            ))}
          </ul>
        ) : (
          <>
            <p>No pop ups are listed right now. These are the last ones we listed.</p>
            <ul className="hub-past-list">
              {ended.map((listing) => (
                <li key={listing.id} className="hub-past-item">
                  <span className="status-badge ended">Ended</span>
                  <span className="hub-past-what">{stripFreeWord(listing.what)}</span>
                  <span className="hub-past-meta">
                    <span className="cat-dot" style={{ background: CATEGORY_COLOR[listing.category] }} />{' '}
                    {listing.brand}, {CATEGORY_LABEL[listing.category]}, {formatTimeRange(listing.start_time, listing.end_time)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="guide-links popups-more">
          <a href="/new-york/this-weekend">This weekend</a>
          <a href="/new-york/calendar">Calendar</a>
        </div>
      </section>
      <section className="guide-section guide-facts">
        <h2 className="guide-heading">Where Pop Up Events Happen in NYC</h2>
        <p>We started listing free events in New York in October 2026. These areas are worth checking first. The days come from what we had listed by December 18, 2026, so use them as a starting point.</p>
        <ul className="samples-places">
          <Area tone="coral" name={<a href="/new-york/soho">SoHo</a>} goodFor="Fashion and beauty" days="Weekdays and weekends">
            In December 2026, the Emily in Paris Pop-Up had show sets, photo spots and French treats, and HubStack gave out custom engraved signet rings.
          </Area>
          <Area tone="teal" name={<a href="/new-york/bryant-park">Bryant Park</a>} goodFor="Holiday events and product demos" days="Weekdays">
            The SharkNinja Holiday Pop-Up had product demos and a photo booth in December 2026.
          </Area>
          <Area tone="amber" name={<a href="/new-york/hudson-yards">Hudson Yards</a>} goodFor="Seasonal events and food" days="Weekdays">
            Panera handed out holiday lattes and a take home baguette here in December 2026.
          </Area>
          <Area
            tone="coral"
            name={<><a href="/new-york/west-village">West Village</a> and <a href="/new-york/greenwich-village">Greenwich Village</a></>}
            goodFor="Food shop openings"
            days="Check the date"
          >
            Bacio di Latte gave away gelato at its West Village opening, and Scoop N Scootery gave sundaes to the first 50 people in Greenwich Village.
          </Area>
          <Area tone="teal" name={<a href="/new-york/times-square">Times Square</a>} goodFor="One time brand events" days="Check the date">
            The OPI x M&amp;M&apos;S Mobile Bodega stopped here in November 2026, and Tamagotchi held a 30th birthday party with a trading card giveaway.
          </Area>
        </ul>
      </section>
      <div className="fact-panels samples-tips">
        <section className="guide-section guide-facts fact-panel tone-amber">
          <h2 className="guide-heading">How to Get There Before It Runs Out</h2>
          <ul>
            <li><strong>Look for a number.</strong> Kiehl&apos;s listed a gift for the first 100 guests at its Williamsburg opening in November 2026. If a listing gives a number, arrive before the start time.</li>
            <li><strong>Check the end date.</strong> Some pop ups run for a single day.</li>
          </ul>
        </section>
        <section className="guide-section guide-facts fact-panel tone-coral">
          <h2 className="guide-heading">What to Check Before You Go</h2>
          <ul>
            <li>Is it on today, and until what time?</li>
            <li>Do you need to register, show ID or download an app?</li>
            <li>Is the free part limited to one each?</li>
            <li>Is there anything to buy? Read the organizer&apos;s page first.</li>
          </ul>
        </section>
      </div>
      <section className="guide-section guide-facts samples-row">
        <h2 className="guide-heading">How We Find Free Pop Ups</h2>
        <p>We chose the event sources ourselves, and our scan reads them for new listings. Those listings are checked by software and go up without a separate review by a person. Anyone can also send in a pop up we missed. Listings people send in are screened automatically and approved by a person before they appear. Listings come off the site once they have ended.</p>
      </section>
      <section className="guide-section guide-facts samples-row">
        <h2 className="guide-heading">Questions About NYC Pop Ups</h2>
        <div className="samples-faq">
          <h3>Are pop ups in NYC free?</h3>
          <p>Not always. Some pop up shops only sell things. We list the ones with something free to get. Some listings come from event sources and are checked by software, not by a person, so confirm with the organizer. If a listing is wrong, <a href="/contact">tell us</a>.</p>
          <h3>How long do pop ups last?</h3>
          <p>It varies. Some run for a day and some for longer, so check the date each time.</p>
          <h3>Are there pop ups in NYC this weekend?</h3>
          <p>See <a href="/new-york/this-weekend">this weekend&apos;s free events</a>, which updates as listings come in.</p>
          <h3>How do I hear about new ones?</h3>
          <p>Subscribe to the <a href="/new-york/calendar.ics">New York calendar feed</a> in your calendar app. It updates as new listings are added.</p>
        </div>
      </section>
    </CityGuide>
  );
}
