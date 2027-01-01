#!/usr/bin/env node
/**
 * Rewrites local asset URLs in the built site to the R2 public custom domain.
 * Usage: ASSETS_BASE_URL=https://assets.hairurbane.com node scripts/rewrite-assets-cdn.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const BASE = (process.env.ASSETS_BASE_URL || 'https://assets.hairurbane.com').replace(/\/+$/, '');
const SITE_ORIGIN = 'https://hairurbane.com';

function walk(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walk(full));
    else out.push(full);
  }
  return out;
}

if (!fs.existsSync(DIST)) {
  console.error('[assets-cdn] dist/ not found — run astro build first.');
  process.exit(1);
}

const TEXT_EXT = new Set(['.html', '.xml', '.json', '.txt', '.js', '.css', '.md']);
let changed = 0;
let urls = 0;

for (const file of walk(DIST)) {
  if (!TEXT_EXT.has(path.extname(file).toLowerCase())) continue;
  let content = fs.readFileSync(file, 'utf8');
  const before = content;
  // First normalize any absolute hairurbane.com asset URLs, then local root URLs.
  content = content.replace(new RegExp(`https?://hairurbane\\.com/(images|files)/`, 'g'), `${BASE}/$1/`);
  content = content.replace(/(^|[^A-Za-z0-9:.])\/(images|files)\//g, `$1${BASE}/$2/`);
  if (content !== before) {
    const matches = content.match(new RegExp(`${BASE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/(images|files)/`, 'g'));
    urls += matches ? matches.length : 0;
    fs.writeFileSync(file, content, 'utf8');
    changed++;
  }
}

console.log(`[assets-cdn] rewrote ${urls} asset URLs in ${changed} files -> ${BASE}`);
