#!/usr/bin/env node
// Picks composition moves for a card and keeps a rolling history so consecutive cards
// do not repeat the same composition operation.
// Usage: node scripts/pick-composition.mjs [--n 3] [--reset] [--seed <n>] [--history <file>]
//   [--data content.json] [--relation proportion] [--ratio 3:4] [--words 12] [--points 3] [--density mid]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const MOVES = [
  { id: 'focal-tl', rel: ['single-stat', 'quote'], density: ['low', 'mid'], text: ['short', 'medium'], textDesc: 'Focal top-left: the anchor sits in the upper-left corner; evidence trails down-right.' },
  { id: 'focal-br', rel: ['single-stat', 'quote'], density: ['low', 'mid'], text: ['short', 'medium'], textDesc: 'Focal bottom-right: the anchor anchors the lower-right corner; the title leads from the top-left.' },
  { id: 'focal-band', rel: ['proportion', 'single-stat'], density: ['mid'], text: ['short', 'medium'], textDesc: 'Focal full-bleed band: the anchor is a full-width band across the middle; content above and below annotates it.' },
  { id: 'split-uneven', rel: ['comparison', 'proportion'], density: ['mid', 'high'], text: ['medium', 'long'], textDesc: 'Uneven split: the frame divides into two unequal fields (about 62/38); the anchor owns the larger field, the evidence the smaller.' },
  { id: 'overlap-pair', rel: ['comparison', 'sequence'], density: ['mid', 'high'], text: ['medium'], textDesc: 'Overlapping pair: two blocks overlap with a negative margin; the overlap carries the anchor, the under-block carries context.' },
  { id: 'stepped-stack', rel: ['sequence', 'list'], density: ['mid', 'high'], text: ['medium'], points: [3, 5], textDesc: 'Stepped stack: 3-4 bars step diagonally (each indented further); the longest bar is the anchor.' },
  { id: 'nested-frame', rel: ['single-stat', 'process'], density: ['mid'], text: ['short', 'medium'], textDesc: 'Nested frame: the anchor sits inside an inner block that sits inside a full-bleed field; depth carries hierarchy.' },
  { id: 'diagonal-split', rel: ['comparison', 'proportion'], density: ['mid'], text: ['medium'], textDesc: 'Diagonal split: the frame is cut on a diagonal; the anchor sits on the dominant side, the note on the other.' },
  { id: 'side-rail', rel: ['list', 'sequence', 'process'], density: ['mid', 'high'], text: ['medium', 'long'], points: [2, 5], textDesc: 'Vertical rail: a full-height side rail carries the label and key number; the main column carries the body.' },
  { id: 'left-giant', rel: ['single-stat', 'quote'], density: ['low', 'mid'], text: ['short', 'medium'], textDesc: 'Left giant, right evidence: the anchor fills the left half at giant scale; the right half stacks the proof points.' },
  { id: 'bleed-type', rel: ['quote', 'single-stat'], density: ['low'], text: ['short'], textDesc: 'Full-bleed type: the anchor is type larger than 40% of the frame, cropped by the edge on purpose.' },
  { id: 'count-field', rel: ['proportion', 'count'], density: ['mid', 'high'], text: ['short', 'medium'], textDesc: 'Count field: a grid of identical cells (dots, icons or blocks) draws the proportion; cells must be labeled or grouped, and the number annotates the grid.' },
  { id: 'scatter-chips', rel: ['list', 'comparison'], density: ['mid'], text: ['medium'], points: [3, 5], textDesc: 'Scattered chips: 3-5 small blocks scatter around a central anchor; the chips carry the evidence.' },
  { id: 'bottom-heavy', rel: ['quote', 'single-stat'], density: ['low', 'mid'], text: ['short', 'medium'], textDesc: 'Bottom-heavy: the anchor sits in the lower half; the top holds only a kicker and one line of context.' },
  { id: 'top-band-mass', rel: ['comparison', 'proportion'], density: ['mid', 'high'], text: ['medium'], textDesc: 'Top band + bottom mass: a thin full-width band holds the claim; a heavy block below holds the anchor.' },
  { id: 'two-column', rel: ['comparison'], density: ['mid', 'high'], text: ['medium', 'long'], textDesc: 'Two-column confrontation: two equal columns face each other; the gutter is the comparison axis.' },
];

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);

const count = Math.max(1, Math.min(MOVES.length, parseInt(value('--n', '3'), 10) || 3));
const historyFile = value('--history', join(process.cwd(), '.social-card', 'composition-history.json'));
const seedArg = value('--seed', null);
const dataArg = value('--data', null);

let content = {};
if (dataArg) {
  if (!existsSync(dataArg)) {
    console.error('pick-composition: data file not found: ' + dataArg);
    process.exit(2);
  }
  try {
    content = JSON.parse(readFileSync(dataArg, 'utf8'));
  } catch (e) {
    console.error('pick-composition: invalid JSON in ' + dataArg);
    process.exit(2);
  }
}
if (value('--relation')) content.relation = value('--relation');
if (value('--ratio')) content.ratio = value('--ratio');
if (value('--words')) content.words = Number(value('--words'));
if (value('--points')) content.points = Number(value('--points'));
if (value('--density')) content.density = value('--density');

if (flag('--reset') && existsSync(historyFile)) {
  writeFileSync(historyFile, JSON.stringify({ recent: [] }, null, 2));
}

let history = { recent: [] };
if (existsSync(historyFile)) {
  try {
    const parsed = JSON.parse(readFileSync(historyFile, 'utf8'));
    if (Array.isArray(parsed.recent)) history = { recent: parsed.recent.filter((id) => MOVES.some((m) => m.id === id)) };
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
const words = Number(content.words) || 0;
const points = Number(content.points) || 0;
const lengthClass = words ? (words <= 12 ? 'short' : words <= 28 ? 'medium' : 'long') : null;
const density = content.density || null;
const relation = content.relation || null;

function score(move) {
  let s = random() * 0.4;
  if (relation && move.rel && move.rel.includes(relation)) s += 5;
  if (density && move.density && move.density.includes(density)) s += 1.5;
  if (lengthClass && move.text && move.text.includes(lengthClass)) s += 1.2;
  if (points) {
    if (move.points && points >= move.points[0] && points <= move.points[1]) s += 2;
    else if (!move.points && points <= 3) s += 0.4;
    else if (move.points && points > move.points[1]) s -= 1;
  }
  return s;
}

let pool = MOVES.filter((m) => !history.recent.includes(m.id));
if (pool.length < count) pool = MOVES.slice();
const ranked = pool.map((m) => ({ move: m, score: score(m) })).sort((a, b) => b.score - a.score);
const picked = ranked.slice(0, count).map((r) => r.move);

history.recent = [...history.recent, ...picked.map((m) => m.id)].slice(-9);
mkdirSync(dirname(historyFile), { recursive: true });
writeFileSync(historyFile, JSON.stringify(history, null, 2));

const hint = [relation && 'relation=' + relation, density && 'density=' + density, lengthClass && 'text=' + lengthClass, points && 'points=' + points].filter(Boolean).join(', ');
console.log('social-card pick — ' + picked.length + ' composition move(s) (avoiding the last 9 picked' + (hint ? '; ' + hint : '') + ')');
picked.forEach((m, i) => console.log('  ' + (i + 1) + '. ' + m.textDesc));
console.log('Pick the move that fits the content\'s relation (or combine two). The pick is a starting point, not a rule.');
