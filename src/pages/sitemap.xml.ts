import type { APIRoute } from 'astro';
import { COLLECTIONS, PRODUCTS } from '~/data/hair/products';
import { SITE } from '~/data/hair/site';

const staticPaths = [
  '/',
  '/products/',
  '/hair-colors/',
  '/guides/',
  '/guides/how-to-choose-a-hair-system/',
  '/guides/how-to-measure-your-head/',
  '/guides/hair-system-base-materials/',
  '/guides/hair-system-care/',
  '/custom-order/',
  '/salon-wholesale/',
  '/about/',
  '/faq/',
  '/contact/',
  '/shipping-returns/',
];

export const GET: APIRoute = () => {
  const paths = [
    ...staticPaths,
    ...COLLECTIONS.map((c) => `/collections/${c.slug}/`),
    ...PRODUCTS.map((p) => `/products/${p.slug}/`),
  ];
  const urls = paths.map((p) => `  <url><loc>${SITE.domain}${p}</loc><changefreq>${p === '/' ? 'weekly' : 'monthly'}</changefreq><priority>${p === '/' ? '1.0' : p.startsWith('/products/') ? '0.8' : '0.7'}</priority></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
