// Ticket cards for the guide pages built on outside facts (SEO briefs P6 and
// P7), in the look of the listing cards: name, one highlighted fact, then a
// note under the tear line. One column on phones, no images.
export type FactTone = 'teal' | 'amber' | 'blue' | 'coral';

export function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener">{children}</a>;
}

export function FactCards({ tone, labels, items }: { tone: FactTone; labels: [string, string]; items: { name: string; url: string; a: React.ReactNode; b: string }[] }) {
  return (
    <ul className={`fact-grid tone-${tone}`}>
      {items.map((r) => (
        <li key={r.name} className="card fact-card">
          <h3><Ext href={r.url}>{r.name}</Ext></h3>
          <dl>
            <div className="fact-key"><dt>{labels[0]}</dt><dd>{r.a}</dd></div>
            <div className="fact-note"><dt>{labels[1]}</dt><dd>{r.b}</dd></div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
