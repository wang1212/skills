#!/usr/bin/env node
// Generate a contact sheet from a rendered video using ffmpeg.
// Usage: node scripts/contact-sheet.mjs <video> -o sheet.png [--frames 12] [--cols 4] [--width 320] [--ffmpeg path]

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const targetArg = args.find((a, i) => !a.startsWith('--') && !['-o', '--frames', '--cols', '--width', '--ffmpeg'].includes(args[i - 1]));
const outArg = opt('-o');
const frames = Math.max(1, Math.min(64, parseInt(opt('--frames', '12'), 10) || 12));
const cols = Math.max(1, Math.min(8, parseInt(opt('--cols', '4'), 10) || 4));
const width = Math.max(80, Math.min(1920, parseInt(opt('--width', '320'), 10) || 320));

if (!targetArg || !outArg || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/contact-sheet.mjs <video> -o sheet.png [--frames 12] [--cols 4] [--width 320] [--ffmpeg path]');
  process.exit(targetArg && outArg ? 0 : 2);
}
const target = resolve(targetArg);
if (!existsSync(target)) {
  console.error('contact-sheet: file not found: ' + target);
  process.exit(2);
}
const ffmpeg = opt('--ffmpeg') || process.env.FFMPEG_PATH || 'ffmpeg';
const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', target], { encoding: 'utf8' });
if (probe.status !== 0) {
  console.error('contact-sheet: ffprobe failed: ' + (probe.stderr || '').trim());
  process.exit(2);
}
const duration = Number(probe.stdout.trim());
if (!(duration > 0)) {
  console.error('contact-sheet: could not read video duration.');
  process.exit(2);
}
const rows = Math.ceil(frames / cols);
const fps = (frames / duration).toFixed(6);
const out = resolve(outArg);
mkdirSync(dirname(out), { recursive: true });
const vf = `fps=${fps},scale=${width}:-2:flags=lanczos,tile=${cols}x${rows}:padding=8:margin=8:color=0x111111`;
const res = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', target, '-vf', vf, '-frames:v', '1', out], { stdio: 'inherit' });
if (res.status !== 0) {
  console.error('contact-sheet: ffmpeg failed (' + res.status + ').');
  process.exit(1);
}
console.log('contact-sheet: ' + out + ' (' + frames + ' frames, ' + cols + 'x' + rows + ')');
