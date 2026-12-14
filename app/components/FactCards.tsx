import { licenceUrl } from '@/lib/image-hosts';
import type { GuidePhoto } from '@/lib/guide-photos';

// Ticket cards for the guide pages built on outside facts (SEO briefs P6 and
// P7), in the look of the listing cards: photo, name, one highlighted fact, then
// a note under the tear line and the photo credit. One column on phones.
export type FactTone = 'teal' | 'amber' | 'blue' | 'coral';
type FactItem = { name: string; url: string; a: React.ReactNode; b: string; photo?: GuidePhoto };

export function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener">{children}</a>;
}

// `stock` marks photos that do not show the brand on the card.
function Credit({ photo, stock }: { photo: GuidePhoto; stock?: boolean }) {
  if (photo.licence === 'Unsplash') {
    return <p className="photo-credit">{stock ? 'Stock photo, not the actual item' : 'Photo'}: {photo.author} on <Ext href={photo.source}>Unsplash</Ext></p>;
  }
  if (photo.licence === 'Public domain') {
    return <p className="photo-credit">Photo: {photo.author}, public domain. <Ext href={photo.source}>Source</Ext>.</p>;
  }
  // The museum frame is 4:3, so a 4:3 photo is not trimmed.
  const whole = Math.abs(photo.width / photo.height - 4 / 3) < 0.01;
  const trimmed = photo.licence === 'CC BY-SA 4.0' ? 'Resized and cropped to fit, shared under the same licence.' : 'Resized and cropped to fit.';
  const note = whole ? 'Resized to fit.' : trimmed;
  return (
    <p className="photo-credit">
      Photo: {photo.author}, <Ext href={licenceUrl(photo.licence) as string}>{photo.licence}</Ext>. <Ext href={photo.source}>Source</Ext>. {note}
    </p>
  );
}

export function FactCards({ tone, labels, items, stock }: { tone: FactTone; labels: [string, string]; items: FactItem[]; stock?: boolean }) {
  return (
    <ul className={`fact-grid tone-${tone}`}>
      {items.map((r) => (
        <li key={r.name} className="card fact-card">
          {r.photo && (
            <div className={`fact-photo${stock ? ' stock' : ''}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.photo.file} alt={r.photo.alt} width={r.photo.width} height={r.photo.height} loading="lazy" decoding="async" style={r.photo.position ? { objectPosition: r.photo.position } : undefined} />
              {stock && <span className="stock-badge" aria-hidden="true">Stock</span>}
            </div>
          )}
          <h3><Ext href={r.url}>{r.name}</Ext></h3>
          <dl>
            <div className="fact-key"><dt>{labels[0]}</dt><dd>{r.a}</dd></div>
            <div className="fact-note"><dt>{labels[1]}</dt><dd>{r.b}</dd></div>
          </dl>
          {r.photo && <Credit photo={r.photo} stock={stock} />}
        </li>
      ))}
    </ul>
  );
}
