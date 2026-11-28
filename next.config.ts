import type { NextConfig } from 'next';

/**
 * 301 redirects from the live WordPress site (spec section 3).
 * Next.js normally answers 308 for `permanent: true`; `statusCode: 301` gives the exact status the spec asks for.
 * `skipTrailingSlashRedirect` stops a second hop on the old WordPress paths, which all end in a slash,
 * so every old URL lands on its new address in a single 301.
 */
const slash = '{/}?';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 720, 1080, 1440, 1920],
    imageSizes: [88, 120, 240, 400, 640],
  },
  async redirects() {
    return [
      // /contactus becomes /contact
      { source: `/contactus${slash}`, destination: '/contact', statusCode: 301 },
      // Numbered blog pages go away; the Bulletin uses Load more
      { source: `/blog/page/:n${slash}`, destination: '/bulletin', statusCode: 301 },
      { source: `/blog${slash}`, destination: '/bulletin', statusCode: 301 },
      // One post path: the old section becomes the post's category
      { source: `/blog/:slug${slash}`, destination: '/bulletin/:slug', statusCode: 301 },
      { source: `/events/:slug${slash}`, destination: '/bulletin/:slug', statusCode: 301 },
      { source: `/news/:slug${slash}`, destination: '/bulletin/:slug', statusCode: 301 },
      { source: `/podcasts/:slug${slash}`, destination: '/bulletin/:slug', statusCode: 301 },
      { source: `/new-releases/:slug${slash}`, destination: '/bulletin/:slug', statusCode: 301 },
      // Artist slugs follow the artist's name
      { source: `/artists/haze${slash}`, destination: '/artists/haze-46', statusCode: 301 },
      { source: `/artists/king${slash}`, destination: '/artists/king-de-deejay', statusCode: 301 },
      // Author archives are not rebuilt
      { source: `/author/:name${slash}`, destination: '/bulletin', statusCode: 301 },
      // Trailing slashes are treated as equal: /artists/rafiki-rhythms/ and /artists/rafiki-rhythms are one page
      { source: '/:path+/', destination: '/:path*', statusCode: 301 },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
