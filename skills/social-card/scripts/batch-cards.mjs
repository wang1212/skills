#!/usr/bin/env node
// Fill an HTML template with rows from JSON to produce one file per card.
// Placeholders: {{key}} is HTML-escaped; {{{key}}} is inserted raw.
// Usage: node scripts/batch-cards.mjs <template.html> <data.json> --out-dir <dir> [--slug-key slug]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const positionals = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--out-dir' && args[i - 1] !== '--slug-key');
const outDirArg = opt('--out-dir');
const slugKey = opt('--slug-key', 'slug');

if (positionals.length < 2 || !outDirArg || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/batch-cards.mjs <template.html> <data.json> --out-dir <dir> [--slug-key slug]');
  process.exit(positionals.length < 2 ? 2 : 0);
}

const templatePath = resolve(positionals[0]);
const dataPath = resolve(positionals[1]);
if (!existsSync(templatePath)) {
  console.error('batch-cards: template not found: ' + templatePath);
  process.exit(2);
}
if (!existsSync(dataPath)) {
  console.error('batch-cards: data not found: ' + dataPath);
  process.exit(2);
}

const template = readFileSync(templatePath, 'utf8');
const parsed = JSON.parse(readFileSync(dataPath, 'utf8'));
const items = Array.isArray(parsed) ? parsed : Array.isArray(parsed.items) ? parsed.items : null;
if (!items || !items.length) {
  console.error('batch-cards: data must be an array or { "items": [...] }.');
  process.exit(2);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getValue(item, path) {
  return String(path).split('.').reduce((cur, key) => (cur == null ? undefined : cur[key]), item);
}

function renderItem(item) {
  let html = template.replace(/\{\{\{\s*([\w.]+)\s*\}\}\}/g, (_, key) => {
    const v = getValue(item, key);
    return v === undefined || v === null ? '' : String(v);
  });
  html = html.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, key) => {
    const v = getValue(item, key);
    return v === undefined || v === null ? '' : escapeHtml(v);
  });
  return html;
}

const outDir = resolve(outDirArg);
mkdirSync(outDir, { recursive: true });
const used = new Set();
let written = 0;
items.forEach((item, index) => {
  let slug = getValue(item, slugKey);
  if (!slug) slug = 'card-' + String(index + 1).padStart(2, '0');
  slug = String(slug).trim().replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || ('card-' + (index + 1));
  let filename = slug + '.html';
  let n = 2;
  while (used.has(filename)) filename = slug + '-' + n++ + '.html';
  used.add(filename);
  writeFileSync(join(outDir, filename), renderItem(item));
  written++;
});
console.log('batch-cards: ' + written + ' file(s) written to ' + outDir);
