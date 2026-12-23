#!/usr/bin/env node
// Low-level reference-video analysis: palette, brightness, motion intensity and cut timing.
// Uses ffmpeg raw RGB sampling; no external services.
// Usage: node scripts/video-analyze.mjs <video> [--samples 24] [--json] [-o report.json] [--ffmpeg path]

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const targetArg = args.find((a, i) => !a.startsWith('--') && !['--samples', '-o', '--ffmpeg'].includes(args[i - 1]));
const jsonMode = args.includes('--json');
const outArg = opt('-o');
const samples = Math.max(6, Math.min(60, parseInt(opt('--samples', '24'), 10) || 24));
const ffmpeg = opt('--ffmpeg') || process.env.FFMPEG_PATH || 'ffmpeg';

if (!targetArg || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/video-analyze.mjs <video> [--samples 24] [--json] [-o report.json] [--ffmpeg path]');
  process.exit(targetArg ? 0 : 2);
}
const target = resolve(targetArg);
if (!existsSync(target)) {
  console.error('video-analyze: file not found: ' + target);
  process.exit(2);
}

const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', target], { encoding: 'utf8' });
if (probe.status !== 0) {
  console.error('video-analyze: ffprobe failed.');
  process.exit(2);
}
let info;
try { info = JSON.parse(probe.stdout); } catch { info = null; }
const stream = info && info.streams && info.streams[0];
const duration = info && info.format ? Number(info.format.duration) : 0;
if (!stream || !(duration > 0)) {
  console.error('video-analyze: could not read video metadata.');
  process.exit(2);
}
const width = Number(stream.width), height = Number(stream.height);
const fpsParts = String(stream.r_frame_rate || '30/1').split('/').map(Number);
const fps = fpsParts.length === 2 && fpsParts[1] ? fpsParts[0] / fpsParts[1] : (fpsParts[0] || 30);
const sw = 160;
const sh = Math.max(2, Math.round((sw * height / width) / 2) * 2);
const sampleFps = samples / duration;
const raw = spawnSync(ffmpeg, [
  '-v', 'error', '-i', target,
  '-vf', 'fps=' + sampleFps.toFixed(6) + ',scale=' + sw + ':' + sh,
  '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-',
], { maxBuffer: 256 * 1024 * 1024 });
if (raw.status !== 0 || !raw.stdout || !raw.stdout.length) {
  console.error('video-analyze: ffmpeg sampling failed.');
  process.exit(2);
}
const frameSize = sw * sh * 3;
const frameCount = Math.floor(raw.stdout.length / frameSize);
const buf = raw.stdout;

const frames = [];
const buckets = new Map();
let totalPixels = 0;
let prev = null;
const diffs = [];
for (let f = 0; f < frameCount; f++) {
  const start = f * frameSize;
  let lumSum = 0;
  const cur = new Uint8Array(sw * sh);
  for (let i = 0, p = 0; i < frameSize; i += 3, p++) {
    const r = buf[start + i], g = buf[start + i + 1], b = buf[start + i + 2];
    cur[p] = (0.2126 * r + 0.7152 * g + 0.0722 * b) | 0;
    lumSum += cur[p];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    let bkt = buckets.get(key);
    if (!bkt) { bkt = { r: 0, g: 0, b: 0, n: 0 }; buckets.set(key, bkt); }
    bkt.r += r; bkt.g += g; bkt.b += b; bkt.n++;
    totalPixels++;
  }
  const luma = lumSum / (sw * sh);
  let diff = 0;
  if (prev) {
    let sum = 0;
    for (let i = 0; i < cur.length; i++) sum += Math.abs(cur[i] - prev[i]);
    diff = sum / cur.length / 255;
  }
  frames.push({ t: f / sampleFps, luma, diff });
  if (prev) diffs.push(diff);
  prev = cur;
}
const meanDiff = diffs.length ? diffs.reduce((a, b) => a + b, 0) / diffs.length : 0;
const variance = diffs.length ? diffs.reduce((a, b) => a + (b - meanDiff) * (b - meanDiff), 0) / diffs.length : 0;
const stdDiff = Math.sqrt(variance);
const cutThreshold = Math.max(0.05, meanDiff + 2.0 * stdDiff);
const cuts = [];
let lastCut = -1;
for (let i = 1; i < frames.length - 1; i++) {
  const d = frames[i].diff;
  if (d >= cutThreshold && d >= frames[i - 1].diff && d >= frames[i + 1].diff) {
    if (frames[i].t - lastCut < 0.3) continue;
    cuts.push({ t: Number(frames[i].t.toFixed(2)), diff: Number(d.toFixed(3)) });
    lastCut = frames[i].t;
  }
}
const lumas = frames.map((f) => f.luma);
const brightness = {
  mean: Number((lumas.reduce((a, b) => a + b, 0) / lumas.length).toFixed(1)),
  min: Number(Math.min(...lumas).toFixed(1)),
  max: Number(Math.max(...lumas).toFixed(1)),
};
const palette = Array.from(buckets.values())
  .sort((a, b) => b.n - a.n)
  .slice(0, 6)
  .map((b) => {
    const r = Math.round(b.r / b.n), g = Math.round(b.g / b.n), bl = Math.round(b.b / b.n);
    const hex = (v) => v.toString(16).padStart(2, '0');
    return { hex: '#' + hex(r) + hex(g) + hex(bl), share: Number((b.n / totalPixels * 100).toFixed(1)) };
  });
const shots = cuts.length + 1;
const report = {
  file: target,
  width, height, fps: Number(fps.toFixed(2)), duration: Number(duration.toFixed(2)),
  samples: frameCount,
  brightness,
  motion: {
    meanDiff: Number(meanDiff.toFixed(3)),
    maxDiff: Number((diffs.length ? Math.max(...diffs) : 0).toFixed(3)),
    cutThreshold: Number(cutThreshold.toFixed(3)),
    peaks: frames.slice().sort((a, b) => b.diff - a.diff).slice(0, 5).map((f) => ({ t: Number(f.t.toFixed(2)), diff: Number(f.diff.toFixed(3)) })),
  },
  cuts,
  pacing: {
    cuts: cuts.length,
    cutsPerMinute: Number((cuts.length / duration * 60).toFixed(1)),
    avgShotSeconds: Number((duration / shots).toFixed(2)),
  },
  palette,
};
const text = JSON.stringify(report, null, 2) + '\n';
if (outArg) {
  const outPath = resolve(outArg);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, text);
  console.log('video-analyze: ' + outPath + '  cuts=' + cuts.length + ', bpm=n/a, palette=' + palette.length);
} else if (jsonMode) {
  process.stdout.write(text);
} else {
  console.log('video-analyze: ' + target + ' (' + width + 'x' + height + ', ' + duration.toFixed(2) + 's)');
  console.log('  brightness ' + brightness.mean + ' (min ' + brightness.min + ', max ' + brightness.max + ')');
  console.log('  motion mean ' + report.motion.meanDiff + ', max ' + report.motion.maxDiff);
  console.log('  cuts ' + cuts.length + ' (' + report.pacing.avgShotSeconds + 's avg shot)');
  if (cuts.length) console.log('  cut times: ' + cuts.map((c) => c.t + 's').join(', '));
  console.log('  palette: ' + palette.map((c) => c.hex + ' ' + c.share + '%').join(', '));
}
