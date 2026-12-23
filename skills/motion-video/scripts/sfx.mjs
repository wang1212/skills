#!/usr/bin/env node
// Deterministic procedural sound design: synthesizes whooshes, clicks, impacts,
// risers, pops, sparkles, kick/snare/hat patterns and an ambient pad to WAV.
// Zero dependencies; same cue sheet always produces the same samples.
// Usage: node scripts/sfx.mjs <cues.json> -o <soundtrack.wav> [--sample-rate 48000]

import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const target = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '-o' && args[i - 1] !== '--sample-rate');

if (!target || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/sfx.mjs <cues.json> -o <soundtrack.wav> [--sample-rate 48000]');
  console.error('Cue JSON: { duration, sampleRate?, ambient?, beat?, events: [{ type, t, dur?, gain?, pan? }] }');
  process.exit(target ? 0 : 2);
}

const targetPath = resolve(target);
if (!existsSync(targetPath)) {
  console.error('sfx: file not found: ' + targetPath);
  process.exit(2);
}

const outPath = resolve(opt('-o', targetPath.replace(/\.json$/i, '.wav')));
const sampleRate = Number(opt('--sample-rate', '0')) || 0;

const cue = JSON.parse(readFileSync(targetPath, 'utf8'));
const sr = sampleRate || Number(cue.sampleRate) || 48000;
const duration = Number(cue.duration);
if (!(duration > 0)) {
  console.error('sfx: cue sheet needs a positive "duration" in seconds.');
  process.exit(2);
}
const total = Math.ceil(duration * sr);
const left = new Float32Array(total);
const right = new Float32Array(total);

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const expDecay = (t, k) => Math.exp(-t * k);
const hann = (p) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(p, 0, 1));

function addMono(startSec, samples, gain = 1, pan = 0) {
  const start = Math.round(startSec * sr);
  const p = clamp(pan, -1, 1);
  const gl = Math.cos((p + 1) * Math.PI / 4) * gain * Math.SQRT2;
  const gr = Math.sin((p + 1) * Math.PI / 4) * gain * Math.SQRT2;
  for (let i = 0; i < samples.length; i++) {
    const idx = start + i;
    if (idx < 0) continue;
    if (idx >= total) break;
    left[idx] += samples[i] * gl;
    right[idx] += samples[i] * gr;
  }
}

function addStereo(startSec, l, r, gain = 1) {
  const start = Math.round(startSec * sr);
  for (let i = 0; i < l.length; i++) {
    const idx = start + i;
    if (idx < 0) continue;
    if (idx >= total) break;
    left[idx] += l[i] * gain;
    right[idx] += r[i] * gain;
  }
}

// Chamberlin state-variable filter; returns band-pass output.
function bandNoise(n, rng, sweep) {
  const out = new Float32Array(n);
  let low = 0, band = 0;
  for (let i = 0; i < n; i++) {
    const p = n > 1 ? i / (n - 1) : 0;
    const cutoff = sweep(p);
    const f = 2 * Math.sin(Math.PI * clamp(cutoff, 40, sr * 0.45) / sr);
    const q = 0.9;
    const input = rng() * 2 - 1;
    low += f * band;
    const high = input - low - q * band;
    band += f * high;
    out[i] = band;
  }
  return out;
}

function whoosh(dur, rng, opts = {}) {
  const n = Math.max(1, Math.round(dur * sr));
  const from = opts.from || 420;
  const to = opts.to || 3200;
  const peak = opts.peak || 0.55;
  const sweep = (p) => {
    if (p < peak) return from + (to - from) * (p / peak);
    return to + (from * 1.4 - to) * ((p - peak) / (1 - peak));
  };
  const l = bandNoise(n, rng, sweep);
  const r = bandNoise(n, rng, sweep);
  for (let i = 0; i < n; i++) {
    const p = i / (n - 1 || 1);
    const env = Math.pow(Math.sin(Math.PI * p), 1.4);
    l[i] *= env;
    r[i] *= env;
  }
  return { l, r };
}

function riser(dur, rng, opts = {}) {
  const n = Math.max(1, Math.round(dur * sr));
  const l = bandNoise(n, rng, (p) => 260 + 3600 * Math.pow(p, 1.8));
  const r = bandNoise(n, rng, (p) => 280 + 3900 * Math.pow(p, 1.8));
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const p = i / (n - 1 || 1);
    const env = Math.pow(p, 1.5) * (1 - 0.15 * Math.pow(p, 8));
    const freq = 150 + 1150 * Math.pow(p, 1.6);
    phase += 2 * Math.PI * freq / sr;
    const tone = Math.sin(phase) * 0.28;
    const trem = 0.75 + 0.25 * Math.sin(2 * Math.PI * (3 + 9 * p) * (i / sr));
    l[i] = (l[i] * 0.8 + tone) * env * trem;
    r[i] = (r[i] * 0.8 + tone * 0.94) * env * trem;
  }
  return { l, r };
}

function hit(dur, rng, opts = {}) {
  const n = Math.max(1, Math.round(dur * sr));
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const p = i / (n - 1 || 1);
    const f = 130 * Math.exp(-t * 7) + 38;
    phase += 2 * Math.PI * f / sr;
    const body = Math.sin(phase) * expDecay(t, 5.5);
    const click = (rng() * 2 - 1) * expDecay(t, 90) * 0.55;
    const air = (rng() * 2 - 1) * expDecay(t, 16) * 0.18;
    out[i] = (body * 0.9 + click + air) * (1 - Math.pow(p, 12));
  }
  return out;
}

function click(dur, rng) {
  const n = Math.max(1, Math.round(dur * sr));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const env = expDecay(t, 55);
    const tick = Math.sin(2 * Math.PI * 1900 * t) * 0.6 + (rng() * 2 - 1) * 0.5;
    out[i] = tick * env;
  }
  return out;
}

function pop(dur, rng) {
  const n = Math.max(1, Math.round(dur * sr));
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const p = i / (n - 1 || 1);
    const f = 680 * Math.exp(-t * 18) + 220;
    phase += 2 * Math.PI * f / sr;
    out[i] = Math.sin(phase) * expDecay(t, 28) * (0.75 + 0.25 * (rng() * 2 - 1));
  }
  return out;
}

function sparkle(dur, rng) {
  const n = Math.max(1, Math.round(dur * sr));
  const out = new Float32Array(n);
  const partials = [2093, 2637, 3136, 4186, 5274].map((f, i) => ({
    f: f * (0.985 + rng() * 0.03),
    a: 0.35 / (i + 1),
    d: 5 + rng() * 4,
    phase: rng() * Math.PI * 2,
  }));
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let s = 0;
    for (const p of partials) {
      s += Math.sin(2 * Math.PI * p.f * t + p.phase) * p.a * expDecay(t, p.d);
    }
    const p = i / (n - 1 || 1);
    out[i] = s * Math.sin(Math.PI * p) ** 0.6;
  }
  return out;
}

function kick(rng) {
  const n = Math.round(0.32 * sr);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const f = 115 * Math.exp(-t * 24) + 44;
    phase += 2 * Math.PI * f / sr;
    const body = Math.sin(phase) * expDecay(t, 14);
    const click = (rng() * 2 - 1) * expDecay(t, 140) * 0.35;
    out[i] = body + click;
  }
  return out;
}

function snare(rng) {
  const n = Math.round(0.22 * sr);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const noise = (rng() * 2 - 1) * expDecay(t, 22);
    const tone = Math.sin(2 * Math.PI * 185 * t) * expDecay(t, 28) * 0.35;
    out[i] = noise * 0.55 + tone;
  }
  return out;
}

function hat(rng, open = false) {
  const n = Math.round((open ? 0.12 : 0.055) * sr);
  const out = new Float32Array(n);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const x = rng() * 2 - 1;
    const hp = x - prev;
    prev = x;
    out[i] = hp * expDecay(t, open ? 18 : 52) * 0.55;
  }
  return out;
}

function pad(dur, rng, opts = {}) {
  const n = Math.max(1, Math.round(dur * sr));
  const l = new Float32Array(n);
  const r = new Float32Array(n);
  const notes = opts.notes || [110, 164.81, 220, 329.63];
  const partials = [];
  for (const f of notes) {
    for (const detune of [-0.003, 0.003]) {
      partials.push({
        f: f * (1 + detune),
        phase: rng() * Math.PI * 2,
        lfo: 0.08 + rng() * 0.1,
        lfoPhase: rng() * Math.PI * 2,
      });
    }
  }
  const fadeIn = opts.fadeIn === undefined ? 0.8 : opts.fadeIn;
  const fadeOut = opts.fadeOut === undefined ? 1.2 : opts.fadeOut;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const env = Math.min(1, t / Math.max(0.01, fadeIn), (dur - t) / Math.max(0.01, fadeOut));
    let sl = 0, sr2 = 0;
    for (let k = 0; k < partials.length; k++) {
      const p = partials[k];
      const a = 0.5 + 0.5 * Math.sin(2 * Math.PI * p.lfo * t + p.lfoPhase);
      const s = Math.sin(2 * Math.PI * p.f * t + p.phase) * (0.06 + 0.04 * a);
      if (k % 2 === 0) sl += s; else sr2 += s;
    }
    l[i] = (sl + sr2 * 0.4) * env;
    r[i] = (sr2 + sl * 0.4) * env;
  }
  return { l, r };
}

const rng = mulberry32(Number(cue.seed) || 7);
const events = Array.isArray(cue.events) ? cue.events : [];

if (cue.ambient) {
  const amb = cue.ambient;
  const gain = amb.gain === undefined ? 0.12 : Number(amb.gain);
  const p = pad(duration, rng, {
    notes: amb.notes,
    fadeIn: amb.fadeIn === undefined ? 0.8 : Number(amb.fadeIn),
    fadeOut: amb.fadeOut === undefined ? 1.2 : Number(amb.fadeOut),
  });
  addStereo(0, p.l, p.r, gain);
}

if (cue.beat) {
  const beat = cue.beat;
  const bpm = Number(beat.bpm) || 120;
  const beatDur = 60 / bpm;
  const bars = Number(beat.bars) || Math.ceil(duration / (beatDur * 4));
  const gain = beat.gain === undefined ? 0.32 : Number(beat.gain);
  const kickSteps = Array.isArray(beat.kick) ? beat.kick : [0, 2];
  const snareSteps = Array.isArray(beat.snare) ? beat.snare : [1, 3];
  const hatMode = beat.hat || '8n';
  const hatStep = hatMode === '16n' ? 0.25 : hatMode === '4n' ? 1 : 0.5;
  for (let bar = 0; bar < bars; bar++) {
    const base = bar * 4 * beatDur;
    for (const step of kickSteps) {
      const t = base + step * beatDur;
      if (t < duration) addMono(t, kick(rng), gain * 0.95, 0);
    }
    for (const step of snareSteps) {
      const t = base + step * beatDur;
      if (t < duration) addMono(t, snare(rng), gain * 0.42, 0.08);
    }
    if (hatMode !== 'off') {
      for (let step = 0; step < 4; step += hatStep) {
        const t = base + step * beatDur;
        if (t < duration) addMono(t, hat(rng, bar % 4 === 3 && step === 3.5), gain * 0.18, -0.18);
      }
    }
  }
}

for (const ev of events) {
  const t = Number(ev.t) || 0;
  const gain = ev.gain === undefined ? 0.5 : Number(ev.gain);
  const pan = Number(ev.pan) || 0;
  const type = String(ev.type || '');
  const dur = Number(ev.dur) || 0.5;
  if (type === 'whoosh') {
    const s = whoosh(dur, rng, ev);
    addStereo(t, s.l, s.r, gain);
  } else if (type === 'riser') {
    const s = riser(dur, rng, ev);
    addStereo(t, s.l, s.r, gain);
  } else if (type === 'hit' || type === 'impact') {
    addMono(t, hit(type === 'impact' ? Math.max(dur, 0.6) : Math.max(dur, 0.35), rng), gain, pan);
  } else if (type === 'click') {
    addMono(t, click(Math.min(Math.max(dur, 0.03), 0.12), rng), gain, pan);
  } else if (type === 'pop') {
    addMono(t, pop(Math.min(Math.max(dur, 0.08), 0.25), rng), gain, pan);
  } else if (type === 'sparkle') {
    addMono(t, sparkle(Math.max(dur, 0.35), rng), gain, pan);
  } else if (type === 'kick') {
    addMono(t, kick(rng), gain, pan);
  } else if (type === 'snare') {
    addMono(t, snare(rng), gain, pan);
  } else if (type === 'hat') {
    addMono(t, hat(rng, !!ev.open), gain, pan);
  } else {
    console.error('sfx: unknown event type "' + type + '" at t=' + t);
    process.exit(2);
  }
}

let peak = 0;
for (let i = 0; i < total; i++) {
  peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
}
const master = peak > 0.95 ? 0.95 / peak : 1;
const fade = Math.max(1, Math.round(0.008 * sr));
for (let i = 0; i < total; i++) {
  const edge = i < fade ? i / fade : i >= total - fade ? (total - 1 - i) / fade : 1;
  left[i] *= master * edge;
  right[i] *= master * edge;
}

const bytesPerSample = 2;
const dataSize = total * 2 * bytesPerSample;
const buf = Buffer.alloc(44 + dataSize);
buf.write('RIFF', 0);
buf.writeUInt32LE(36 + dataSize, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(sr, 24);
buf.writeUInt32LE(sr * 2 * bytesPerSample, 28);
buf.writeUInt16LE(2 * bytesPerSample, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(dataSize, 40);
let offset = 44;
for (let i = 0; i < total; i++) {
  const l = Math.round(clamp(left[i], -1, 1) * 32767);
  const r = Math.round(clamp(right[i], -1, 1) * 32767);
  buf.writeInt16LE(l, offset);
  buf.writeInt16LE(r, offset + 2);
  offset += 4;
}
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, buf);
console.log('sfx: ' + outPath + '  ' + sr + 'Hz stereo, ' + duration + 's, ' + events.length + ' event(s)' + (cue.beat ? ', beat ' + cue.beat.bpm + 'bpm' : ''));
