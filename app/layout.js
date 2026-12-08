import fs from 'node:fs';
import path from 'node:path';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SceneBackground from '@/components/SceneBackground';
import RevealObserver from '@/components/RevealObserver';
import HighwayScrollbar from '@/components/HighwayScrollbar';
import JsonLd from '@/components/JsonLd';
import ChristmasTheme from '@/christmas/ChristmasTheme';
import { OG_IMAGE, SITE_NAME, SITE_URL, organizationLd } from '@/lib/seo';
import { fontVars, overpass } from './fonts';
import './globals.css';
import '@/christmas/christmas.css';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Owner Operator & CDL-A Truck Driver Jobs | Joshua Meuzelaar LLC',
    template: '%s | Joshua Meuzelaar LLC',
  },
  description:
    'Joshua Meuzelaar LLC is a dry van carrier recruiting owner-operators and CDL-A drivers across the 48 states. Weekly pay, 24/7 dispatch, no trailer fee and no escrow.',
  applicationName: SITE_NAME,
  openGraph: { type: 'website', locale: 'en_US', siteName: SITE_NAME, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE.url] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  // Icons come from app/icon.png + app/apple-icon.png; the share image is public/og-image.jpg.
};

export const viewport = {
  themeColor: '#0a7f6f',
  width: 'device-width',
  initialScale: 1,
};

// The Cascadia GLB is optional: drop it into /public/assets and the scene picks it up.
// Checked per render (not at module load) so adding the file never needs a server restart.
const GLB_URL = '/assets/cascadia.glb';
const glbExists = () => fs.existsSync(path.join(process.cwd(), 'public', 'assets', 'cascadia.glb'));

export default function RootLayout({ children }) {
  const hasGlb = glbExists();
  return (
    <html lang="en" className={fontVars}>
      <body>
        <JsonLd data={organizationLd()} />
        <a className="skip-link" href="#main">Skip to content</a>
        <ChristmasTheme />
        <SceneBackground glbUrl={GLB_URL} signFont={overpass.style.fontFamily} />
        <Header />
        <main id="main" className="page">{children}</main>
        <Footer hasGlb={hasGlb} />
        <RevealObserver />
        <HighwayScrollbar />
      </body>
    </html>
  );
}
