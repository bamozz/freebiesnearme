// Visible breadcrumb trail plus matching BreadcrumbList JSON-LD (SEO brief
// P4.3). Server rendered above the H1, so it never shifts the layout. The last
// item is the current page and is not a link. A div with role=navigation, not a
// nav element: the site header's nav styles would apply to a nav here.
export type Crumb = { name: string; path: string };

const BASE = 'https://www.freebiesnearme.app';

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${BASE}${c.path}`,
    })),
  }).replace(/</g, '\\u003c');
  return (
    <>
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="crumbs" role="navigation" aria-label="Breadcrumb">
        <ol>
          {items.map((c, i) => (
            <li key={c.path}>
              {i < items.length - 1 ? <a href={c.path}>{c.name}</a> : <span aria-current="page">{c.name}</span>}
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

// Home > City, the start of every trail.
export function cityCrumbs(city: string, cityName: string): Crumb[] {
  return [
    { name: 'Home', path: '/' },
    { name: cityName, path: `/${city}` },
  ];
}
