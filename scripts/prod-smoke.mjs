#!/usr/bin/env node
/**
 * Production smoke test for https://hairurbane.com (override with SMOKE_BASE).
 * Usage: npm run smoke
 */
const BASE = (process.env.SMOKE_BASE || 'https://hairurbane.com').replace(/\/+$/, '');
const ASSETS = (process.env.SMOKE_ASSETS || 'https://assets.hairurbane.com').replace(/\/+$/, '');
const TIMEOUT = 25000;

async function check(name, url, opts = {}) {
  const { method = 'GET', expect = [200], body, headers = {}, attempts = 4 } = opts;
  let lastError = '';
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json', ...headers } : headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(TIMEOUT),
      });
      const ok = expect.includes(res.status);
      const text = await res.text().catch(() => '');
      if (ok) {
        console.log(`PASS ${name} (${res.status})`);
        return { ok: true, text, status: res.status };
      }
      lastError = `expected ${expect.join('/')} got ${res.status}`;
      if (attempt < attempts) await new Promise((r) => setTimeout(r, 2500));
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      if (attempt < attempts) await new Promise((r) => setTimeout(r, 2500));
    }
  }
  console.error(`FAIL ${name}: ${lastError} (${url})`);
  return { ok: false, text: '', status: 0 };
}

const checks = [];
const pages = [
  '/',
  '/products/',
  '/products/australia/',
  '/products/compare/',
  '/products/specs/',
  '/find-your-hair-system/',
  '/cart/',
  '/custom-order-builder/',
  '/hair-system-size-calculator/',
  '/hair-colors/',
  '/guides/',
  '/custom-order/',
  '/salon-wholesale/',
  '/oem-odm/',
  '/manufacturing-quality/',
  '/support/',
  '/about/',
  '/faq/',
  '/contact/',
  '/fr/',
  '/de/',
  '/uk/',
  '/news/',
  '/sitemap-index.xml',
  '/sitemap.xml',
  '/sitemap-products.xml',
  '/sitemap-news.xml',
  '/robots.txt',
  '/llms.txt',
  '/llms-full.txt',
  '/llms-index',
  '/llms/products/australia',
  '/rss.xml',
  '/search-index.json',
];
for (const path of pages) checks.push(await check(`page ${path}`, `${BASE}${path}`));

checks.push(await check('asset og-default', `${ASSETS}/images/og-default.jpg`));
checks.push(await check('asset product image', `${ASSETS}/images/products/australia/1.webp`));
checks.push(await check('worker health', `${BASE}/api/health`));
checks.push(await check('worker cart', `${BASE}/api/cart`));
checks.push(await check('worker contact GET rejected', `${BASE}/api/contact`, { expect: [405] }));
checks.push(await check('worker automation auth', `${BASE}/api/automation/geo/score`, { expect: [401, 503] }));
checks.push(
  await check('worker ask', `${BASE}/api/ask`, {
    method: 'POST',
    body: { question: 'Which base material is best for everyday wear?', locale: 'en' },
  }).then(async (r) => {
    if (r.ok) {
      try {
        const j = JSON.parse(r.text);
        if (!j.answer || !j.mode) {
          console.error('FAIL worker ask response shape');
          return { ...r, ok: false };
        }
      } catch {
        console.error('FAIL worker ask invalid JSON');
        return { ...r, ok: false };
      }
    }
    return r;
  })
);
checks.push(
  await check('worker search', `${BASE}/api/search`, {
    method: 'POST',
    body: { query: 'lace hair system', locale: 'en' },
  }).then((r) => {
    if (r.ok) {
      try {
        const j = JSON.parse(r.text);
        if (!Array.isArray(j.results) || j.results.length === 0) {
          console.error('FAIL worker search returned no results');
          return { ...r, ok: false };
        }
      } catch {
        console.error('FAIL worker search invalid JSON');
        return { ...r, ok: false };
      }
    }
    return r;
  })
);

const failures = checks.filter((c) => !c.ok).length;
console.log(`\nSmoke summary: ${checks.length - failures}/${checks.length} passed, ${failures} failed`);
process.exit(failures > 0 ? 1 : 0);
