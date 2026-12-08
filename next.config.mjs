/** @type {import('next').NextConfig} */
const pages = ['owner-operators', 'trucks', 'jobs', 'about', 'contact', 'apply'];

// /public files have no content hash in their names, so they get a long-but-not-forever cache
// that is revalidated in the background.
const STATIC_CACHE = 'public, max-age=2592000, stale-while-revalidate=604800';

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Ship the CSS inside the HTML: one less render-blocking request before the first paint.
    inlineCss: true,
  },
  turbopack: {
    resolveAlias: {
      // Next's legacy polyfills (see lib/no-polyfills.js): browser bundle only.
      '../build/polyfills/polyfill-module': { browser: './lib/no-polyfills.js' },
      'next/dist/build/polyfills/polyfill-module': { browser: './lib/no-polyfills.js' },
    },
  },
  async headers() {
    return ['/assets/:path*', '/images/:path*', '/maplibre/:path*'].map((source) => ({
      source,
      headers: [{ key: 'Cache-Control', value: STATIC_CACHE }],
    }));
  },
  images: {
    // Truck photos are 300–500 KB originals; the optimizer serves phone-sized AVIF/WebP instead.
    remotePatterns: [
      { protocol: 'https', hostname: 'img.bipolar-bear.com' },
      { protocol: 'https', hostname: 'img.joshua-llc.com' },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [480, 640, 828, 1080, 1280, 1600, 1920, 2560],
    qualities: [75, 90],
    imageSizes: [96, 160, 256],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async redirects() {
    // Keep the classic *.html URLs working.
    return [
      { source: '/index.html', destination: '/', permanent: true },
      ...pages.map((p) => ({ source: `/${p}.html`, destination: `/${p}`, permanent: true })),
    ];
  },
};

export default nextConfig;
