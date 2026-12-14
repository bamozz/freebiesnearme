import { getCity } from '@/lib/cities';
import Logo from '@/app/components/Logo';

type CrosslinkItem = { slug: string; label: string };

export default function SiteFooter({
  city,
  categories,
  neighbourhoods,
}: {
  city: string;
  categories: CrosslinkItem[];
  neighbourhoods: CrosslinkItem[];
}) {
  const cityName = getCity(city)?.name ?? 'Toronto';
  const base = `/${getCity(city)?.slug ?? 'toronto'}`;
  return (
    <footer>
      <div className="sf">
        <div className="sf-brand">
          <Logo href={base} cityName={cityName} />
          <p>Free things for hunters, a built-in audience for brands.</p>
        </div>
        <div className="sf-col" role="navigation" aria-label="Cities">
          <h3>Cities</h3>
          <a href="/">All cities</a>
          <a href="/toronto">Toronto</a>
          <a href="/new-york">New York</a>
          <a href="/feedback?city=other&mode=idea">Suggest a city</a>
        </div>
        <div className="sf-col" role="navigation" aria-label="For brands">
          <h3>For brands</h3>
          <a href="/toronto/advertise">Advertise in Toronto</a>
          <a href="/new-york/advertise">Advertise in New York</a>
        </div>
        <div className="sf-col" role="navigation" aria-label="Help and legal">
          <h3>Help</h3>
          <a href="/feedback">Feedback</a>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href={`${base}/changelog`}>Changelog</a>
        </div>
        <div className="footer-hubs">
          <p>
            <span>Guides:</span> <a href={`${base}/free-things-to-do`}>Free things to do in {cityName}</a>
          </p>
          <p>
            <span>Categories:</span>{' '}
            {categories.map((c, i, arr) => (
              <span key={c.slug}>
                <a href={`/${city}/${c.slug}`}>{c.label}</a>
                {i < arr.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
          <p>
            <span>Neighbourhoods:</span>{' '}
            {neighbourhoods.map((n, i, arr) => (
              <span key={n.slug}>
                <a href={`/${city}/${n.slug}`}>{n.label}</a>
                {i < arr.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
        </div>
        <p className="sf-note">Every listing is checked before it goes live.</p>
      </div>
    </footer>
  );
}
