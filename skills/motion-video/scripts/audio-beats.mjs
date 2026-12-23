#!/usr/bin/env node
// Estimate BPM, beat grid and onset times from an audio/video file using ffmpeg + spectral flux.
// Usage: node scripts/audio-beats.mjs <audio-or-video> [-o beats.json] [--min-bpm 60] [--max-bpm 180] [--sensitivity 1.4]

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const targetArg = args.find((a, i) => !a.startsWith('--') && !['-o', '--min-bpm', '--max-bpm', '--sensitivity', '--ffmpeg'].includes(args[i - 1]));
const outArg = opt('-o');
const minBpm = Number(opt('--min-bpm', '60')) || 60;
const maxBpm = Number(opt('--max-bpm', '180')) || 180;
const sensitivity = Number(opt('--sensitivity', '1.4')) || 1.4;
const ffmpeg = opt('--ffmpeg') || process.env.FFMPEG_PATH || 'ffmpeg';

if (!targetArg || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/audio-beats.mjs <audio-or-video> [-o beats.json] [--min-bpm 60] [--max-bpm 180] [--sensitivity 1.4]');
  process.exit(targetArg ? 0 : 2);
}
const target = resolve(targetArg);
if (!existsSync(target)) {
  console.error('audio-beats: file not found: ' + target);
  process.exit(2);
}

const SR = 22050;
const N = 1024;
const HOP = 512;
const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', target], { encoding: 'utf8' });
const duration = probe.status === 0 ? Number(probe.stdout.trim()) : 0;
if (!(duration > 0)) {
  console.error('audio-beats: could not read duration.');
  process.exit(2);
}
const pcmRes = spawnSync(ffmpeg, ['-v', 'error', '-i', target, '-vn', '-ac', '1', '-ar', String(SR), '-f', 's16le', '-'], { maxBuffer: 256 * 1024 * 1024 });
if (pcmRes.status !== 0 || !pcmRes.stdout || pcmRes.stdout.length < 4) {
  console.error('audio-beats: ffmpeg failed to decode audio.');
  process.exit(2);
}
const pcm = new Int16Array(pcmRes.stdout.buffer, pcmRes.stdout.byteOffset, Math.floor(pcmRes.stdout.length / 2));

const hann = new Float32Array(N);
for (let i = 0; i < N; i++) hann[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < len / 2; j++) {
        const ur = re[i + j], ui = im[i + j];
        const vr = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci;
        const vi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
        re[i + j] = ur + vr; im[i + j] = ui + vi;
        re[i + j + len / 2] = ur - vr; im[i + j + len / 2] = ui - vi;
        const ncr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = ncr;
      }
    }
  }
}

const frames = Math.max(0, Math.floor((pcm.length - N) / HOP) + 1);
const flux = new Float32Array(frames);
let prevMag = new Float32Array(N / 2);
const re = new Float32Array(N), im = new Float32Array(N);
for (let f = 0; f < frames; f++) {
  const offset = f * HOP;
  for (let i = 0; i < N; i++) {
    re[i] = (pcm[offset + i] / 32768) * hann[i];
    im[i] = 0;
  }
  fft(re, im);
  const mag = new Float32Array(N / 2);
  let sum = 0;
  for (let k = 1; k < N / 2; k++) {
    const m = Math.sqrt(re[k] * re[k] + im[k] * im[k]);
    mag[k] = m;
    const d = m - prevMag[k];
    if (d > 0) sum += d;
  }
  flux[f] = sum;
  prevMag = mag;
}
let maxFlux = 0;
for (let i = 0; i < frames; i++) if (flux[i] > maxFlux) maxFlux = flux[i];
if (maxFlux > 0) for (let i = 0; i < frames; i++) flux[i] /= maxFlux;

const hopSec = HOP / SR;
const frameSec = (i) => (i * HOP + N / 2) / SR;

const localMean = (i, radius) => {
  let sum = 0, count = 0;
  for (let j = Math.max(0, i - radius); j <= Math.min(frames - 1, i + radius); j++) { sum += flux[j]; count++; }
  return count ? sum / count : 0;
};
const onsets = [];
const minGapFrames = Math.max(1, Math.round(0.1 / hopSec));
let lastPeak = -minGapFrames;
for (let i = 2; i < frames - 2; i++) {
  if (flux[i] <= flux[i - 1] || flux[i] < flux[i + 1]) continue;
  const mean = localMean(i, 10);
  if (flux[i] < mean * sensitivity || flux[i] < 0.08) continue;
  if (i - lastPeak < minGapFrames) {
    if (flux[i] > flux[lastPeak]) {
      onsets[onsets.length - 1] = Number(frameSec(i).toFixed(3));
      lastPeak = i;
    }
    continue;
  }
  onsets.push(Number(frameSec(i).toFixed(3)));
  lastPeak = i;
}

function autocorr(lag) {
  let sum = 0;
  for (let i = 0; i + lag < frames; i++) sum += flux[i] * flux[i + lag];
  return sum / Math.max(1, frames - lag);
}
const minLag = Math.max(1, Math.round(60 / maxBpm / hopSec));
const maxLag = Math.min(frames - 1, Math.round(60 / minBpm / hopSec));
let bestLag = minLag, bestScore = -Infinity;
const scores = [];
for (let lag = minLag; lag <= maxLag; lag++) {
  const score = autocorr(lag);
  scores[lag] = score;
  if (score > bestScore) { bestScore = score; bestLag = lag; }
}
let bpm = 60 / (bestLag * hopSec);
// Prefer the octave that lands in the common 85-160 BPM range when autocorrelation is close.
if (bpm < 85 && bestLag >= 2) {
  const half = Math.round(bestLag / 2);
  if (half >= minLag && scores[half] > bestScore * 0.75) {
    bestLag = half;
    bpm = 60 / (bestLag * hopSec);
  }
}
if (bpm > 160 && bestLag * 2 <= maxLag && scores[bestLag * 2] > bestScore * 0.82) {
  bestLag *= 2;
  bpm = 60 / (bestLag * hopSec);
}
bpm = Math.round(bpm * 10) / 10;

// Align the beat grid to the phase with the most flux.
const beatFrames = 60 / bpm / hopSec;
let bestPhase = 0, bestPhaseScore = -Infinity;
for (let phase = 0; phase < beatFrames; phase += Math.max(1, Math.floor(beatFrames / 48))) {
  let score = 0;
  for (let pos = phase; pos < frames; pos += beatFrames) {
    const idx = Math.round(pos);
    if (idx < frames) score += flux[idx];
  }
  if (score > bestPhaseScore) { bestPhaseScore = score; bestPhase = phase; }
}
const beats = [];
for (let pos = bestPhase; pos < frames; pos += beatFrames) {
  const t = frameSec(Math.round(pos));
  if (t >= 0 && t <= duration) beats.push(Number(t.toFixed(3)));
}

const out = {
  file: target,
  duration: Number(duration.toFixed(3)),
  bpm,
  hopSeconds: Number(hopSec.toFixed(4)),
  beats,
  onsets,
};
if (outArg) {
  const outPath = resolve(outArg);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');
  console.log('audio-beats: ' + outPath + '  bpm=' + bpm + ', beats=' + beats.length + ', onsets=' + onsets.length);
} else {
  console.log(JSON.stringify(out, null, 2));
}
