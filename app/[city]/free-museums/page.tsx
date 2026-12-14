import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { formatKey, loadCityListings } from '@/lib/city-guide';
import { guideMetadata } from '@/lib/guide-metadata';
import {
  ALWAYS_FREE,
  CITY_MUSEUMS_URL,
  FREE_ANY_DAY,
  FREE_DAYS,
  isAtMuseum,
  LIBRARY_PASS_URL,
  museumItemListJsonLd,
  MUSEUMS_LAST_CHECKED,
  ZION_URL,
} from '@/lib/free-museums';
import CityGuide from '@/app/components/CityGuide';

// /toronto/free-museums only (SEO brief P6); the same path under any other
// city is a 404. Always indexed: the guide does not depend on live listings.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  if (city !== 'toronto') return {};
  return guideMetadata(
    city,
    'free-museums',
    'Free Museums in Toronto and Free Days',
    'Free museums in Toronto: places that are always free, plus free days and nights at the ROM, AGO, Aga Khan, Gardiner, MOCA and Bata Shoe Museum.',
  );
}

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener">{children}</a>;
}

function linkWord(text: string, link: { text: string; url: string }) {
  const [before, ...rest] = text.split(link.text);
  return <>{before}<Ext href={link.url}>{link.text}</Ext>{rest.join(link.text)}</>;
}

// A table on wide screens, stacked rows on phones (globals.css). The roles
// keep it a table for screen readers when the CSS changes its display.
function PlaceTable({ label, columns, rows }: { label: string; columns: [string, string, string]; rows: { name: string; url: string; a: React.ReactNode; b: string }[] }) {
  return (
    <table className="place-table" role="table" aria-label={label}>
      <thead role="rowgroup">
        <tr role="row">
          {columns.map((c) => <th key={c} role="columnheader" scope="col">{c}</th>)}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((r) => (
          <tr key={r.name} role="row">
            <th role="rowheader" scope="row"><Ext href={r.url}>{r.name}</Ext></th>
            <td role="cell" data-label={columns[1]}>{r.a}</td>
            <td role="cell" data-label={columns[2]}>{r.b}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default async function FreeMuseumsPage({ params }: Props) {
  const { city } = await params;
  if (city !== 'toronto') notFound();
  const listings = (await loadCityListings(city)).filter((l) => l.stops.some(isAtMuseum));
  const updated = formatKey(MUSEUMS_LAST_CHECKED, { month: 'long', day: 'numeric', year: 'numeric' });
  return (
    <CityGuide
      city={city}
      path="free-museums"
      h1="Free Museums in Toronto"
      intro={[
        'Toronto has museums you can visit free any day they are open, and others that open their doors free on set days or nights. This guide lists both, with when to go and whether you need to book.',
        `Last updated ${updated}. Details come from the museums' and Toronto Public Library's own websites and can change, especially around holidays, so confirm on the official page before you go. Freebies Near Me is not affiliated with these museums or the library.`,
      ]}
      extraGuides={[{ href: '/toronto/fort-york', label: 'Free events at Fort York', key: 'fort-york' }]}
      sections={[{ heading: 'Free museum and gallery events on now', items: listings }]}
      emptyText=""
    >
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: museumItemListJsonLd() }} />
      <section className="guide-section guide-facts">
        <h2 className="guide-heading">Museums that are always free in Toronto</h2>
        <p>General admission is free at these places. Some exhibitions and events may carry a separate charge.</p>
        <PlaceTable
          label="Museums that are always free in Toronto"
          columns={['Name', 'Hours', 'Good to know']}
          rows={ALWAYS_FREE.map((p) => ({ name: p.name, url: p.url, a: p.hours, b: p.note }))}
        />
        <p>
          The first nine are run by the <Ext href={CITY_MUSEUMS_URL}>City of Toronto</Ext>. Groups of 15 or more pay a fee at most of them. A tenth City museum, <Ext href={ZION_URL}>Zion Schoolhouse</Ext>, opens for private bookings and special events.
        </p>
      </section>
      <section className="guide-section guide-facts">
        <h2 className="guide-heading">Are there any free museum nights in Toronto?</h2>
        <p>Yes. These museums charge admission at other times. On the days below, general admission is free for everyone. Special exhibitions may cost extra.</p>
        <PlaceTable
          label="Free museum days and nights in Toronto"
          columns={['Museum', 'Free when', 'Booking']}
          rows={FREE_DAYS.map((p) => ({ name: p.name, url: p.url, a: p.freeWhenLink ? linkWord(p.freeWhen, p.freeWhenLink) : p.freeWhen, b: p.booking }))}
        />
      </section>
      <section className="guide-section guide-facts">
        <h2 className="guide-heading">Who gets in free any day?</h2>
        <ul>
          {FREE_ANY_DAY.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </section>
      <section className="guide-section guide-facts">
        <h2 className="guide-heading">Free museum passes from Toronto Public Library</h2>
        <p>
          With an adult Toronto Public Library card you can book a <Ext href={LIBRARY_PASS_URL}>free tpl:map pass</Ext> for places such as the ROM, AGO, Aga Khan Museum, Bata Shoe Museum, Gardiner Museum, MOCA and Textile Museum of Canada. Passes come out on the first Wednesday of every month at 2 p.m. and run on availability. How many people a pass covers, and what it includes, depends on the place.
        </p>
      </section>
    </CityGuide>
  );
}
