// Self-hosted Google Fonts (downloaded at build time by next/font): no request to fonts.googleapis.com,
// no render-blocking third-party CSS, and size-matched fallbacks so the swap doesn't shift the layout.
import { Barlow, Barlow_Condensed, JetBrains_Mono, Overpass } from 'next/font/google';

// Above-the-fold fonts are preloaded; the rest load when first used.
// No 500: it was used by one small caption, and every weight here is one more preloaded file.
export const barlow = Barlow({ subsets: ['latin'], weight: ['400', '600', '700'], display: 'swap', variable: '--ff-barlow' });
export const barlowCondensed = Barlow_Condensed({ subsets: ['latin'], weight: ['700', '800'], display: 'swap', variable: '--ff-barlow-condensed' });
// Mono is above the fold on every page (hero eyebrow). Without a preload it was found only after the
// CSS was parsed: an HTML → font request chain that Lighthouse reports. Both weights share one file.
export const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], weight: ['500', '700'], display: 'swap', variable: '--ff-mono' });
export const overpass = Overpass({ subsets: ['latin'], weight: ['700', '800'], display: 'swap', variable: '--ff-overpass', preload: false });

export const fontVars = [barlow, barlowCondensed, jetbrainsMono, overpass].map((f) => f.variable).join(' ');
