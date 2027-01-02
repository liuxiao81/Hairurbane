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
const GOOGLE_URLS = [
  'https://clients5.google.com/translate_a/t?client=dict-chrome-ex',
  'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t',
];
const BRAND_TOKEN = '[[[0]]]';
const BRAND_NAME = 'HAIR URBANE';
const LATIN_LANGS = new Set([
  'de', 'es', 'fr', 'it', 'pt', 'nl', 'sv', 'no', 'da', 'fi', 'pl', 'cs', 'sk', 'sl', 'hr', 'ro', 'hu', 'lt', 'lv', 'et',
  'tr', 'az', 'uz', 'id', 'ms', 'tl',
]);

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
  return decode(s).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}
function protectBrand(s) {
  return s.replace(/HAIR URBANE/gi, BRAND_TOKEN);
}
function restoreBrand(s) {
  return s.replace(/\[\[\[0\]\]\]/g, BRAND_NAME);
}
function parseTranslation(data) {
  if (!Array.isArray(data) || !data.length) return '';
  if (typeof data[0] === 'string') return data.join('').trim();
  if (Array.isArray(data[0])) {
    return data[0].map((seg) => (Array.isArray(seg) ? seg[0] || '' : String(seg || ''))).join('').trim();
  }
  return '';
}
function capitalizeFor(lang, source, value) {
  if (!LATIN_LANGS.has(lang) || !/^[A-Z]/.test(source) || !/^[a-zà-öø-ÿ]/.test(value)) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}
const ACCEPTABLE_IDENTICAL = new Set([
  'WhatsApp', 'FAQ', 'info@hairurbane.com', 'Qingdao Kehong Industrial Co., Ltd.',
  'No.31 Haier Road, Qingdao, 266101, China', 'Australia', 'Hybrid', 'Mono', 'Hollywood',
  'Hybrid (6)', 'Mono (3)', 'Bond', 'Lace', 'Skin', 'iLace', 'iSkin', 'CNG0204',
  'Mirage 0406', 'Mirage 0608', '0406V', 'BIO', 'Q6', 'P2-3-8', 'Skin V 0810', 'Versalite',
]);
function isUntranslatable(src) {
  if (ACCEPTABLE_IDENTICAL.has(src)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(src)) return true;
  if (/^(SKU\s+)?(?:iLace|iSkin|CNG0204|Mirage 0406|Mirage 0608|0406V|BIO|Q6|P2-3-8|Versalite|Skin V 0810)(?:\s*\(\d+\))?$/i.test(src)) return true;
  const rest = src
    .replace(/\d+(?:\.\d+)?/g, '')
    .replace(/\b(?:mm|cm|in|cm²|in²)\b/gi, '')
    .replace(/[x×·,./()"'\s\-–—²]/gi, '');
  if (rest === '' && /\d/.test(src)) return true;
  return false;
}
function isBadTranslation(src, tr) {
  if (typeof tr !== 'string' || !tr.trim()) return true;
  if (/HAIR URBANE/i.test(src) && !/HAIR URBANE/i.test(tr)) return true;
  if (normalize(tr) === normalize(src) && !isUntranslatable(src)) return true;
  return false;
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
    let skipTag = null;
    for (const part of main.split(/(<[^>]+>)/g)) {
      if (!part) continue;
      if (part.startsWith('<')) {
        const tag = (part.match(/^<\s*\/?\s*([a-zA-Z0-9:-]+)/) || [])[1];
        const lower = tag ? tag.toLowerCase() : '';
        if (['script', 'style', 'svg', 'template', 'textarea'].includes(lower)) {
          if (/^<\s*\//.test(part)) {
            if (skipTag === lower) skipTag = null;
          } else if (!/\/>\s*$/.test(part)) {
            skipTag = lower;
          }
        }
        continue;
      }
      if (skipTag) continue;
      const t = normalize(part);
      if (t.length < 2 || !/[A-Za-z]{2}/.test(t)) continue;
      if (/^[\d\s.,%#\-/]+$/.test(t)) continue;
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) continue;
      if (/^[\[{]/.test(t)) continue;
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
async function fetchTranslate(text, lang) {
  const protectedText = protectBrand(text);
  for (let attempt = 1; attempt <= 3; attempt++) {
    for (const base of GOOGLE_URLS) {
      try {
        const res = await fetch(`${base}&sl=en&tl=${lang}&q=${encodeURIComponent(protectedText)}`, {
          signal: AbortSignal.timeout(15000),
        });
        if (res.ok) {
          const raw = parseTranslation(await res.json());
          if (raw) return normalize(capitalizeFor(lang, text, restoreBrand(raw)));
        }
      } catch {
        /* try next endpoint / retry */
      }
    }
    await sleep(400 * attempt + Math.floor(Math.random() * 250));
  }
  return text;
}
async function translateOne(text, lang) {
  return fetchTranslate(text, lang);
}
async function translateWithFallback(text, lang) {
  let value = await translateOne(text, lang);
  if (isBadTranslation(text, value)) {
    const lower = protectBrand(text).toLowerCase();
    const alt = await translateOne(lower, lang);
    if (!isBadTranslation(text, alt)) return alt;
  }
  return value;
}
async function translateBatch(texts, lang) {
  const protectedTexts = texts.map(protectBrand);
  const joined = protectedTexts.join(DELIM);
  for (let attempt = 1; attempt <= 3; attempt++) {
    for (const base of GOOGLE_URLS) {
      try {
        const res = await fetch(`${base}&sl=en&tl=${lang}&q=${encodeURIComponent(joined)}`, {
          signal: AbortSignal.timeout(20000),
        });
        if (res.ok) {
          const translated = parseTranslation(await res.json());
          const parts = translated.split(/\s*@@@\s*/);
          if (parts.length === texts.length) {
            return parts.map((p, i) => normalize(capitalizeFor(lang, texts[i], restoreBrand(p))));
          }
        }
      } catch {
        /* try next endpoint / retry */
      }
    }
    await sleep(600 * attempt + Math.floor(Math.random() * 300));
  }
  // fallback: one by one
  const out = [];
  for (const text of texts) {
    out.push(await translateOne(text, lang));
    await sleep(150);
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
  let cleaned = 0;
  for (const key of Object.keys(dict)) {
    const fixed = normalize(dict[key]);
    if (fixed !== dict[key]) {
      dict[key] = fixed;
      cleaned++;
    }
  }
  const missing = sources.filter((s) => !(s in dict) || isBadTranslation(s, dict[s]));
  if (missing.length === 0) {
    if (cleaned) fs.writeFileSync(outFile, JSON.stringify(dict));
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
  let stillBad = 0;
  for (const batch of batches) {
    const tr = await translateBatch(batch, lang);
    for (let i = 0; i < batch.length; i++) {
      const src = batch[i];
      let value = tr[i] || src;
      if (/HAIR URBANE/i.test(src) && !/HAIR URBANE/i.test(value)) {
        value = await translateOne(src, lang);
      }
      if (isBadTranslation(src, value)) {
        value = await translateWithFallback(src, lang);
      }
      if (isBadTranslation(src, value)) {
        if (!(src in dict)) dict[src] = value;
        stillBad++;
      } else {
        dict[src] = value;
      }
    }
    await sleep(200);
  }
  fs.writeFileSync(outFile, JSON.stringify(dict));
  console.log(`[hair-content-i18n] ${lang}: translated ${missing.length} strings (${batches.length} batches, ${cleaned} cleaned, ${stillBad} still untranslated)`);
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
  const CONCURRENCY = Number(process.env.TRANSLATE_CONCURRENCY || 4);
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
