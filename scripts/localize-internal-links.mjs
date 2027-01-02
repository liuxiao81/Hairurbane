#!/usr/bin/env node
/**
 * Rewrites root-relative internal links in localized pages so navigation stays
 * inside the current locale tree. Root-only routes (account, checkout, admin,
 * API) are left untouched. News links are prefixed only for locales served by
 * the news worker.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const UI_CONFIG = path.join(ROOT, 'src/data/site/i18n-config.json');
const NEWS_WRANGLER = path.join(ROOT, 'workers/news-worker/wrangler.toml');

const LOCALIZED_ROUTES = new Set([
  '/disclaimer',
  '/privacy',
  '/terms',
  '/cart',
  '/products',
  '/collections',
  '/hair-colors',
  '/custom-order',
  '/custom-order-builder',
  '/hair-system-size-calculator',
  '/salon-wholesale',
  '/oem-odm',
  '/manufacturing-quality',
  '/support',
  '/shipping-returns',
  '/faq',
  '/about',
  '/contact',
  '/guides',
  '/find-your-hair-system',
  '/ai-answer-center',
  '/search',
]);

if (!fs.existsSync(DIST)) {
  console.error('[localize-links] dist/ not found');
  process.exit(1);
}

const locales = Object.keys(JSON.parse(fs.readFileSync(UI_CONFIG, 'utf8'))).filter((l) => l !== 'en');
const localeSet = new Set(locales);
const newsLocales = new Set(['en']);
if (fs.existsSync(NEWS_WRANGLER)) {
  const toml = fs.readFileSync(NEWS_WRANGLER, 'utf8');
  for (const m of toml.matchAll(/pattern = "hairurbane\.com\/([a-z]{2})\/news\*"/g)) {
    if (m[1] !== 'en') newsLocales.add(m[1]);
  }
}

function isLocalizedPath(pathname) {
  if (pathname === '/' || pathname === '') return true;
  for (const stem of LOCALIZED_ROUTES) {
    if (pathname === stem || pathname.startsWith(stem + '/')) return true;
  }
  return false;
}

function localizeUrl(value, lang) {
  if (!value.startsWith('/') || value.startsWith('//')) return value;
  if (value === '/' || value.startsWith('/?') || value.startsWith('/#')) return '/' + lang + '/' + value.slice(1);
  const pathname = value.split('?')[0].split('#')[0];
  if (!pathname || pathname === '/') return '/' + lang + value.slice(1);
  const first = pathname.split('/')[1];
  if (localeSet.has(first)) return value;
  const tail = value.slice(pathname.length);
  if (isLocalizedPath(pathname)) return '/' + lang + pathname + tail;
  if ((pathname === '/news' || pathname.startsWith('/news/')) && newsLocales.has(lang)) {
    return '/' + lang + pathname + tail;
  }
  return value;
}

function walkHtml(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walkHtml(p));
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

let pages = 0;
let rewrites = 0;
for (const lang of locales) {
  const dir = path.join(DIST, lang);
  if (!fs.existsSync(dir)) continue;
  for (const f of walkHtml(dir)) {
    const html = fs.readFileSync(f, 'utf8');
    let changed = 0;
    const next = html.replace(/\b(href|action)="(\/[^"]*)"/g, (all, attr, value) => {
      const out = localizeUrl(value, lang);
      if (out === value) return all;
      changed++;
      return `${attr}="${out}"`;
    });
    if (changed) {
      fs.writeFileSync(f, next);
      pages++;
      rewrites += changed;
    }
  }
}
console.log(`[localize-links] updated ${rewrites} links across ${pages} localized pages (${locales.length} locales)`);
