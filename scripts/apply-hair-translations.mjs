#!/usr/bin/env node
/**
 * Applies pre-generated machine-translation dictionaries
 * (src/i18n/hair-content/<lang>.json) to localized HTML pages in dist/.
 * Only touches localized routes (dist/<lang>/...), never the English root pages.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const DICT_DIR = path.join(ROOT, 'src/i18n/hair-content');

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
function escapeText(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeAttr(s) {
  return escapeText(s).replace(/"/g, '&quot;');
}
function trLookup(dict, norm) {
  const tr = dict[norm];
  if (!tr) return '';
  if (/HAIR URBANE/i.test(norm) && !/HAIR URBANE/i.test(tr)) return '';
  return tr;
}
function translateMain(html, dict) {
  const m = html.match(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i);
  if (!m) return { html, count: 0 };
  let count = 0;
  const parts = m[2].split(/(<[^>]+>)/g);
  const out = [];
  let skipTag = null;
  for (const part of parts) {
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
      out.push(part);
      continue;
    }
    if (skipTag) {
      out.push(part);
      continue;
    }
    const norm = normalize(part);
    if (norm && trLookup(dict, norm)) {
      const lead = part.match(/^\s*/)[0];
      const trail = part.match(/\s*$/)[0];
      out.push(lead + escapeText(trLookup(dict, norm)) + trail);
      count++;
    } else {
      out.push(part);
    }
  }
  return { html: html.slice(0, m.index) + m[1] + out.join('') + m[3] + html.slice(m.index + m[0].length), count };
}
function clipDescription(s) {
  if (s.length <= 160) return s;
  const cut = s.slice(0, 159);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 100 ? cut.slice(0, lastSpace) : cut) + '…';
}
function translateHead(html, dict) {
  let count = 0;
  html = html.replace(/(<title[^>]*>)([\s\S]*?)(<\/title>)/i, (all, open, text, close) => {
    const norm = normalize(text);
    if (norm && trLookup(dict, norm)) {
      count++;
      return open + escapeText(trLookup(dict, norm)) + close;
    }
    return all;
  });
  html = html.replace(
    /<meta\b[^>]*(?:name|property)="(description|og:title|og:description|twitter:title|twitter:description)"[^>]*>/gi,
    (tag) => {
      const tm = tag.match(/content="([^"]*)"/i);
      if (!tm) return tag;
      const norm = normalize(tm[1]);
      if (norm && trLookup(dict, norm)) {
        count++;
        const metaKey = tag.match(/(?:name|property)="([^"]+)"/i)?.[1] || '';
        const value = metaKey === 'description' || metaKey === 'og:description' || metaKey === 'twitter:description'
          ? clipDescription(trLookup(dict, norm))
          : trLookup(dict, norm);
        return tag.replace(/content="[^"]*"/i, `content="${escapeAttr(value)}"`);
      }
      return tag;
    }
  );
  let outHtml = '';
  let last = 0;
  const blockRe = /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi;
  let bm;
  const applySegment = (seg) => {
    const r = translateAttrs(seg, dict);
    count += r.count;
    return r.html;
  };
  while ((bm = blockRe.exec(html))) {
    outHtml += applySegment(html.slice(last, bm.index));
    outHtml += bm[0];
    last = bm.index + bm[0].length;
  }
  outHtml += applySegment(html.slice(last));
  html = outHtml;
  return { html, count };
}
function translateAttrs(html, dict) {
  let c = 0;
  html = html.replace(/\b(alt|placeholder|aria-label|title)="([^"]*)"/g, (all, attr, val) => {
    const norm = normalize(val);
    if (norm) {
      const tr = trLookup(dict, norm);
      if (tr) {
        c++;
        return `${attr}="${escapeAttr(tr)}"`;
      }
    }
    return all;
  });
  return { html, count: c };
}
const LD_TEXT_FIELDS = new Set(['name', 'description', 'headline', 'text']);
function translateJsonLd(html, dict) {
  let count = 0;
  html = html.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/gi, (all, open, body, close) => {
    let data;
    try {
      data = JSON.parse(body);
    } catch {
      return all;
    }
    const walk = (v) => {
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === 'object') {
        for (const [k, val] of Object.entries(v)) {
          if (typeof val === 'string' && LD_TEXT_FIELDS.has(k)) {
            const norm = normalize(val);
            const tr = norm ? trLookup(dict, norm) : '';
            if (tr) {
              v[k] = tr;
              count++;
            }
          } else if (val && typeof val === 'object') {
            v[k] = walk(val);
          }
        }
      }
      return v;
    };
    const next = walk(data);
    const json = JSON.stringify(next).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return open + json + close;
  });
  return { html, count };
}
function injectHtMap(html, dict) {
  const keys = new Set();
  const re = /\bht\(\s*(['"])((?:\\.|(?!\1)[^\\])*)\1\s*\)/g;
  let m;
  while ((m = re.exec(html))) {
    const key = normalize(m[2].replace(/\\(['"\\])/g, '$1'));
    if (key) keys.add(key);
  }
  if (!keys.size) return { html, injected: 0 };
  const map = {};
  for (const k of keys) {
    const tr = trLookup(dict, k);
    if (tr) map[k] = tr;
  }
  const jsonRe = /<script\b[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/gi;
  let jm;
  const addString = (value) => {
    if (typeof value !== 'string') return;
    const k = normalize(value);
    if (!k || Object.prototype.hasOwnProperty.call(map, k)) return;
    const tr = trLookup(dict, k);
    if (tr) map[k] = tr;
  };
  const visit = (v) => {
    if (typeof v === 'string') addString(v);
    else if (Array.isArray(v)) v.forEach(visit);
    else if (v && typeof v === 'object') Object.values(v).forEach(visit);
  };
  while ((jm = jsonRe.exec(html))) {
    try {
      visit(JSON.parse(jm[1]));
    } catch {
      /* ignore malformed JSON block */
    }
  }
  const n = Object.keys(map).length;
  if (!n) return { html, injected: 0 };
  const json = JSON.stringify(map).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const script = `<script>window.__hairT=(function(){var m=${json};return function(s){return Object.prototype.hasOwnProperty.call(m,s)?m[s]:s};})();</script>`;
  if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, script + '</head>');
  else html = script + html;
  return { html, injected: n };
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

if (!fs.existsSync(DIST)) {
  console.error('[hair-i18n] dist/ not found');
  process.exit(1);
}
if (!fs.existsSync(DICT_DIR)) {
  console.log('[hair-i18n] no dictionaries found; skipping');
  process.exit(0);
}
const langFiles = fs.readdirSync(DICT_DIR).filter((f) => /^[a-z]{2}\.json$/.test(f));
let totalPages = 0;
let totalStrings = 0;
for (const file of langFiles) {
  const lang = file.slice(0, -5);
  const langDir = path.join(DIST, lang);
  if (!fs.existsSync(langDir)) continue;
  let dict;
  try {
    dict = JSON.parse(fs.readFileSync(path.join(DICT_DIR, file), 'utf8'));
  } catch {
    continue;
  }
  let pages = 0;
  let strings = 0;
  for (const f of walkHtml(langDir)) {
    let html = fs.readFileSync(f, 'utf8');
    const head = translateHead(html, dict);
    html = head.html;
    const main = translateMain(html, dict);
    html = main.html;
    const ld = translateJsonLd(html, dict);
    html = ld.html;
    const jsMap = injectHtMap(html, dict);
    html = jsMap.html;
    if (head.count + main.count + ld.count + jsMap.injected > 0) {
      fs.writeFileSync(f, html);
      pages++;
      strings += head.count + main.count + ld.count + jsMap.injected;
    }
  }
  totalPages += pages;
  totalStrings += strings;
  console.log(`[hair-i18n] ${lang}: ${pages} pages, ${strings} strings`);
}
console.log(`[hair-i18n] done: ${totalPages} localized pages updated (${totalStrings} strings)`);
