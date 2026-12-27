/** @type {import('next').NextConfig} */
const nextConfig = {
  // Clean-URL rewrites/redirects for the legacy static pages
  // (/toronto/map -> /toronto/map.html, etc.) already live in vercel.json
  // and run at the platform level regardless of framework - intentionally
  // not duplicated here to avoid two competing sources of truth.
  // next/image (New Year's Eve photos, P16): AVIF first, then WebP, and q 85
  // for sharp photos; 75 stays the default for everything else.
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 85],
  },
};

export default nextConfig;
