import type { APIRoute } from 'astro';
import { PRODUCTS, COLLECTIONS } from '~/data/hair/products';
import { SITE } from '~/data/hair/site';

export const prerender = true;

function excerpt(s: string, n = 140): string {
  s = String(s || '').trim();
  if (s.length <= n) return s;
  return s.slice(0, n - 1).trim() + '...';
}

const GUIDE_PAGES = [
  {
    slug: 'hair-system-base-materials',
    title: 'Hair System Base Materials Explained',
    description: 'Lace, skin/poly, mono and hybrid bases compared: breathability, natural look, durability and maintenance for men\'s hair systems.',
  },
  {
    slug: 'hair-system-care',
    title: 'Hair System Care & Maintenance',
    description: 'Simple care habits for your men\'s human hair system: gentle washing, attachment and removal, styling and storage.',
  },
  {
    slug: 'how-to-choose-a-hair-system',
    title: 'How to Choose a Hair System',
    description: 'Five important factors when choosing a men\'s hair system: base size, base material, hair color, density, and hair length and texture.',
  },
  {
    slug: 'how-to-measure-your-head',
    title: 'How to Measure Your Head for a Hair System',
    description: 'A simple guide to measuring the length and width of your coverage area for a men\'s hair system, with standard base sizes and fitting tips.',
  },
];

const STATIC_PAGES = [
  { url: '/', title: 'HAIR URBANE — Men\'s Human Hair Systems', description: SITE.description },
  { url: '/products/', title: 'All Men\'s Hair Systems', description: 'Browse all 17 HAIR URBANE men\'s human hair systems — hybrid, mono, lace and skin (poly) bases.' },
  { url: '/hair-colors/', title: 'Hair Color Chart — 64 Natural Shades', description: 'Choose from 64 natural hair colors for your men\'s hair system.' },
  { url: '/guides/', title: 'Beginner Guide to Hair Systems', description: 'Learn how to choose, measure, compare and care for men\'s hair systems.' },
  { url: '/custom-order/', title: 'Custom Hair System Orders', description: 'Custom men\'s hair systems built to your base size, hair color, length, density and texture.' },
  { url: '/salon-wholesale/', title: 'Salon & Wholesale Program', description: 'Wholesale supply of men\'s hair systems for salons, distributors and retailers.' },
  { url: '/about/', title: 'About HAIR URBANE', description: 'The story, philosophy and craftsmanship behind HAIR URBANE men\'s hair systems.' },
  { url: '/faq/', title: 'Frequently Asked Questions', description: 'Answers to common questions about HAIR URBANE men\'s human hair systems.' },
  { url: '/contact/', title: 'Contact HAIR URBANE', description: 'Contact HAIR URBANE by email or WhatsApp for hair system advice, quotes and wholesale inquiries.' },
  { url: '/shipping-returns/', title: 'Shipping & Returns', description: 'International shipping, tracking, customs duties and return information.' },
];

export const GET: APIRoute = async () => {
  const items: any[] = [];

  for (const p of PRODUCTS) {
    items.push({
      title: p.name,
      url: `/products/${p.slug}/`,
      excerpt: excerpt(p.summary),
      type: 'product',
      image: `/images/products/${p.slug}/1.webp`,
      tags: [p.collection, p.code, p.baseDesign],
      lang: 'en',
    });
  }

  for (const c of COLLECTIONS) {
    items.push({
      title: c.name,
      url: `/collections/${c.slug}/`,
      excerpt: excerpt(c.description),
      type: 'page',
      image: c.image,
      tags: ['collection', c.key, 'hair system'],
      lang: 'en',
    });
  }

  for (const g of GUIDE_PAGES) {
    items.push({
      title: g.title,
      url: `/guides/${g.slug}/`,
      excerpt: excerpt(g.description),
      type: 'guide',
      image: '',
      tags: ['guide', 'hair system'],
      lang: 'en',
    });
  }

  for (const pg of STATIC_PAGES) {
    items.push({
      title: pg.title,
      url: pg.url,
      excerpt: excerpt(pg.description),
      type: 'page',
      image: '',
      tags: ['hair system', 'HAIR URBANE'],
      lang: 'en',
    });
  }

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
