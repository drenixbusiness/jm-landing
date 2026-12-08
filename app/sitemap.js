import { SITE_URL } from '@/lib/seo';

// Every indexable page. Add new landing pages and blog posts here.
const PAGES = [
  ['/', 1.0, 'weekly'],
  ['/owner-operators', 0.9, 'weekly'],
  ['/trucks', 0.9, 'daily'],
  ['/apply', 0.8, 'monthly'],
  ['/jobs', 0.6, 'monthly'],
  ['/about', 0.5, 'monthly'],
  ['/contact', 0.5, 'monthly'],
  ['/privacy-policy', 0.1, 'yearly'],
  ['/terms-and-conditions', 0.1, 'yearly'],
];

export default function sitemap() {
  const lastModified = new Date();
  return PAGES.map(([path, priority, changeFrequency]) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
