#!/usr/bin/env node
/**
 * Generates machine-translated visible-content dictionaries for HAIR URBANE
 * localized pages from the built English dist/ HTML.
 *
 * Output: src/i18n/hair-content/<lang>.json  ({ "English text": "translation" })
 * Run after `npm run build` (needs dist/) and before committing the dictionaries.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT_DIR = path.join(ROOT, 'src/i18n/hair-content');
const LANGS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/site/i18n-config.json'), 'utf8'));
const TARGET_LANGS = Object.keys(LANGS).filter((l) => l !== 'en');
const SKIP_DIRS = new Set([
  ...Object.keys(LANGS),
  'keystatic', 'admin', 'login', 'register', 'cart', 'checkout', 'order-confirmation', 'account', 'api', 'internal',
]);
const BATCH_CHARS = 3400;
const BATCH_ITEMS = 40;
const DELIM = '\n@@@\n';
const GOOGLE_URL = 'https://translate.googleapis.com/translate_a/single';

function decode(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}
function normalize(s) {
  return decode(s).replace(/\s+/g, ' ').trim();
}
function walkRootPages(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walkRootPages(p));
    else if (entry.name === 'index.html' || entry.name === '404.html') out.push(p);
  }
  return out;
}
function extractStrings() {
  const strings = new Set();
  for (const f of walkRootPages(DIST)) {
    const html = fs.readFileSync(f, 'utf8');
    const main = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) || [])[1] || '';
    for (const part of main.split(/(<[^>]+>)/g)) {
      if (!part || part.startsWith('<')) continue;
      const t = normalize(part);
      if (t.length < 2 || !/[A-Za-z]{2}/.test(t)) continue;
      if (/^[\d\s.,%#\-/]+$/.test(t)) continue;
      strings.add(t);
    }
    const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1];
    if (title) {
      const t = normalize(title);
      if (t) strings.add(t);
    }
    const desc = (html.match(/<meta name="description" content="([^"]*)"/i) || [])[1];
    if (desc) {
      const t = normalize(desc);
      if (t) strings.add(t);
    }
  }
  return [...strings];
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
async function translateBatch(texts, lang) {
  const joined = texts.join(DELIM);
  const url = `${GOOGLE_URL}?client=gtx&sl=en&tl=${lang}&dt=t&q=${encodeURIComponent(joined)}`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      const data = await res.json();
      if (Array.isArray(data) && data[0]) {
        const translated = data[0].map((seg) => seg[0]).join('').trim();
        const parts = translated.split(/\s*@@@\s*/);
        if (parts.length === texts.length) return parts;
      }
    } catch {
      /* retry */
    }
    await sleep(700 * attempt);
  }
  // fallback: one by one
  const out = [];
  for (const text of texts) {
    let t = text;
    try {
      const res = await fetch(`${GOOGLE_URL}?client=gtx&sl=en&tl=${lang}&dt=t&q=${encodeURIComponent(text)}`, {
        signal: AbortSignal.timeout(15000),
      });
      const data = await res.json();
      if (Array.isArray(data) && data[0]) t = data[0].map((seg) => seg[0]).join('').trim() || text;
    } catch {
      /* keep English */
    }
    out.push(t);
    await sleep(180);
  }
  return out;
}

async function processLang(lang, sources) {
  const outFile = path.join(OUT_DIR, `${lang}.json`);
  let dict = {};
  if (fs.existsSync(outFile)) {
    try {
      dict = JSON.parse(fs.readFileSync(outFile, 'utf8'));
    } catch {
      dict = {};
    }
  }
  const missing = sources.filter((s) => !(s in dict));
  if (missing.length === 0) {
    console.log(`[hair-content-i18n] ${lang}: cached (${Object.keys(dict).length})`);
    return 0;
  }
  const batches = [];
  let cur = [];
  let curChars = 0;
  for (const s of missing) {
    if (cur.length && (curChars + s.length + DELIM.length > BATCH_CHARS || cur.length >= BATCH_ITEMS)) {
      batches.push(cur);
      cur = [];
      curChars = 0;
    }
    cur.push(s);
    curChars += s.length + DELIM.length;
  }
  if (cur.length) batches.push(cur);
  for (const batch of batches) {
    const tr = await translateBatch(batch, lang);
    batch.forEach((src, i) => {
      dict[src] = tr[i] || src;
    });
    await sleep(80);
  }
  fs.writeFileSync(outFile, JSON.stringify(dict));
  console.log(`[hair-content-i18n] ${lang}: translated ${missing.length} strings (${batches.length} batches)`);
  return missing.length;
}

async function main() {
  if (!fs.existsSync(DIST)) {
    console.error('[hair-content-i18n] dist/ not found; run npm run build first.');
    process.exit(1);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const sources = extractStrings();
  console.log(`[hair-content-i18n] ${sources.length} unique English strings, ${TARGET_LANGS.length} target languages`);
  const CONCURRENCY = Number(process.env.TRANSLATE_CONCURRENCY || 8);
  let next = 0;
  let completed = 0;
  async function worker() {
    while (next < TARGET_LANGS.length) {
      const lang = TARGET_LANGS[next++];
      const n = await processLang(lang, sources);
      if (n > 0) completed++;
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, TARGET_LANGS.length) }, () => worker()));
  console.log(`[hair-content-i18n] done; ${completed} languages updated`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
