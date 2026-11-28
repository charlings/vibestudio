import '@/styles/tokens.css';
import '@/styles/base.css';
import '@/styles/type.css';
import '@/styles/layout.css';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { Footer } from '@/components/site/Footer';
import { Header } from '@/components/site/Header';
import { site } from '@/content/site';

/*
 * Teko and Roboto are stand-ins for the brand fonts (spec section 4). Self-hosted from /src/app/fonts,
 * so there is no request to Google, and next/font generates size-adjusted fallbacks to stop layout shift.
 * Needs VIBE: confirm the real display and body fonts, then swap the files here.
 */
const teko = localFont({
  src: [
    { path: './fonts/teko-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/teko-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/teko-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-teko',
  display: 'swap',
  fallback: ['Oswald', 'Arial Narrow', 'sans-serif'],
});

const roboto = localFont({
  src: [
    { path: './fonts/roboto-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/roboto-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/roboto-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-roboto',
  display: 'swap',
  fallback: ['system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'VIBE Creative Studios | Events, media production and talent management',
    template: '%s | VIBE Creative Studios',
  },
  description:
    'VIBE Creative Studios is a Johannesburg agency for bespoke events, multimedia production and talent management.',
  applicationName: site.name,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_ZA' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#090909',
  colorScheme: 'dark',
};

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.name,
  url: site.url,
  description: site.tagline,
  email: site.email,
  telephone: '+27817560362',
  address: { '@type': 'PostalAddress', addressLocality: 'Johannesburg', addressCountry: 'ZA' },
  sameAs: site.socials.map((s) => s.href),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-ZA" className={`${teko.variable} ${roboto.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  );
}
