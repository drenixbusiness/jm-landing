// SEO helpers: per-page metadata and schema.org (JSON-LD) builders.
import { ADDRESS, EMAIL, FACEBOOK, INSTAGRAM, PHONE_MAIN, YARD_ADDRESS } from '@/lib/site';

// The canonical host: Vercel serves the site on www and 308-redirects the bare domain to it,
// so canonical URLs, the sitemap and structured data must all use www.
export const SITE_URL = 'https://www.joshua-llc.com';
export const SITE_NAME = 'Joshua Meuzelaar LLC';
// Bump when a job's terms change, so Google sees the postings as fresh.
export const JOBS_UPDATED = '2026-12-08';

// Share card for Facebook / LinkedIn / iMessage / X. A page's own openGraph replaces the
// layout's, so every page has to list the image itself.
export const OG_IMAGE = { url: '/og-image.jpg', width: 1200, height: 630, alt: 'Joshua Meuzelaar LLC dry van truck on the highway at sunset' };

// Title, description, canonical URL and social cards for one page.
export function pageMeta({ title, description, path, absoluteTitle = false }) {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: SITE_NAME,
      url: path,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE.url] },
  };
}

const abs = (p) => new URL(p, SITE_URL).toString();

export const ORG_ID = `${SITE_URL}/#organization`;

export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: 'Joshua Meuzelaar Express Trucking',
    url: SITE_URL,
    logo: abs('/assets/jm-mark.png'),
    email: EMAIL,
    telephone: PHONE_MAIN.tel.replace('tel:', ''),
    foundingDate: '2020',
    areaServed: { '@type': 'Country', name: 'United States' },
    address: {
      '@type': 'PostalAddress',
      streetAddress: '21W311 Ahlstrand Rd',
      addressLocality: 'Lombard',
      addressRegion: 'IL',
      postalCode: '60148',
      addressCountry: 'US',
    },
    contactPoint: [{
      '@type': 'ContactPoint',
      telephone: PHONE_MAIN.tel.replace('tel:', ''),
      contactType: 'recruiting',
      areaServed: 'US',
      availableLanguage: 'English',
      hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' },
    }],
    sameAs: [INSTAGRAM, FACEBOOK],
    description: `Dry van carrier based in ${ADDRESS}, partnering with owner-operators and CDL-A drivers across the 48 states.`,
  };
}

const hiringOrganization = { '@type': 'Organization', '@id': ORG_ID, name: SITE_NAME, sameAs: SITE_URL, logo: abs('/assets/jm-mark.png') };

const YARD = {
  '@type': 'Place',
  address: { '@type': 'PostalAddress', streetAddress: YARD_ADDRESS.split(',')[0], addressLocality: 'Oswego', addressRegion: 'IL', postalCode: '60543', addressCountry: 'US' },
};

// Facts below mirror what the owner-operators page shows; keep them in sync.
export function ownerOperatorJobLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: 'Dry Van Owner Operator (Lease On) — CDL-A',
    description: [
      '<p>Lease on with Joshua Meuzelaar LLC and run dry van freight across the 48 states.</p>',
      '<ul>',
      '<li>Earn $9,000–$14,000 gross per week; $2.80–$4.00 per mile</li>',
      '<li>Owner operators keep 88% of gross (12% dispatch)</li>',
      '<li>Fixed deductions about $500/week: insurance $400, ELD $65, IFTA $35</li>',
      '<li>No trailer fee, no escrow</li>',
      '<li>Non-forced dispatch, dedicated dispatcher, pre-booked loads, 300+ brokers</li>',
      '<li>No touch freight, weekly settlements with direct deposit every Friday, 24/7 support</li>',
      '</ul>',
      '<p>Requirements: valid Class A CDL and at least 6 months of Class A sleeper experience.</p>',
    ].join(''),
    datePosted: JOBS_UPDATED,
    employmentType: 'CONTRACTOR',
    industry: 'Trucking',
    occupationalCategory: '53-3032.00 Heavy and Tractor-Trailer Truck Drivers',
    hiringOrganization,
    jobLocation: YARD,
    baseSalary: {
      '@type': 'MonetaryAmount',
      currency: 'USD',
      value: { '@type': 'QuantitativeValue', minValue: 9000, maxValue: 14000, unitText: 'WEEK' },
    },
    experienceRequirements: { '@type': 'OccupationalExperienceRequirements', monthsOfExperience: 6 },
    qualifications: 'Valid Class A Commercial Driver’s License (CDL-A)',
    directApply: false,
    url: abs('/owner-operators'),
  };
}

// Company-driver opening on the truck catalog: one posting, located in every state that has an available truck.
export function companyDriverJobLd(trucks) {
  const open = trucks.filter((t) => /avail/i.test(t.status || ''));
  const states = [...new Set(open.map((t) => t.state).filter((s) => /^[A-Z]{2}$/.test(s)))];
  const pays = [...new Set(open.map((t) => t.pay).filter(Boolean))];
  const jobLocation = states.length
    ? states.map((s) => ({ '@type': 'Place', address: { '@type': 'PostalAddress', addressRegion: s, addressCountry: 'US' } }))
    : YARD;
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: 'CDL-A Company Truck Driver — Dry Van, Percentage Pay',
    description: [
      '<p>Drive one of our Volvo, Peterbilt, International or Freightliner trucks hauling dry van freight across the 48 states.</p>',
      '<ul>',
      `<li>Percentage-of-gross pay${pays.length ? ` (${pays.join('; ')})` : ''}, weekly, with direct deposit every Friday</li>`,
      '<li>Trucks with fridge, microwave and new mattress; rider and pet policy</li>',
      '<li>Transportation to the truck is covered</li>',
      '<li>No touch freight, 24/7 dispatch support</li>',
      '</ul>',
      '<p>Requirements: valid Class A CDL and at least 6 months of Class A sleeper experience.</p>',
    ].join(''),
    datePosted: JOBS_UPDATED,
    employmentType: 'FULL_TIME',
    industry: 'Trucking',
    occupationalCategory: '53-3032.00 Heavy and Tractor-Trailer Truck Drivers',
    hiringOrganization,
    jobLocation,
    experienceRequirements: { '@type': 'OccupationalExperienceRequirements', monthsOfExperience: 6 },
    qualifications: 'Valid Class A Commercial Driver’s License (CDL-A)',
    directApply: false,
    url: abs('/trucks'),
  };
}
