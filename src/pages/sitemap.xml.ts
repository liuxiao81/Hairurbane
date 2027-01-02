import type { APIRoute } from 'astro';
import { COLLECTIONS, PRODUCTS } from '~/data/hair/products';
import { SITE } from '~/data/hair/site';
import { languages } from '~/i18n/config';

const NEWS_LANGS = ['en', 'fr', 'de', 'es', 'pt', 'ar', 'it', 'ru', 'pl', 'nl', 'sv', 'no', 'el', 'fi', 'da'];

const basePaths = [
  '/',
  '/products/',
  '/hair-colors/',
  '/guides/',
  '/find-your-hair-system/',
  '/products/compare/',
  '/products/specs/',
  '/guides/hair-system-base-materials/',
  '/guides/hair-system-care/',
  '/guides/how-to-choose-a-hair-system/',
  '/guides/how-to-measure-your-head/',
  '/custom-order/',
  '/custom-order-builder/',
  '/hair-system-size-calculator/',
  '/salon-wholesale/',
  '/oem-odm/',
  '/manufacturing-quality/',
  '/support/',
  '/about/',
  '/faq/',
  '/contact/',
  '/shipping-returns/',
  '/privacy/',
  '/terms/',
  '/disclaimer/',
  '/ai-answer-center/',
  '/search/',
];

function localize(path: string, lang: string): string {
  if (lang === 'en') return path;
  if (path === '/') return `/${lang}/`;
  return `/${lang}${path}`;
}

export const GET: APIRoute = () => {
  const base = [
    ...basePaths,
    ...COLLECTIONS.map((c) => `/collections/${c.slug}/`),
    ...PRODUCTS.map((p) => `/products/${p.slug}/`),
  ];
  const langs = Object.keys(languages);
  const paths: string[] = [];
  for (const path of base) {
    for (const lang of langs) {
      // ai-answer-center and search are root-only for some locale trees; keep root EN + localized wrappers that exist
      if (path === '/ai-answer-center/' && lang !== 'en') continue;
      paths.push(localize(path, lang));
    }
  }
  for (const lang of NEWS_LANGS) {
    paths.push(lang === 'en' ? '/news/' : `/${lang}/news/`);
  }

  const urls = paths
    .map(
      (p) =>
        `  <url><loc>${SITE.domain}${p}</loc><changefreq>${p === '/' ? 'weekly' : 'monthly'}</changefreq><priority>${
          p === '/' ? '1.0' : p.startsWith('/products/') ? '0.8' : '0.7'
        }</priority></url>`
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
