#!/usr/bin/env node
// Picks 3 direction options across five dimensions (visual / camera / transition /
// texture / sound) and keeps a rolling history so consecutive videos do not repeat
// the same direction.
// Usage: node scripts/pick-direction.mjs [--tone launch|report|opinion|narrative|update]
//   [--n 3] [--reset] [--seed <n>] [--history <file>]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const DIMS = {
  visual: [
    { id: '2.5d-iso', desc: '2.5D isometric columns/planes — data as spatial stacks', tones: ['report', 'launch'] },
    { id: 'bar-race', desc: 'bar race — ranked bars reordering over time', tones: ['report'] },
    { id: 'network', desc: 'hub network — nodes fly in and connect to show relationships', tones: ['report', 'narrative'] },
    { id: 'shape-morph', desc: 'shape morph — geometric forms transform to carry the state change', tones: ['launch', 'opinion'] },
    { id: 'particles', desc: 'particle field — particles converge, flow or burst around a focal anchor', tones: ['launch', 'opinion'] },
    { id: 'physics', desc: 'physics sim — precomputed gravity/collision trajectories', tones: ['opinion', 'narrative'] },
    { id: 'wireframe-3d', desc: '3D wireframe — rotating geometry with a perspective floor', tones: ['launch'] },
    { id: 'terminal', desc: 'terminal / code — typed commands and live output', tones: ['update', 'narrative'] },
    { id: 'ui-demo', desc: 'UI walkthrough — cursor path, click ripples, result panel', tones: ['update', 'narrative'] },
    { id: 'kinetic-type', desc: 'kinetic type — oversized type moving as the image', tones: ['opinion', 'launch'] },
    { id: 'media-montage', desc: 'media montage — local image/video clips with camera moves', tones: ['narrative', 'update'] },
    { id: 'data-bars', desc: 'flat bars — paired/grouped bars with axis and labels', tones: ['report'] },
    { id: 'number-roll', desc: 'number roll — hero number counting with unit and comparison', tones: ['report', 'update'] },
    { id: 'ring-gauge', desc: 'ring gauge — proportion as an arc with a center number', tones: ['report'] },
  ],
  camera: [
    { id: 'push-in', desc: 'push-in — slow scale toward the focal anchor', tones: ['launch', 'report', 'opinion', 'narrative', 'update'] },
    { id: 'pull-back', desc: 'pull-back — reveal the whole field from a detail', tones: ['report', 'narrative'] },
    { id: 'parallax', desc: 'parallax — foreground/background layers move at different speeds', tones: ['narrative', 'launch'] },
    { id: 'focus-shift', desc: 'focus shift — rack focus between two content zones', tones: ['report', 'narrative'] },
    { id: 'orbit-tilt', desc: 'orbit tilt — slight 3D tilt around the focal object', tones: ['launch', 'update'] },
    { id: 'shake', desc: 'micro shake — short impact shake on a beat', tones: ['opinion', 'launch'] },
    { id: 'whip-pan', desc: 'whip pan — fast lateral move with motion blur', tones: ['opinion', 'update'] },
    { id: 'dolly-3d', desc: '3D dolly — camera travels through the scene', tones: ['launch', 'narrative'] },
  ],
  transition: [
    { id: '3d-flip', desc: '3D flip — the page turns around its edge, next page already underneath', tones: ['report', 'narrative'] },
    { id: 'zoom-through', desc: 'zoom-through — dive into a focal element and emerge in the next beat', tones: ['launch', 'report'] },
    { id: 'shape-match', desc: 'shape match — a form from beat A becomes the anchor of beat B', tones: ['launch', 'update'] },
    { id: 'mask-wipe', desc: 'mask wipe — angled/block wipe reveals the next beat', tones: ['report', 'update'] },
    { id: 'split-slide', desc: 'split slide — two panels slide apart/together', tones: ['report', 'narrative'] },
    { id: 'card-flip', desc: 'card flip — cards flip in sequence', tones: ['update', 'report'] },
    { id: 'flip-roll', desc: 'flip roll — number/slot roll', tones: ['report', 'update'] },
    { id: 'flash-cut', desc: 'flash cut — 0.1-0.2s accent color flash cut', tones: ['opinion', 'launch'] },
    { id: 'light-sweep', desc: 'light sweep — specular sweep across the new beat', tones: ['launch', 'update'] },
    { id: 'liquid', desc: 'liquid reveal — organic ink/liquid mask', tones: ['narrative', 'opinion'] },
    { id: 'paper-tear', desc: 'paper tear — torn-edge wipe', tones: ['opinion', 'narrative'] },
    { id: 'glitch', desc: 'glitch — RGB split/slice for a contrast or correction beat', tones: ['opinion', 'launch'] },
    { id: 'crossfade', desc: 'crossfade — baseline fade (never the only transition in a video)', tones: ['launch', 'report', 'opinion', 'narrative', 'update'] },
  ],
  texture: [
    { id: 'grain', desc: 'film grain overlay', tones: ['launch', 'report', 'opinion', 'narrative', 'update'] },
    { id: 'vignette', desc: 'vignette', tones: ['launch', 'report', 'opinion', 'narrative', 'update'] },
    { id: 'light-leak', desc: 'light leak / bloom', tones: ['launch', 'narrative'] },
    { id: 'chromatic', desc: 'chromatic aberration on motion', tones: ['launch', 'opinion'] },
    { id: 'halftone', desc: 'halftone dot field', tones: ['report', 'opinion'] },
    { id: 'spring', desc: 'spring/overshoot with squash and stretch', tones: ['launch', 'update'] },
    { id: 'duotone', desc: 'duotone color grade', tones: ['opinion', 'narrative'] },
  ],
  sound: [
    { id: 'voiceover+music', desc: 'voiceover + music bed (ducking)', tones: ['launch', 'report', 'opinion', 'narrative', 'update'] },
    { id: 'voiceover-only', desc: 'voiceover only', tones: ['opinion', 'update'] },
    { id: 'music-bed+sfx', desc: 'music bed (sfx pad/kick/hat loop) + cue hits', tones: ['launch', 'report', 'narrative'] },
  ],
};

const DIM_ORDER = ['visual', 'camera', 'transition', 'texture', 'sound'];
const TONES = ['launch', 'report', 'opinion', 'narrative', 'update'];

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);

const count = Math.max(1, Math.min(5, parseInt(value('--n', '3'), 10) || 3));
const toneArg = value('--tone', null);
const tone = TONES.includes(toneArg) ? toneArg : null;
const historyFile = value('--history', join(process.cwd(), '.motion-video', 'direction-history.json'));
const seedArg = value('--seed', null);

if (flag('--reset') && existsSync(historyFile)) {
  writeFileSync(historyFile, JSON.stringify({ recent: [] }, null, 2));
}

let history = { recent: [] };
if (existsSync(historyFile)) {
  try {
    const parsed = JSON.parse(readFileSync(historyFile, 'utf8'));
    if (Array.isArray(parsed.recent)) history = { recent: parsed.recent.slice(-5) };
  } catch {
    history = { recent: [] };
  }
}

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const random = seedArg != null ? rng(Number(seedArg)) : Math.random;

function recentIds(dim) {
  return new Set(history.recent.map((r) => r && r[dim]).filter(Boolean));
}

function rank(dim) {
  const used = recentIds(dim);
  const items = DIMS[dim].map((item) => {
    let score = random() * 0.6;
    if (tone && item.tones.includes(tone)) score += 3;
    if (used.has(item.id)) score -= 10;
    return { item, score };
  });
  items.sort((a, b) => b.score - a.score);
  return items.map((x) => x.item);
}

const ranked = {};
for (const dim of DIM_ORDER) ranked[dim] = rank(dim);

const options = [];
for (let i = 0; i < count; i++) {
  const option = {};
  for (const dim of DIM_ORDER) option[dim] = ranked[dim][i % ranked[dim].length];
  options.push(option);
}

history.recent = [...history.recent, ...options.map((o) => Object.fromEntries(DIM_ORDER.map((d) => [d, o[d].id])))].slice(-5);
mkdirSync(dirname(historyFile), { recursive: true });
writeFileSync(historyFile, JSON.stringify(history, null, 2));

console.log('motion-video pick — ' + options.length + ' direction option(s) (avoiding the last 5 picks per dimension' + (tone ? '; tone=' + tone : '') + ')');
options.forEach((o, i) => {
  console.log('  ' + (i + 1) + '. ' + DIM_ORDER.map((d) => d + ': ' + o[d].id + ' (' + o[d].desc + ')').join(' | '));
});
console.log('Pick the option that fits the content\'s relation; replace any dimension the content does not need. Consecutive videos must differ in at least 2 of the 5 dimensions.');
