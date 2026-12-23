#!/usr/bin/env node
// Turn a brand token JSON file into CSS custom properties.
// Usage: node scripts/tokens.mjs <brand.json> [-o tokens.css]
// Schema: { colors?, fonts?, space?, radius?, shadows? } — values are strings or numbers (space/radius numbers become px).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const targetArg = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '-o');

if (!targetArg || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/tokens.mjs <brand.json> [-o tokens.css]');
  process.exit(targetArg ? 0 : 2);
}
const target = resolve(targetArg);
if (!existsSync(target)) {
  console.error('tokens: file not found: ' + target);
  process.exit(2);
}

const brand = JSON.parse(readFileSync(target, 'utf8'));
const groups = {
  colors: 'color',
  fonts: 'font',
  space: 'space',
  radius: 'radius',
  shadows: 'shadow',
};
const lines = [':root {'];
let count = 0;
for (const [group, prefix] of Object.entries(groups)) {
  const values = brand[group];
  if (!values || typeof values !== 'object') continue;
  for (const [key, raw] of Object.entries(values)) {
    if (raw === null || raw === undefined) continue;
    const name = String(key).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (!name) continue;
    let value = raw;
    if ((group === 'space' || group === 'radius') && typeof raw === 'number') value = raw + 'px';
    lines.push('  --' + prefix + '-' + name + ': ' + value + ';');
    count++;
  }
}
lines.push('}');
const css = lines.join('\n') + '\n';
const outArg = opt('-o');
if (outArg) {
  const out = resolve(outArg);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, css);
  console.log('tokens: ' + out + ' (' + count + ' variable(s))');
} else {
  process.stdout.write(css);
}
