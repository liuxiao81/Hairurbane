import type { APIRoute } from 'astro';
import { SITE } from 'astrowind:config';

export const prerender = true;

export const GET: APIRoute = async () => {
  const siteUrl = String(SITE.site).replace(/\/+$/, '');
  const manifest = {
    name: 'HAIR URBANE',
    short_name: 'HAIR URBANE',
    description: "HAIR URBANE crafts premium men's human hair systems — lace, skin and hybrid bases in 64 natural shades.",
    start_url: '/',
    display: 'standalone',
    background_color: '#f7f1e8',
    theme_color: '#171310',
    icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
    categories: ['lifestyle', 'shopping'],
    lang: 'en',
    scope: '/',
    id: siteUrl,
    prefer_related_applications: false,
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
};