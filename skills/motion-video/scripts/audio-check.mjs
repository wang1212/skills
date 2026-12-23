#!/usr/bin/env node
// Check an audio/video file's integrated loudness and true peak with ffmpeg ebur128.
// Usage: node scripts/audio-check.mjs <file> [--min-lufs -20] [--max-peak -1.0] [--ffmpeg path]

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const targetArg = args.find((a, i) => !a.startsWith('--') && !['--min-lufs', '--max-peak', '--ffmpeg'].includes(args[i - 1]));
const minLufs = Number(opt('--min-lufs', '-22'));
const maxPeak = Number(opt('--max-peak', '-1.0'));
const ffmpeg = opt('--ffmpeg') || process.env.FFMPEG_PATH || 'ffmpeg';

if (!targetArg || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/audio-check.mjs <file> [--min-lufs -22] [--max-peak -1.0] [--ffmpeg path]');
  process.exit(targetArg ? 0 : 2);
}
const target = resolve(targetArg);
if (!existsSync(target)) {
  console.error('audio-check: file not found: ' + target);
  process.exit(2);
}
const res = spawnSync(ffmpeg, ['-hide_banner', '-nostats', '-i', target, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
const log = (res.stderr || '') + (res.stdout || '');
const integrated = log.match(/Integrated loudness:\s*[\s\S]*?I:\s*(-?[\d.]+)\s*LUFS/);
const peak = log.match(/True peak:\s*[\s\S]*?Peak:\s*(-?[\d.]+)\s*dBFS/);
if (!integrated || !peak) {
  console.error('audio-check: could not parse ebur128 output.');
  process.exit(2);
}
const lufs = Number(integrated[1]);
const truePeak = Number(peak[1]);
const issues = [];
if (lufs < minLufs) issues.push('integrated loudness ' + lufs + ' LUFS is below ' + minLufs);
if (truePeak > maxPeak) issues.push('true peak ' + truePeak + ' dBFS is above ' + maxPeak);
console.log('audio-check: ' + target);
console.log('  integrated ' + lufs + ' LUFS, true peak ' + truePeak + ' dBFS');
for (const issue of issues) console.error('  WARN  ' + issue);
if (issues.length) process.exitCode = 1;
else console.log('  PASS');
