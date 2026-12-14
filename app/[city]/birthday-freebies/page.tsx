import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { formatKey } from '@/lib/city-guide';
import { guideMetadata } from '@/lib/guide-metadata';
import {
  BIRTHDAY_LAST_CHECKED,
  birthdayItemListJsonLd,
  FREE_SIGN_UP,
  NO_SIGN_UP,
  PAST_PURCHASE,
  WITH_PURCHASE,
  type BirthdayOffer,
} from '@/lib/birthday-freebies';
import { BIRTHDAY_PHOTOS } from '@/lib/guide-photos';
import CityGuide from '@/app/components/CityGuide';
import { FactCards, type FactTone } from '@/app/components/FactCards';

// /toronto/birthday-freebies only (SEO brief P7); the same path under any other
// city is a 404. Always indexed: the guide does not depend on live listings.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  if (city !== 'toronto') return {};
  return guideMetadata(
    city,
    'birthday-freebies',
    'Birthday Freebies in Toronto: Free Stuff',
    'Birthday freebies in Toronto: free breakfast, bagels, smoothies, desserts and beauty gifts, sorted by what needs a sign up or a purchase.',
  );
}

const SECTIONS: { id: string; jump: string; heading: string; lead?: string; how: string; tone: FactTone; offers: BirthdayOffer[] }[] = [
  { id: 'no-sign-up', jump: 'No sign up', heading: 'Birthday freebies with no sign up', lead: 'No account needed. These are sit down restaurants, so plan on ordering a meal, and ask about any conditions.', how: 'How to get it', tone: 'teal', offers: NO_SIGN_UP },
  {
    id: 'free-sign-up',
    jump: 'Free sign up',
    heading: 'Birthday freebies with a free sign up',
    lead: 'Join before your birthday and add your birth date. Some brands need a week or two, and some have a minimum age.',
    how: 'How to get it',
    tone: 'blue', offers: FREE_SIGN_UP,
  },
  {
    id: 'past-purchase',
    jump: 'Past purchase needed',
    heading: 'Birthday freebies for members with a past purchase',
    lead: 'These are free, but you need to have bought something earlier.',
    how: 'What you need',
    tone: 'amber', offers: PAST_PURCHASE,
  },
  { id: 'with-a-purchase', jump: 'With a purchase', heading: 'Birthday perks with a purchase', how: 'What you need to buy', tone: 'coral', offers: WITH_PURCHASE },
];

export default async function BirthdayFreebiesPage({ params }: Props) {
  const { city } = await params;
  if (city !== 'toronto') notFound();
  const updated = formatKey(BIRTHDAY_LAST_CHECKED, { month: 'long', day: 'numeric', year: 'numeric' });
  return (
    <CityGuide
      city={city}
      path="birthday-freebies"
      h1="Birthday Freebies in Toronto"
      intro={[
        'Plenty of Toronto restaurants, cafés and shops give you something free on your birthday. This guide sorts them by what you need to do: just show up, sign up first, or buy something.',
        `Last updated ${updated}. Details come from each brand's own website. Offers have their own terms, can change and may only be at participating locations, so confirm with the brand before you go. Freebies Near Me is not affiliated with these brands.`,
      ]}
      sections={[]}
      emptyText=""
    >
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: birthdayItemListJsonLd() }} />
      <div className="guide-jump" role="navigation" aria-label="On this page">
        {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`}>{s.jump}</a>)}
      </div>
      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className={`guide-section guide-facts tone-${s.tone}`}>
          <h2 className="guide-heading">{s.heading}</h2>
          {s.lead && <p>{s.lead}</p>}
          <FactCards
            tone={s.tone}
            labels={['What you get', s.how]}
            items={s.offers.map((o) => ({ name: o.brand, url: o.url, a: o.gift, b: o.how, photo: BIRTHDAY_PHOTOS[o.photo] }))}
            stock
          />
        </section>
      ))}
      <section className="guide-section guide-facts fact-panel tone-teal">
        <h2 className="guide-heading">How to plan your birthday freebies</h2>
        <ul>
          <li>Two weeks before: join the programs you want and add your birth date.</li>
          <li>One week before: look for coupons in your email and apps.</li>
          <li>On the day: bring photo ID and start with offers that are only good on your birthday, like Denny&apos;s.</li>
        </ul>
      </section>
      <section className="guide-section guide-facts">
        <h2 className="guide-heading">More free things to do in Toronto</h2>
        <ul>
          <li><a href="/toronto/free-things-to-do">Free things to do in Toronto</a></li>
          <li><a href="/toronto/this-weekend">Free events this weekend</a></li>
          <li><a href="/toronto/free-museums">Free museums in Toronto</a></li>
        </ul>
      </section>
    </CityGuide>
  );
}
