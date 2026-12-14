'use client';

import { usePathname } from 'next/navigation';
import { cityFromPathname } from '@/lib/cities';
import Logo from '@/app/components/Logo';

// Top nav for Next.js-rendered pages. The city comes from the first URL
// segment so /new-york/... pages link within New York rather than Toronto.
export default function SiteHeader() {
  const pathname = usePathname();
  const city = cityFromPathname(pathname);
  const base = `/${city.slug}`;

  return (
    <nav>
      <div className="nav-inner">
        <Logo href={base} cityName={city.name} />
        <div className="nav-links">
          <a href={base}>Explore</a>
          <a href={`${base}/map`}>Map</a>
          <a href={`${base}/calendar`} className={pathname.startsWith(`${base}/calendar`) ? 'on' : undefined}>Calendar</a>
        </div>
        <div className="nav-right">
          <a className="btn-solid" href={`${base}/submit`}>Submit an event</a>
        </div>
      </div>
    </nav>
  );
}
