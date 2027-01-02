#!/usr/bin/env node
/**
 * Uploads public/images/** and public/files/** (if present) to the R2 bucket
 * `hairurbane-assets` using Wrangler. Designed for CI (CLOUDFLARE_API_TOKEN +
 * CLOUDFLARE_ACCOUNT_ID in env).
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BUCKET = process.env.ASSETS_R2_BUCKET || 'hairurbane-assets';
const NPX = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const CONCURRENCY = Number(process.env.R2_UPLOAD_CONCURRENCY || 5);
const ATTEMPTS = Number(process.env.R2_UPLOAD_ATTEMPTS || 4);

const MIME = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

function walk(dir) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walk(full));
    else out.push(full);
  }
  return out;
}

const files = [];
for (const sub of ['images', 'files']) {
  for (const file of walk(path.join(ROOT, 'public', sub))) {
    const rel = path.relative(path.join(ROOT, 'public'), file).split(path.sep).join('/');
    files.push({ file, key: rel });
  }
}

if (files.length === 0) {
  console.log('[upload-assets-r2] No assets found.');
  process.exit(0);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function putOnce(entry) {
  return new Promise((resolve) => {
    const ext = path.extname(entry.file).toLowerCase();
    const args = [
      'wrangler',
      'r2',
      'object',
      'put',
      `${BUCKET}/${entry.key}`,
      '--file',
      entry.file,
      '--remote',
      '--force',
      '--cache-control',
      'public, max-age=31536000, immutable',
    ];
    if (MIME[ext]) args.push('--content-type', MIME[ext]);
    const child = spawn(NPX, args, {
      cwd: ROOT,
      shell: process.platform === 'win32',
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    });
    let output = '';
    child.stdout.on('data', (d) => (output += d));
    child.stderr.on('data', (d) => (output += d));
    child.on('close', (code) => resolve({ ok: code === 0, entry, output }));
  });
}

async function putOne(entry) {
  let last;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    last = await putOnce(entry);
    if (last.ok) return last;
    if (attempt < ATTEMPTS) {
      console.warn(`[upload-assets-r2] retry ${attempt}/${ATTEMPTS - 1} ${entry.key}: ${last.output.slice(-200).replace(/\s+/g, ' ')}`);
      await sleep(1000 * attempt + Math.floor(Math.random() * 800));
    }
  }
  return last;
}

let next = 0;
let uploaded = 0;
const failures = [];
async function worker() {
  while (next < files.length) {
    const entry = files[next++];
    const res = await putOne(entry);
    if (res.ok) {
      uploaded++;
      if (uploaded % 20 === 0 || uploaded === files.length) {
        console.log(`[upload-assets-r2] uploaded ${uploaded}/${files.length}`);
      }
    } else {
      failures.push(res);
      console.error(`[upload-assets-r2] FAILED ${entry.key}: ${res.output.slice(-400)}`);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, files.length) }, () => worker()));
console.log(`[upload-assets-r2] done: ${uploaded} uploaded, ${failures.length} failed`);
if (failures.length > 0) process.exit(1);
