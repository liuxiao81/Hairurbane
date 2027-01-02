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
  'keystatic', 'admin', 'login', 'register', 'checkout', 'order-confirmation', 'account', 'api', 'internal',
]);
const BATCH_CHARS = 3400;
const BATCH_ITEMS = 40;
const DELIM = '\n@@@\n';
const GOOGLE_URLS = [
  'https://clients5.google.com/translate_a/t?client=dict-chrome-ex',
  'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t',
];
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
function protectText(s) {
  const tokens = [];
  let out = s.replace(/HAIR URBANE/gi, () => {
    tokens.push(BRAND_NAME);
    return `[[[${tokens.length}]]]`;
  });
  out = out.replace(/\{[A-Za-z0-9_]+\}/g, (token) => {
    tokens.push(token);
    return `[[[${tokens.length}]]]`;
  });
  return { text: out, tokens };
}
function restoreTokens(s, tokens) {
  return s.replace(/\[+\s*(\d+)\s*\]+/g, (all, n) => {
    const idx = Number(n) - 1;
    return idx >= 0 && idx < tokens.length ? tokens[idx] : all;
  });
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
  const tokens = src.match(/\{[A-Za-z0-9_]+\}/g) || [];
  if (tokens.some((token) => !tr.includes(token))) return true;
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
function isTranslatableText(t) {
  if (t.length < 2 || !/[A-Za-z]{2}/.test(t)) return false;
  if (/^[\d\s.,%#\-/]+$/.test(t)) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return false;
  if (/^\[/.test(t)) return false;
  if (/^\{\s*"/.test(t)) return false;
  if (/^(?:https?:|mailto:|tel:)/i.test(t)) return false;
  if (/^\/(?:products|collections|guides|news|about|contact|faq|en|[a-z]{2})\//.test(t)) return false;
  if (/^[a-z]{2}$/.test(t)) return false;
  if (/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(t)) return false;
  return true;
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
      if (isTranslatableText(t)) strings.add(t);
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
    const stripped = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
    const attrRe = /\b(alt|placeholder|aria-label|title)="([^"]*)"/g;
    let am;
    while ((am = attrRe.exec(stripped))) {
      const t = normalize(am[2]);
      if (isTranslatableText(t)) strings.add(t);
    }
    const htRe = /\bht\(\s*(['"])((?:\\.|(?!\1)[^\\])*)\1\s*\)/g;
    let hm;
    while ((hm = htRe.exec(html))) {
      const t = normalize(hm[2].replace(/\\(['"\\])/g, '$1'));
      if (isTranslatableText(t)) strings.add(t);
    }
    const jsonRe = /<script\b[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/gi;
    let jm;
    const addJson = (v) => {
      if (typeof v === 'string') {
        const t = normalize(v);
        if (isTranslatableText(t)) strings.add(t);
      } else if (Array.isArray(v)) v.forEach(addJson);
      else if (v && typeof v === 'object') Object.values(v).forEach(addJson);
    };
    while ((jm = jsonRe.exec(html))) {
      try {
        addJson(JSON.parse(jm[1]));
      } catch {
        /* ignore malformed JSON */
      }
    }
    const ldRe = /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
    let lm;
    const ldFields = new Set(['name', 'description', 'headline', 'text']);
    const addLd = (v) => {
      if (Array.isArray(v)) v.forEach(addLd);
      else if (v && typeof v === 'object') {
        for (const [k, val] of Object.entries(v)) {
          if (typeof val === 'string' && ldFields.has(k)) {
            const t = normalize(val);
            if (isTranslatableText(t)) strings.add(t);
          } else if (val && typeof val === 'object') addLd(val);
        }
      }
    };
    while ((lm = ldRe.exec(html))) {
      try {
        addLd(JSON.parse(lm[1]));
      } catch {
        /* ignore malformed JSON-LD */
      }
    }
  }
  return [...strings];
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
async function fetchTranslate(text, lang) {
  const { text: protectedText, tokens } = protectText(text);
  for (let attempt = 1; attempt <= 3; attempt++) {
    for (const base of GOOGLE_URLS) {
      try {
        const res = await fetch(`${base}&sl=en&tl=${lang}&q=${encodeURIComponent(protectedText)}`, {
          signal: AbortSignal.timeout(15000),
        });
        if (res.ok) {
          const raw = parseTranslation(await res.json());
          if (raw) return normalize(capitalizeFor(lang, text, restoreTokens(raw, tokens)));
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
    const alt = await translateOne(text.toLowerCase(), lang);
    if (!isBadTranslation(text, alt)) return alt;
  }
  return value;
}
async function translateBatch(texts, lang) {
  const protectedTexts = texts.map((t) => protectText(t));
  const joined = protectedTexts.map((p) => p.text).join(DELIM);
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
            return parts.map((p, i) =>
              normalize(capitalizeFor(lang, texts[i], restoreTokens(p, protectedTexts[i].tokens)))
            );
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
