import type { Metadata } from 'next';

// Metadata for the city guide pages: self-canonical and always indexable,
// even when nothing is listed (SEO brief P1.3, P1.4 and P1.6).
export function guideMetadata(city: string, path: string, title: string, description: string): Metadata {
  const fullTitle = `${title} | Freebies Near Me`;
  const url = `https://www.freebiesnearme.app/${city}/${path}`;
  const image = `https://www.freebiesnearme.app/${city}/assets/og-image.png`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { type: 'website', siteName: 'Freebies Near Me', title: fullTitle, description, url, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [image] },
  };
}
