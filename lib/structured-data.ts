import type { FaqItem } from '@/lib/faqs';
import { pageMetadata, type PageMetadataKey } from '@/lib/metadata';
import { siteConfig } from '@/site.config';

type Node = Record<string, unknown>;

const { url: SITE, name, description, business, social, playStoreUrl } = siteConfig;
const PLAY_URL = playStoreUrl.replace(/&hl=.*$/, '');
const ORG_ID = `${SITE}/#organization`;
const SITE_ID = `${SITE}/#website`;

const pageUrl = (path: string) => (path === '/' ? SITE : `${SITE}${path}`);

/** Which Southeast University this is: there is another one in Nanjing, China. */
const university = {
  '@type': 'CollegeOrUniversity',
  name: 'Southeast University',
  alternateName: 'SEU',
  url: 'https://seu.edu.bd',
  address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
};

/** Publisher and site, rendered on every public page. Other nodes point here by @id. */
export function getSiteStructuredData(): Node[] {
  return [
    {
      '@type': 'Organization',
      '@id': ORG_ID,
      name,
      alternateName: siteConfig.shortName,
      description: 'A student-built app and website for Southeast University in Dhaka, Bangladesh.',
      url: SITE,
      logo: { '@type': 'ImageObject', url: `${SITE}/brand/app-icon.png`, width: 512, height: 512 },
      sameAs: [social.github, PLAY_URL],
      areaServed: { '@type': 'Country', name: 'Bangladesh' },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: business.supportEmail,
      },
    },
    {
      '@type': 'WebSite',
      '@id': SITE_ID,
      name,
      alternateName: siteConfig.shortName,
      url: SITE,
      description,
      inLanguage: 'en',
      about: university,
      publisher: { '@id': ORG_ID },
    },
  ];
}

export function getMobileAppStructuredData(): Node {
  return {
    '@type': 'MobileApplication',
    '@id': `${SITE}/#app`,
    name,
    description,
    url: SITE,
    installUrl: PLAY_URL,
    operatingSystem: 'Android',
    applicationCategory: 'EducationalApplication',
    image: `${SITE}/brand/app-icon.png`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
    publisher: { '@id': ORG_ID },
  };
}

export function getFaqStructuredData(items: readonly FaqItem[]): Node {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

export function getBreadcrumbStructuredData(page: PageMetadataKey): Node {
  const { title, path } = pageMetadata[page];
  const trail = [{ name: 'Home', path: '/' }];
  if (path.startsWith('/tools/')) trail.push({ name: 'Tools', path: '/tools' });
  trail.push({ name: title, path });
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: pageUrl(item.path),
    })),
  };
}

export function getWebToolStructuredData(page: PageMetadataKey): Node {
  const { title, description: text, path } = pageMetadata[page];
  return {
    '@type': 'WebApplication',
    name: title,
    description: text,
    url: pageUrl(path),
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isPartOf: { '@id': SITE_ID },
    publisher: { '@id': ORG_ID },
  };
}

export function getItemListStructuredData(
  listName: string,
  items: ReadonlyArray<{ name: string; href: string }>,
): Node {
  return {
    '@type': 'ItemList',
    name: listName,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      url: pageUrl(item.href),
    })),
  };
}

export function getPricingStructuredData(): Node {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${SITE}/pricing#product`,
    name,
    description,
    url: `${SITE}/pricing`,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web, Android',
    publisher: { '@id': ORG_ID },
    offers: [
      {
        '@type': 'Offer',
        name: 'Free Plan',
        description:
          'Core academic tools (CGPA, tuition, exam routine, bus map, calendar, blood donors, CP leaderboard) plus monthly PDF export allowances.',
        price: '0',
        priceCurrency: business.currency,
        availability: 'https://schema.org/InStock',
        url: `${SITE}/pricing`,
      },
      {
        '@type': 'Offer',
        name: 'Premium Plan (One-time)',
        description:
          'Lifetime one-time purchase unlocking unlimited PDF exports, unlimited assessment tracking, exam routine PDF export, and unlimited AI assistant messages.',
        price: business.price,
        priceCurrency: business.currency,
        availability: 'https://schema.org/InStock',
        url: `${SITE}/pricing`,
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: business.price,
          priceCurrency: business.currency,
          billingDuration: 'P0D',
        },
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: 'BD',
          returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: Number(business.refundWindowDays),
        },
      },
    ],
  };
}
