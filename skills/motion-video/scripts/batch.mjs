#!/usr/bin/env node
// Batch render jobs from a JSON manifest. Each job runs scripts/render.mjs.
// Supports per-job variants (width/height/format/audio/...) for multi-aspect output.
// Usage: node scripts/batch.mjs <jobs.json> [--out-dir <dir>] [--dry-run]

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const manifestArg = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--out-dir');
const dryRun = args.includes('--dry-run');
const outDirArg = opt('--out-dir');

if (!manifestArg || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/batch.mjs <jobs.json> [--out-dir <dir>] [--dry-run]');
  console.error('Manifest: { defaults?: {...}, jobs: [{ html, out?, audio?, format?, variants?: [{...}] }] }');
  process.exit(manifestArg ? 0 : 2);
}

const manifestPath = resolve(manifestArg);
if (!existsSync(manifestPath)) {
  console.error('batch: file not found: ' + manifestPath);
  process.exit(2);
}
const baseDir = dirname(manifestPath);
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const defaults = manifest.defaults || {};
const jobs = Array.isArray(manifest.jobs) ? manifest.jobs : [];
if (!jobs.length) {
  console.error('batch: manifest needs a non-empty "jobs" array.');
  process.exit(2);
}
const outDir = outDirArg ? resolve(outDirArg) : null;

const scriptDir = dirname(fileURLToPath(import.meta.url));
const renderScript = join(scriptDir, 'render.mjs');

const FLAGS = {
  alpha: '--alpha',
  png: '--png',
  check: '--check',
};
const OPTS = {
  format: '--format',
  motionBlur: '--motion-blur',
  width: '--width',
  height: '--height',
  fps: '--fps',
  duration: '--duration',
  crf: '--crf',
  audio: '--audio',
  voice: '--voice',
  bgm: '--bgm',
  bgmVolume: '--bgm-volume',
  poster: '--poster',
  posterAt: '--poster-at',
  cover: '--cover',
  coverAt: '--cover-at',
  samples: '--samples',
  at: '--at',
  atDir: '--at-dir',
  ffmpeg: '--ffmpeg',
  chrome: '--chrome',
};
const PATH_OPTS = new Set(['audio', 'voice', 'bgm', 'poster', 'cover', 'samples', 'atDir']);

function resolvePath(p) {
  return isAbsolute(String(p)) ? String(p) : resolve(baseDir, String(p));
}

function buildJob(job, variant, index) {
  const cfg = { ...defaults, ...job, ...(variant || {}) };
  delete cfg.variants;
  if (!cfg.html) throw new Error('job ' + (index + 1) + ' is missing "html"');
  const html = resolvePath(cfg.html);
  if (!existsSync(html)) throw new Error('html not found: ' + html);
  const format = String(cfg.format || 'mp4').toLowerCase();
  let out = cfg.out;
  if (out) {
    out = resolvePath(out);
  } else {
    if (!outDir) throw new Error('job ' + (index + 1) + ' needs "out" or --out-dir');
    out = join(outDir, cfg.name ? cfg.name + '.' + format : html.split(/[\\/]/).pop().replace(/\.html?$/i, '') + '.' + format);
  }
  mkdirSync(dirname(out), { recursive: true });
  const cli = [renderScript, html, '-o', out];
  for (const [key, flag] of Object.entries(FLAGS)) {
    if (cfg[key]) cli.push(flag);
  }
  for (const [key, flag] of Object.entries(OPTS)) {
    if (cfg[key] === undefined || cfg[key] === null || cfg[key] === false) continue;
    const value = PATH_OPTS.has(key) ? resolvePath(cfg[key]) : String(cfg[key]);
    cli.push(flag, value);
  }
  return { cli, out };
}

const expanded = [];
jobs.forEach((job, i) => {
  const variants = Array.isArray(job.variants) && job.variants.length ? job.variants : [null];
  variants.forEach((variant, vi) => {
    try {
      expanded.push(buildJob(job, variant, expanded.length));
    } catch (e) {
      console.error('batch: ' + e.message);
      process.exit(2);
    }
  });
});

console.log('batch: ' + expanded.length + ' job(s)' + (dryRun ? ' (dry run)' : ''));
let failed = 0;
for (let i = 0; i < expanded.length; i++) {
  const job = expanded[i];
  console.log('batch: [' + (i + 1) + '/' + expanded.length + '] ' + job.out);
  if (dryRun) {
    console.log('  node ' + job.cli.map((v) => (/\s/.test(v) ? JSON.stringify(v) : v)).join(' '));
    continue;
  }
  const res = spawnSync(process.execPath, job.cli, { stdio: 'inherit' });
  if (res.status !== 0) {
    failed++;
    console.error('batch: job failed (' + res.status + '): ' + job.out);
  }
}
if (failed) {
  console.error('batch: ' + failed + '/' + expanded.length + ' job(s) failed.');
  process.exit(1);
}
console.log('batch: all ' + expanded.length + ' job(s) done.');
