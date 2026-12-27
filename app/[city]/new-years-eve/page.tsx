import Image from 'next/image';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getCity, type CityConfig } from '@/lib/cities';
import { formatKey, loadCityListings } from '@/lib/city-guide';
import { guideMetadata } from '@/lib/guide-metadata';
import { NYE_COPY, NYE_TEXT_UPDATED, nyeJsonLd, type NyeEvent } from '@/lib/new-years-eve';
import CityGuide from '@/app/components/CityGuide';
import ListingCard from '@/app/components/ListingCard';
import type { FactTone } from '@/app/components/FactCards';
import { stockTheme } from '@/lib/stock-photos';

// /<city>/new-years-eve (SEO brief P16, Dec 26 2026). Always indexed: the
// guide does not depend on live listings. Event data comes from the live list.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

const LIVE_CARDS = 12;
const TONES: FactTone[] = ['blue', 'coral', 'amber', 'teal'];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const copy = NYE_COPY[city];
  if (!getCity(city) || !copy) return {};
  return guideMetadata(city, 'new-years-eve', copy.title, copy.description);
}

// One event as a ticket, like the places in the samples and pop ups guides.
function Event({ tone, event }: { tone: FactTone; event: NyeEvent }) {
  const photo = stockTheme(event.photo);
  return (
    <li className={`samples-place tone-${tone}${photo ? ' nye-has-photo' : ''}`}>
      {photo && (
        // 1600px copy of the same Unsplash photo in public/stock/hd, resized and
        // served as AVIF or WebP by next/image for each screen.
        <div className="nye-photo">
          <Image src={`/stock/hd/${event.photo}.jpg`} alt={photo.alt ?? ''} fill sizes="(max-width: 860px) 100vw, 50vw" quality={85} />
        </div>
      )}
      <div className="samples-about">
        <h3>{event.name}</h3>
        <p>{event.text}</p>
        {photo && (
          <div className="photo-credit">
            Stock photo, not from this event: {photo.author} on{' '}
            <a href={photo.source} target="_blank" rel="noopener">Unsplash</a>.
          </div>
        )}
      </div>
      <dl className="samples-stub">
        <div><dt>Where</dt><dd>{event.where.replace(/\.$/, '')}</dd></div>
        <div><dt>When</dt><dd>{event.when}</dd></div>
      </dl>
    </li>
  );
}

export default async function NewYearsEvePage({ params }: Props) {
  const { city } = await params;
  const copy = NYE_COPY[city];
  if (!getCity(city) || !copy) notFound();
  const cityConfig = getCity(city) as CityConfig;
  const isAndroid = /android/i.test((await headers()).get('user-agent') || '');
  // The event cards' photos are kept out of the live list: no photo twice.
  const used = [...copy.eve, ...copy.day].map((e) => e.photo);
  const live = (await loadCityListings(city, used)).slice(0, LIVE_CARDS);
  return (
    <>
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: nyeJsonLd(city, copy) }} />
      <CityGuide
        city={city}
        path="new-years-eve"
        h1={copy.h1}
        intro={[`Last updated ${formatKey(NYE_TEXT_UPDATED, { month: 'long', day: 'numeric', year: 'numeric' })}. ${copy.intro}`]}
        sections={[]}
        emptyText=""
        childListings={live}
      >
        <section className={`guide-section guide-facts samples-short${copy.short.length === 4 ? ' popups-short' : ''}`}>
          <h2 className="guide-heading">The Short Version (TL;DR)</h2>
          <ul>
            {copy.short.map((s) => (
              <li key={s.label}><strong>{s.label}</strong> {s.text}</li>
            ))}
          </ul>
        </section>
        <section className="guide-section guide-facts">
          <h2 className="guide-heading">New Year&apos;s Eve, 31 December</h2>
          <ul className="samples-places nye-events">
            {copy.eve.map((e, i) => <Event key={e.name} tone={TONES[i % TONES.length]} event={e} />)}
          </ul>
        </section>
        <section className="guide-section guide-facts">
          <h2 className="guide-heading">New Year&apos;s Day, 1 January</h2>
          <ul className="samples-places nye-events">
            {copy.day.map((e, i) => <Event key={e.name} tone={TONES[(i + 2) % TONES.length]} event={e} />)}
          </ul>
        </section>
        <div className="fact-panels samples-tips nye-plan">
          <section className="guide-section guide-facts fact-panel tone-amber">
            <h2 className="guide-heading">Plan Your Night</h2>
            <ul>
              {copy.plan.map((p) => (
                <li key={p.label}><strong>{p.label}</strong> {p.text}</li>
              ))}
            </ul>
          </section>
        </div>
        <section className="guide-section popups-live">
          <h2 className="guide-heading">{copy.liveHeading}</h2>
          {live.length > 0 && (
            <ul className="hub-list">
              {live.map((listing) => (
                <ListingCard key={listing.id} listing={listing} cityConfig={cityConfig} isAndroid={isAndroid} />
              ))}
            </ul>
          )}
          <div className="guide-links popups-more">
            {copy.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
            <a href={`/${city}/calendar`}>Calendar</a>
          </div>
        </section>
        <section className="guide-section guide-facts samples-row">
          <h2 className="guide-heading">Questions</h2>
          <div className="samples-faq">
            {copy.faq.map((f) => (
              <div key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </CityGuide>
    </>
  );
}
