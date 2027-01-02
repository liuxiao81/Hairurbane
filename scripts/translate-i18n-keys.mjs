#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const CONFIG_PATH = path.join(ROOT, 'src/data/site/i18n-config.json');
const CACHE_FILE = path.join(ROOT, '.cache', 'i18n-translate-cache.json');
const HASH_FILE = path.join(ROOT, '.cache', 'i18n-source-hashes.json');
const GOOGLE_URLS = [
  'https://clients5.google.com/translate_a/t?client=dict-chrome-ex',
  'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t',
];
const BRAND_TOKEN = '[[[0]]]';
const BRAND_NAME = 'HAIR URBANE';
const LATIN_LANGS = new Set([
  'de', 'pt', 'fr', 'es', 'it', 'pl', 'nl', 'sv', 'no', 'fi', 'da', 'tr', 'id', 'cs', 'hr', 'hu', 'ro', 'sk', 'sl',
  'lt', 'lv', 'et', 'ms', 'tl', 'uz', 'az',
]);
const RATE_MS = 120;
const DRY_RUN = process.argv.includes('--dry-run');
const EXACT_SKIP = new Set(['ISO', 'CE', 'FAQ', 'TLDR', 'OEM', 'ODM', 'PVC', 'WhatsApp', 'HAIR URBANE']);

let cache = {};
let hashes = {};
let apiCalls = 0;
let cacheHits = 0;

function loadJson(file, fallback) {
  try {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    /* ignore */
  }
  return fallback;
}
function loadCache() {
  cache = loadJson(CACHE_FILE, {});
  hashes = loadJson(HASH_FILE, {});
  fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
}
function saveCache() {
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
}
function hashSource(s) {
  return crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 16);
}
function shouldTranslate(value) {
  if (typeof value !== 'string') return false;
  const v = value.trim();
  if (!v || v.length < 3) return false;
  if (/^\d+[\d,.+-]*$/.test(v)) return false;
  if (EXACT_SKIP.has(v)) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return false;
  if (!/[a-zA-Z]{3,}/.test(v)) return false;
  return true;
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
function decodeHtml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'");
}
function formatResult(source, raw, lang) {
  let out = decodeHtml(restoreBrand(raw));
  if (/^[A-Z]/.test(source) && LATIN_LANGS.has(lang) && /^[a-zà-öø-ÿ]/.test(out)) {
    out = out.charAt(0).toUpperCase() + out.slice(1);
  }
  return out.trim();
}
async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
async function translateOnce(text, lang) {
  const protectedText = protectBrand(text);
  for (let attempt = 1; attempt <= 3; attempt++) {
    for (const base of GOOGLE_URLS) {
      try {
        const res = await fetch(`${base}&sl=en&tl=${lang}&q=${encodeURIComponent(protectedText)}`, {
          signal: AbortSignal.timeout(12000),
        });
        if (res.ok) {
          const raw = parseTranslation(await res.json());
          if (raw) return formatResult(text, raw, lang);
        }
      } catch {
        /* try next endpoint / retry */
      }
    }
    await sleep(350 * attempt + Math.floor(Math.random() * 200));
  }
  return text;
}
async function translateText(text, lang) {
  const ck = `${lang}::${text}`;
  if (cache[ck]) {
    cacheHits++;
    return cache[ck];
  }
  if (DRY_RUN) return text;
  let result = await translateOnce(text, lang);
  if (result.trim() === text.trim()) {
    const alt = await translateOnce(text.toLowerCase(), lang);
    if (alt.trim() !== text.trim()) result = formatResult(text, alt, lang);
  }
  apiCalls++;
  cache[ck] = result;
  return result;
}

async function main() {
  loadCache();
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const enKeys = Object.keys(config.en);
  const langs = Object.keys(config).filter((l) => l !== 'en');

  const changedKeys = new Set();
  const nextHashes = {};
  for (const key of enKeys) {
    const h = hashSource(config.en[key]);
    nextHashes[key] = h;
    if (hashes[key] && hashes[key] !== h) changedKeys.add(key);
  }
  if (changedKeys.size) console.log(`[i18n-keys] English source changed for ${changedKeys.size} keys: ${[...changedKeys].join(', ')}`);

  let translated = 0;
  let skipped = 0;

  for (const lang of langs) {
    let langTranslated = 0;
    for (const key of enKeys) {
      if (!shouldTranslate(config.en[key])) {
        skipped++;
        continue;
      }
      const enVal = config.en[key];
      const langVal = config[lang][key];
      const force = changedKeys.has(key);
      if (!force && langVal && langVal !== enVal) continue;

      const translatedVal = await translateText(enVal, lang);
      await sleep(RATE_MS);

      if (translatedVal !== enVal) {
        config[lang][key] = translatedVal;
        langTranslated++;
        translated++;
      } else {
        skipped++;
      }
    }
    if (langTranslated > 0) {
      fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');
      saveCache();
    }
    console.log(`[i18n-keys] ${lang}: ${langTranslated} keys translated`);
  }
  if (!DRY_RUN) {
    fs.writeFileSync(HASH_FILE, JSON.stringify(nextHashes, null, 2), 'utf8');
    saveCache();
  }

  console.log(`[i18n-keys] done: translated=${translated}, skipped=${skipped}, apiCalls=${apiCalls}, cacheHits=${cacheHits}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
