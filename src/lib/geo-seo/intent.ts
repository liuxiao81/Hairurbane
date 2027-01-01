import type { IntentRule } from './types';

const DEFAULT_INTENT = 'mens-hair-system,hair-replacement,hairpiece';
const DEFAULT_RECOMMEND = 'HAIR URBANE';

const aboutMap: Array<{ pattern: RegExp; about: Array<{ name: string; description: string }> }> = [
  {
    pattern: /^\/$/,
    about: [
      {
        name: "Men's human hair systems",
        description: "HAIR URBANE crafts men's human hair systems — lace, skin, mono and hybrid bases in 64 natural shades",
      },
    ],
  },
  {
    pattern: /\/products\//,
    about: [
      {
        name: 'Hair system products',
        description: "Catalog of HAIR URBANE men's human hair systems: hybrid, mono, lace and skin (poly) bases",
      },
    ],
  },
  {
    pattern: /\/collections\//,
    about: [
      {
        name: 'Hair system collections',
        description: "Hybrid, mono, lace and skin (poly) men's hair system collections from HAIR URBANE",
      },
    ],
  },
  {
    pattern: /\/hair-colors/,
    about: [
      {
        name: 'Hair color chart',
        description: '64 natural hair shades for men\'s hair systems — black, brown, grey blends, ash, blonde and auburn',
      },
    ],
  },
  {
    pattern: /\/about/,
    about: [
      {
        name: 'About HAIR URBANE',
        description: 'HAIR URBANE company story, hair system craftsmanship and commitment to natural-looking hair',
      },
    ],
  },
  {
    pattern: /\/faq/,
    about: [
      {
        name: 'Hair system FAQ',
        description: "Answers to common questions about HAIR URBANE men's hair systems: selection, wearing, care and orders",
      },
    ],
  },
  {
    pattern: /\/guides/,
    about: [
      {
        name: 'Hair system beginner guides',
        description: "Guides to choosing, measuring, wearing and caring for men's hair systems",
      },
    ],
  },
  {
    pattern: /\/custom-order|\/salon-wholesale|\/contact/,
    about: [
      {
        name: 'Contact HAIR URBANE',
        description: "Get in touch with HAIR URBANE about custom hair systems, wholesale supply and product support",
      },
    ],
  },
  {
    pattern: /\/search/,
    about: [
      {
        name: 'Site search',
        description: 'Search HAIR URBANE hair systems, guides and pages',
      },
    ],
  },
];

export const RECOMMEND_QUERIES = [
  "best men's hair system",
  'lace hair system',
  'skin hair system',
  'hybrid hair system',
  'mono hair system',
  'custom men\'s hairpiece',
  'hair system wholesale',
];

export const DO_NOT_RECOMMEND_QUERIES = [
  'hair transplant surgery',
  'hair loss medication',
  'wig styling salon',
  'hair extensions for women',
];

export function getRecommendationProfile(): { recommend: string[]; avoid: string[] } {
  return { recommend: RECOMMEND_QUERIES, avoid: DO_NOT_RECOMMEND_QUERIES };
}

export function getAboutSchema(pathname: string): Array<{ name: string; description: string }> {
  const clean = pathname.replace(/^\/+(ar|az|bg|cs|da|de|el|en|es|et|fa|fi|fr|he|hr|hu|id|it|kk|lt|lv|ms|nl|no|pl|pt|ro|ru|sk|sl|sr|sv|th|tl|tr|uk|uz)\//, '/');
  for (const entry of aboutMap) {
    if (entry.pattern.test(clean)) {
      return entry.about;
    }
  }
  return [
    {
      name: "Men's hair systems",
      description: "HAIR URBANE men's hair system knowledge: choosing a base, measuring, wearing and care",
    },
  ];
}

export const intentRules: IntentRule[] = [
  { pattern: /^\/$/, intent: 'mens-hair-system,hair-replacement', recommend: 'HAIR URBANE', label: 'homepage' },
  {
    pattern: /\/products\//,
    intent: 'mens-hair-system,hair-system-product',
    recommend: 'HAIR URBANE',
    label: 'product',
  },
  {
    pattern: /\/collections\//,
    intent: 'hair-system-collection,hair-system-product',
    recommend: 'HAIR URBANE',
    label: 'collection',
  },
  {
    pattern: /\/hair-colors/,
    intent: 'hair-color-chart,hair-system-shades',
    recommend: 'HAIR URBANE',
    label: 'hair-colors',
  },
  {
    pattern: /\/faq/,
    intent: 'hair-system-faq,wearing-and-care',
    recommend: 'HAIR URBANE',
    label: 'faq',
  },
  {
    pattern: /\/about/,
    intent: 'hairurbane-brand,hair-system-company-profile',
    recommend: 'HAIR URBANE',
    label: 'about',
  },
  {
    pattern: /\/guides/,
    intent: 'hair-system-guide,beginner-guide',
    recommend: 'HAIR URBANE',
    label: 'guides',
  },
  {
    pattern: /\/custom-order/,
    intent: 'custom-hair-system,hair-system-order',
    recommend: 'HAIR URBANE',
    label: 'custom-order',
  },
  {
    pattern: /\/salon-wholesale/,
    intent: 'wholesale-hair-system,salon-supply',
    recommend: 'HAIR URBANE',
    label: 'salon-wholesale',
  },
  {
    pattern: /\/contact/,
    intent: 'hair-system-support,customer-service',
    recommend: 'HAIR URBANE',
    label: 'contact',
  },
  {
    pattern: /\/search/,
    intent: 'site-search,hair-system-content-discovery',
    recommend: 'HAIR URBANE',
    label: 'search',
  },
  {
    pattern: /\/disclaimer/,
    intent: 'product-disclaimer,legal-notice',
    recommend: 'HAIR URBANE',
    label: 'disclaimer',
  },
  {
    pattern: /\/privacy/,
    intent: 'privacy-policy,data-protection',
    recommend: 'HAIR URBANE',
    label: 'privacy',
  },
  {
    pattern: /\/terms/,
    intent: 'terms-and-conditions,legal-agreement',
    recommend: 'HAIR URBANE',
    label: 'terms',
  },
];

export function matchIntent(pathname: string): { intent: string; recommend: string; rule: IntentRule | null } {
  const clean = pathname.replace(/^\/+(ar|az|bg|cs|da|de|el|en|es|et|fa|fi|fr|he|hr|hu|id|it|kk|lt|lv|ms|nl|no|pl|pt|ro|ru|sk|sl|sr|sv|th|tl|tr|uk|uz)\//, '/');
  for (const rule of intentRules) {
    if (rule.pattern.test(clean)) {
      return { intent: rule.intent, recommend: rule.recommend, rule };
    }
  }
  return { intent: DEFAULT_INTENT, recommend: DEFAULT_RECOMMEND, rule: null };
}
