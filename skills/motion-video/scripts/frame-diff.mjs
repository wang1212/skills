#!/usr/bin/env node
// Compare two videos frame by frame with ffmpeg SSIM; report worst frames and optional threshold.
// Usage: node scripts/frame-diff.mjs <a.mp4> <b.mp4> [--threshold 0.9] [--json] [--ffmpeg path]

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const positionals = args.filter((a, i) => !a.startsWith('--') && !['--threshold', '--ffmpeg'].includes(args[i - 1]));
const thresholdArg = opt('--threshold');
const threshold = thresholdArg === null ? null : Number(thresholdArg);
const jsonMode = args.includes('--json');
const ffmpeg = opt('--ffmpeg') || process.env.FFMPEG_PATH || 'ffmpeg';

if (positionals.length < 2 || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/frame-diff.mjs <a.mp4> <b.mp4> [--threshold 0.9] [--json] [--ffmpeg path]');
  process.exit(positionals.length < 2 ? 2 : 0);
}
const a = resolve(positionals[0]);
const b = resolve(positionals[1]);
for (const p of [a, b]) {
  if (!existsSync(p)) {
    console.error('frame-diff: file not found: ' + p);
    process.exit(2);
  }
}

const probe = (file) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', file], { encoding: 'utf8' });
  if (r.status !== 0) return null;
  try {
    const d = JSON.parse(r.stdout);
    const s = d.streams && d.streams[0];
    return { width: s && s.width, height: s && s.height, duration: d.format ? Number(d.format.duration) : null };
  } catch {
    return null;
  }
};
const metaA = probe(a), metaB = probe(b);

const res = spawnSync(ffmpeg, ['-hide_banner', '-nostats', '-i', a, '-i', b, '-lavfi', '[0:v][1:v]ssim=stats_file=-', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 });
if (res.status !== 0) {
  console.error('frame-diff: ffmpeg ssim failed (inputs need the same dimensions).');
  if (res.stderr) console.error(res.stderr.trim().split('\n').slice(-4).join('\n'));
  process.exit(2);
}
const frames = [];
for (const line of (res.stdout || '').split('\n')) {
  const m = line.match(/^n:(\d+).*All:([\d.]+)/);
  if (m) frames.push({ n: Number(m[1]), ssim: Number(m[2]) });
}
if (!frames.length) {
  console.error('frame-diff: no SSIM frames parsed.');
  process.exit(2);
}
let sum = 0, min = Infinity, minFrame = 0, max = -Infinity;
const fps = metaA && metaA.duration ? frames.length / metaA.duration : 0;
for (const f of frames) {
  sum += f.ssim;
  if (f.ssim < min) { min = f.ssim; minFrame = f.n; }
  if (f.ssim > max) max = f.ssim;
}
const mean = sum / frames.length;
const worst = frames.slice().sort((x, y) => x.ssim - y.ssim).slice(0, 5).map((f) => ({
  frame: f.n,
  time: fps ? Number(((f.n - 1) / fps).toFixed(2)) : null,
  ssim: f.ssim,
}));
const out = {
  a,
  b,
  frames: frames.length,
  mean: Number(mean.toFixed(4)),
  min: Number(min.toFixed(4)),
  max: Number(max.toFixed(4)),
  worst,
  threshold,
  pass: threshold === null ? null : min >= threshold,
};
if (jsonMode) {
  console.log(JSON.stringify(out, null, 2));
} else {
  console.log('frame-diff: ' + frames.length + ' frame(s) compared');
  console.log('  mean SSIM ' + out.mean + ', min ' + out.min + ' (frame ' + minFrame + '), max ' + out.max);
  for (const w of worst) console.log('  worst frame ' + w.frame + (w.time !== null ? ' @ ' + w.time + 's' : '') + ': ' + w.ssim);
  if (threshold !== null) console.log('  threshold ' + threshold + ': ' + (out.pass ? 'PASS' : 'FAIL'));
}
if (threshold !== null && !out.pass) process.exitCode = 1;
