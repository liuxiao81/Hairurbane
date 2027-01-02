import type { APIRoute } from 'astro';
import { PRODUCTS } from '~/data/hair/products';
import { SITE } from '~/data/hair/site';

export const GET: APIRoute = () => {
  const urls = PRODUCTS.map(
    (p) => `  <url><loc>${SITE.domain}/products/${p.slug}/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`
  ).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
