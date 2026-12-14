// The ticket and map pin logo, with the city name under the site name. The
// static pages in public/ carry the same SVG inline.
export default function Logo({ href, cityName }: { href: string; cityName: string }) {
  return (
    <a className="logo" href={href}>
      <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><path fill="var(--city-primary)" d="M9 2h14a7 7 0 0 1 7 7v3.2a3.8 3.8 0 0 0 0 7.6V23a7 7 0 0 1-7 7H9a7 7 0 0 1-7-7v-3.2a3.8 3.8 0 0 0 0-7.6V9a7 7 0 0 1 7-7z"/><path fill="#fff" fillRule="evenodd" d="M16 7.2a6.4 6.4 0 0 0-6.4 6.4c0 4.7 6.4 11.2 6.4 11.2s6.4-6.5 6.4-11.2A6.4 6.4 0 0 0 16 7.2zm0 4a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8z"/></svg>
      <span className="logo-text">Freebies Near Me <span className="logo-city">{cityName}</span></span>
    </a>
  );
}
