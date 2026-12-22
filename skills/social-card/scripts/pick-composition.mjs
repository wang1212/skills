#!/usr/bin/env node
// Picks composition moves for a card and keeps a rolling history so consecutive cards
// do not repeat the same composition operation.
// Usage: node scripts/pick-composition.mjs [--n 3] [--reset] [--seed <n>] [--history <file>]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const MOVES = [
  { id: 'focal-tl', text: 'Focal top-left: the anchor sits in the upper-left corner; evidence trails down-right.' },
  { id: 'focal-br', text: 'Focal bottom-right: the anchor anchors the lower-right corner; the title leads from the top-left.' },
  { id: 'focal-band', text: 'Focal full-bleed band: the anchor is a full-width band across the middle; content above and below annotates it.' },
  { id: 'split-uneven', text: 'Uneven split: the frame divides into two unequal fields (about 62/38); the anchor owns the larger field, the evidence the smaller.' },
  { id: 'overlap-pair', text: 'Overlapping pair: two blocks overlap with a negative margin; the overlap carries the anchor, the under-block carries context.' },
  { id: 'stepped-stack', text: 'Stepped stack: 3-4 bars step diagonally (each indented further); the longest bar is the anchor.' },
  { id: 'nested-frame', text: 'Nested frame: the anchor sits inside an inner block that sits inside a full-bleed field; depth carries hierarchy.' },
  { id: 'diagonal-split', text: 'Diagonal split: the frame is cut on a diagonal; the anchor sits on the dominant side, the note on the other.' },
  { id: 'side-rail', text: 'Vertical rail: a full-height side rail carries the label and key number; the main column carries the body.' },
  { id: 'left-giant', text: 'Left giant, right evidence: the anchor fills the left half at giant scale; the right half stacks the proof points.' },
  { id: 'bleed-type', text: 'Full-bleed type: the anchor is type larger than 40% of the frame, cropped by the edge on purpose.' },
  { id: 'count-field', text: 'Count field: a grid of identical cells (dots, icons or blocks) draws the proportion; the number annotates the grid.' },
  { id: 'scatter-chips', text: 'Scattered chips: 3-5 small blocks scatter around a central anchor; the chips carry the evidence.' },
  { id: 'bottom-heavy', text: 'Bottom-heavy: the anchor sits in the lower half; the top holds only a kicker and one line of context.' },
  { id: 'top-band-mass', text: 'Top band + bottom mass: a thin full-width band holds the claim; a heavy block below holds the anchor.' },
  { id: 'two-column', text: 'Two-column confrontation: two equal columns face each other; the gutter is the comparison axis.' },
];

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);

const count = Math.max(1, Math.min(MOVES.length, parseInt(value('--n', '3'), 10) || 3));
const historyFile = value('--history', join(process.cwd(), '.social-card', 'composition-history.json'));
const seedArg = value('--seed', null);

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

let pool = MOVES.filter((m) => !history.recent.includes(m.id));
if (pool.length < count) pool = MOVES.slice();
for (let i = pool.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [pool[i], pool[j]] = [pool[j], pool[i]];
}
const picked = pool.slice(0, count);

history.recent = [...history.recent, ...picked.map((m) => m.id)].slice(-9);
mkdirSync(dirname(historyFile), { recursive: true });
writeFileSync(historyFile, JSON.stringify(history, null, 2));

console.log('social-card pick — ' + picked.length + ' composition move(s) (avoiding the last 9 picked)');
picked.forEach((m, i) => console.log('  ' + (i + 1) + '. ' + m.text));
console.log('Pick the move that fits the content\'s relation (or combine two). The pick is a starting point, not a rule.');
