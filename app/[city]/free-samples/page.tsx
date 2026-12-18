import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { formatKey } from '@/lib/city-guide';
import { torontoDateKey } from '@/lib/datetime';
import { guideMetadata } from '@/lib/guide-metadata';
import { countSamplePlaces, SAMPLES_TEXT_UPDATED } from '@/lib/free-samples';
import CityGuide from '@/app/components/CityGuide';

// /toronto/free-samples only (SEO brief P8); the same path under any other city
// is a 404. Always indexed: the guide does not depend on live listings.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  if (city !== 'toronto') return {};
  return guideMetadata(
    city,
    'free-samples',
    'Free Samples in Toronto: Where to Find Them',
    'Where brands hand out free samples in Toronto, from Union Station to the Eaton Centre, which days to go, and what we have listed at each place.',
  );
}

const DATE = { month: 'long', day: 'numeric', year: 'numeric' } as const;

export default async function FreeSamplesPage({ params }: Props) {
  const { city } = await params;
  if (city !== 'toronto') notFound();
  const places = (await countSamplePlaces()).filter((p) => p.total > 0);
  const well = places.find((p) => p.slug === 'the-well');
  return (
    <CityGuide
      city={city}
      path="free-samples"
      h1="Free Samples in Toronto: Where to Find Them"
      intro={[
        `Last updated ${formatKey(SAMPLES_TEXT_UPDATED, DATE)}. Details come from our own listings and each venue's website and can change, so confirm with the organizer before you go. Freebies Near Me is not affiliated with the brands or places named here.`,
      ]}
      sections={[]}
      emptyText=""
    >
      <section className="guide-section guide-facts fact-panel tone-teal">
        <h2 className="guide-heading">The Short Version (TL;DR)</h2>
        <ul>
          <li><strong>Best place to start:</strong> Union Station, on a weekday.</li>
          <li><strong>For beauty samples:</strong> CF Toronto Eaton Centre.</li>
          <li><strong>For longer pop ups:</strong> The Well.</li>
          <li><strong>For weekends:</strong> STACKT Market and Sankofa Square.</li>
          <li><strong>Before you go:</strong> check the date. Most sampling lasts only a day or two and stops when the samples run out.</li>
        </ul>
      </section>
      <section className="guide-section guide-facts tone-blue">
        <h2 className="guide-heading">Where Brands Hand Out Free Samples</h2>
        <p>Since August 2026 we have kept a record of every free listing on this site. These are the places where samples and giveaways come up again and again.</p>
        {places.length > 0 && (
          <>
            <ul className="fact-grid tone-blue">
              {places.map((p) => (
                <li key={p.slug} className="card fact-card place-card">
                  <h3><a href={`/toronto/${p.slug}`}>{p.name}</a></h3>
                  <dl>
                    <div className="fact-key"><dt>What turns up most</dt><dd>{p.top}</dd></div>
                    <div className="fact-note">
                      <dt>Free listings since August</dt><dd>{p.total}</dd>
                      <dt>Started on a weekday</dt><dd>{p.weekday} of {p.total}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
            <p>Counted from our listings on {formatKey(torontoDateKey(new Date()), DATE)}.</p>
          </>
        )}
        <div className="place-notes">
          <h3>Union Station</h3>
          <p>65 Front Street West. Brands set up for commuters, so weekdays are your best chance. Recent ones were Curél skincare, Yellow Tail wine and Head &amp; Shoulders. The station says sample hours may vary or be cut short when samples run out. Alcohol samples are for ages 19 and over, so bring ID.</p>
          <h3>CF Toronto Eaton Centre</h3>
          <p>220 Yonge Street. This is the one for beauty. LANEIGE gave out skincare samples and gingerbread cookies here in fall 2026, and Reese&apos;s let people build a giant peanut butter cup to take home in December 2026.</p>
          <h3>The Well</h3>
          <p>486 Front Street West. Pop ups here tend to stay longer.{well && <> Only {well.oneDay} of the {well.total} we listed ran for a single day, so you often have more than one chance to go.</>}</p>
          <h3>Sankofa Square</h3>
          <p>1 Dundas Street East, formerly Yonge-Dundas Square. Giveaways often come with a festival or a brand event. Most of them are one day only.</p>
          <h3>STACKT Market</h3>
          <p>28 Bathurst Street. It has the most free listings of the five, though many are music, screenings and festivals. It is closed on Mondays.</p>
        </div>
      </section>
      <div className="fact-panels">
        <section className="guide-section guide-facts fact-panel tone-amber">
          <h2 className="guide-heading">When to Go</h2>
          <ul>
            <li><strong>Weekdays for Union Station and the Eaton Centre.</strong> Most of what we listed there started between Monday and Friday.</li>
            <li><strong>Early in the day.</strong> Samples run out, and some gifts go to the first 50 or 100 people.</li>
            <li><strong>Opening days.</strong> New shops and cafés often give something away. KaleMart24 gave acai bowls to the first 100 people when it opened in September 2026.</li>
          </ul>
        </section>
        <section className="guide-section guide-facts fact-panel tone-coral">
          <h2 className="guide-heading">What to Check Before You Go</h2>
          <ul>
            <li>Is it today? Most sampling lasts only a day or two.</li>
            <li>Is there a limit, such as one each or the first 100 people?</li>
            <li>Do you need to register, show ID or download an app?</li>
            <li>Is it really free? Read the organizer&apos;s page for any purchase, sign up or limit.</li>
          </ul>
        </section>
      </div>
      <section className="guide-section guide-facts tone-teal">
        <h2 className="guide-heading">How We Find Free Samples</h2>
        <p>We chose the event sources ourselves, and our scan reads them for new listings. Those listings are checked by software and go up without a separate review by a person. Anyone can also send in a sampling table we missed. Listings people send in are screened automatically and approved by a person before they appear. Listings come off the site once they have ended.</p>
      </section>
      <section className="guide-section guide-facts tone-blue">
        <h2 className="guide-heading">Questions About Free Samples</h2>
        <div className="place-notes">
          <h3>Are the samples really free?</h3>
          <p>We list things that are free to get. Some listings come from event sources and are checked by software, not by a person, so read the organizer&apos;s page for anything to buy, sign up for or download before you go. If a listing is wrong, <a href="/contact">tell us</a>.</p>
          <h3>Does Union Station have free samples every day?</h3>
          <p>No. Days and hours change. Check the <a href="/toronto/union-station">Union Station page</a> on the day.</p>
          <h3>Can I get free samples on weekends?</h3>
          <p>Yes. <a href="/toronto/sankofa-square">Sankofa Square</a> and <a href="/toronto/stackt-market">STACKT Market</a> have more weekend listings than Union Station.</p>
        </div>
      </section>
    </CityGuide>
  );
}
