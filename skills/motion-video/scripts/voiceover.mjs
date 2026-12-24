#!/usr/bin/env node
// Automated voiceover: script.txt -> TTS audio + word/sentence timing -> cues.json / cues.js / cues.srt
// Default adapter: edge-tts (full-script synthesis with word boundaries).
// Fallback adapter: macOS say (per-line synthesis) when edge-tts is unavailable.
// Custom adapter: --tts "<command with {text} {out} {voice} {rate}>" (per-line synthesis, sentence timing).
// Requires Node 22+ and ffmpeg/ffprobe. Optional: edge-tts (pip install edge-tts).

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PRESETS = {
  xiaoxiao: { voice: 'zh-CN-XiaoxiaoNeural', label: '温暖女声', rate: '+8%', desc: '产品介绍 / 知识口播（默认）' },
  xiaoyi:   { voice: 'zh-CN-XiaoyiNeural',   label: '活泼女声', rate: '+8%', desc: '小红书 / 抖音 / 轻快内容' },
  yunyang:  { voice: 'zh-CN-YunyangNeural',  label: '专业男声', rate: '+5%', desc: 'B 端 / 数据报告 / 发布' },
  yunxi:    { voice: 'zh-CN-YunxiNeural',    label: '阳光男声', rate: '+8%', desc: '科技 / 开发者 / 年轻内容' },
  cute:     { voice: 'zh-CN-YunxiaNeural',   label: '少年可爱男声', rate: '+8%', desc: '可选：萌新教程 / 轻科普' },
};

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const multiOpt = (name) => {
  const out = [];
  for (let i = 0; i < args.length - 1; i++) if (args[i] === name) out.push(args[i + 1]);
  return out;
};
const VALUE_FLAGS = ['--out-dir', '--voice', '--rate', '--pitch', '--volume', '--gap', '--tail', '--tts', '--tts-ext', '--edge-python', '--ffmpeg', '--ffprobe', '--rewrite'];
const scriptArg = args.find((a, i) => !a.startsWith('--') && !VALUE_FLAGS.includes(args[i - 1]));

if (flag('--help') || flag('-h')) {
  console.log('Usage: node scripts/voiceover.mjs <script.txt> --out-dir <dir> [--voice xiaoxiao|xiaoyi|yunyang|yunxi|cute|<id>] [--rate +8%] [--pitch +0Hz] [--volume +0%] [--gap 0.2] [--tail 1.0] [--tts "<cmd with {text} {out} {voice} {rate}>"] [--tts-ext mp3] [--edge-python path] [--rewrite "from=to"] [--list-voices] [--force]');
  process.exit(scriptArg ? 0 : 2);
}
if (flag('--list-voices')) {
  console.log('Voice presets:');
  for (const [key, p] of Object.entries(PRESETS)) {
    console.log(`  ${key.padEnd(9)} ${p.voice.padEnd(24)} ${p.label}  ${p.desc}  (rate ${p.rate})`);
  }
  console.log('Pass any other edge-tts voice id with --voice <id>.');
  process.exit(0);
}
if (!scriptArg) {
  console.error('voiceover: missing <script.txt>');
  process.exit(2);
}

const scriptPath = resolve(scriptArg);
if (!existsSync(scriptPath)) {
  console.error('voiceover: script not found: ' + scriptPath);
  process.exit(2);
}
const outDir = resolve(opt('--out-dir', 'voice-out'));
const presetKey = opt('--voice', 'xiaoxiao');
const preset = PRESETS[presetKey] || null;
const voiceId = preset ? preset.voice : presetKey;
const rate = opt('--rate', preset ? preset.rate : '+8%');
const pitch = opt('--pitch', '+0Hz');
const volume = opt('--volume', '+0%');
const gap = Number(opt('--gap', '0.2'));
const tail = Number(opt('--tail', '1.0'));
let ttsTemplate = opt('--tts');
let ttsExt = opt('--tts-ext', 'mp3');
const ffmpegBin = opt('--ffmpeg', process.env.FFMPEG_PATH || 'ffmpeg');
const ffprobeBin = opt('--ffprobe', process.env.FFPROBE_PATH || 'ffprobe');
const force = flag('--force');
const rewrites = multiOpt('--rewrite').map((s) => {
  const i = s.indexOf('=');
  return i > 0 ? [s.slice(0, i), s.slice(i + 1)] : [s, ''];
});
const helperPath = join(dirname(fileURLToPath(import.meta.url)), 'edge_tts_words.py');

function applyRewrite(text) {
  let out = text;
  for (const [from, to] of rewrites) out = out.split(from).join(to);
  return out;
}
function run(bin, argv, opts = {}) {
  const r = spawnSync(bin, argv, { encoding: 'utf8', ...opts });
  if (r.error) throw new Error(r.error.message);
  if (r.status !== 0) throw new Error((r.stderr || r.stdout || 'command failed').trim());
  return r.stdout || '';
}
function shq(s) {
  return "'" + String(s).replace(/'/g, "'\\''") + "'";
}
function probeDuration(file) {
  const out = run(ffprobeBin, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file]).trim();
  const d = Number(out);
  if (!Number.isFinite(d) || d <= 0) throw new Error('cannot read duration: ' + file);
  return d;
}
function findEdgePython() {
  const cands = [opt('--edge-python'), process.env.EDGE_TTS_PYTHON, 'python3', 'python'].filter(Boolean);
  for (const py of cands) {
    const r = spawnSync(py, ['-c', 'import edge_tts'], { encoding: 'utf8' });
    if (r.status === 0) return py;
  }
  return null;
}
function which(bin) {
  const r = spawnSync('which', [bin], { encoding: 'utf8' });
  return r.status === 0 && r.stdout.trim() ? r.stdout.trim() : null;
}
function findSayVoice() {
  if (process.platform !== 'darwin' || !which('say')) return null;
  const r = spawnSync('say', ['-v', '?'], { encoding: 'utf8' });
  const lines = (r.stdout || '').split('\n');
  for (const name of ['Tingting', 'Meijia', 'Sandy']) {
    if (lines.some((l) => l.startsWith(name + ' '))) return name;
  }
  return null;
}

function readWavPcm(path) {
  const buf = readFileSync(path);
  let pos = 12, dataStart = -1, dataLen = 0, fmt = null;
  while (pos + 8 <= buf.length) {
    const id = buf.toString('ascii', pos, pos + 4);
    const size = buf.readUInt32LE(pos + 4);
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(pos + 10), rate: buf.readUInt32LE(pos + 12), bits: buf.readUInt16LE(pos + 22) };
    if (id === 'data') { dataStart = pos + 8; dataLen = Math.min(size, buf.length - dataStart); break; }
    pos += 8 + size + (size % 2);
  }
  if (!fmt || dataStart < 0 || fmt.bits !== 16 || fmt.channels !== 1 || fmt.rate !== 48000) {
    throw new Error('unexpected normalized wav format: ' + path);
  }
  return buf.subarray(dataStart, dataStart + dataLen);
}
function writeWav(path, pcm, rateHz = 48000) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rateHz, 24);
  header.writeUInt32LE(rateHz * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  writeFileSync(path, Buffer.concat([header, pcm]));
}
function normalizeWav(input, output) {
  run(ffmpegBin, ['-y', '-hide_banner', '-loglevel', 'error', '-i', input, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', output]);
}
function encodeVoice(wavPath, m4aPath, padDur = 0) {
  const pad = padDur > 0 ? ['-af', 'apad=pad_dur=' + padDur] : [];
  run(ffmpegBin, ['-y', '-hide_banner', '-loglevel', 'error', '-i', wavPath, ...pad, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', m4aPath]);
}
function srtTime(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + ',' + String(r).padStart(3, '0');
}
function writeOutputs(duration, cues, meta) {
  writeFileSync(join(outDir, 'cues.json'), JSON.stringify({ duration, voice: meta.voice, preset: meta.preset, rate: meta.rate, cues }, null, 2));
  const js = 'window.CUES = ' + JSON.stringify(cues) + ';\nwindow.VOICE_DURATION = ' + duration + ';\nwindow.VOICE_META = ' + JSON.stringify(meta) + ';\n';
  writeFileSync(join(outDir, 'cues.js'), js);
  const srt = cues.map((c, i) => {
    const end = c.display_end || c.end;
    return (i + 1) + '\n' + srtTime(c.start) + ' --> ' + srtTime(end) + '\n' + c.text + '\n';
  }).join('\n');
  writeFileSync(join(outDir, 'cues.srt'), srt);
}

function captionText(line) {
  // TTS 需要标点控制停顿，字幕与画面文案按中文视频惯例省略句末句号（保留问号/感叹号）
  return line.replace(/[。]+$/, '');
}

function buildCuesFromWords(lines, text, words, duration) {
  const ranges = [];
  let pos = 0;
  for (const line of lines) { ranges.push([pos, pos + line.length]); pos += line.length; }
  const sentOf = (idx) => {
    for (let i = 0; i < ranges.length; i++) if (idx >= ranges[i][0] && idx < ranges[i][1]) return i;
    return lines.length - 1;
  };
  const cues = lines.map((line) => ({ text: captionText(line), start: null, end: null, words: [], tokens: [] }));
  let cursor = 0;
  for (const w of words) {
    let idx = text.indexOf(w.text, cursor);
    if (idx < 0) idx = cursor;
    cursor = Math.max(cursor, idx + w.text.length);
    const si = sentOf(idx);
    cues[si].words.push(w);
  }
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    if (c.words.length) {
      c.start = c.words[0].start;
      c.end = c.words[c.words.length - 1].end;
    } else {
      c.start = i === 0 ? 0 : cues[i - 1].end;
      c.end = c.start;
    }
  }
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    c.display_end = i + 1 < cues.length ? cues[i + 1].start : duration;
    const line = captionText(lines[i]);
    const [a, b] = ranges[i];
    const toks = [];
    let p = 0;
    for (const w of [...c.words].sort((x, y) => x.start - y.start)) {
      const idx = text.indexOf(w.text, a + p);
      if (idx < 0 || idx >= b) { toks.push(w); continue; }
      const cs = idx - a;
      const ce = cs + w.text.length;
      if (cs > p) toks.push({ text: line.slice(p, cs), start: null, end: null });
      toks.push(w);
      p = Math.max(p, ce);
    }
    if (p < line.length) toks.push({ text: line.slice(p), start: null, end: null });
    c.tokens = toks.length ? toks : [{ text: line, start: null, end: null }];
  }
  return cues;
}

function synthEdgeFull(lines, spokenText) {
  const py = findEdgePython();
  if (!py) return null;
  mkdirSync(outDir, { recursive: true });
  const rawMp3 = join(outDir, 'voice.mp3');
  const wordsJson = join(outDir, 'words.json');
  run(py, [helperPath, '--text', spokenText, '--voice', voiceId, '--rate', rate, '--pitch', pitch, '--volume', volume, '--out', rawMp3, '--json', wordsJson]);
  const speechDuration = Number(probeDuration(rawMp3).toFixed(3));
  const duration = Number((speechDuration + tail).toFixed(3));
  const words = JSON.parse(readFileSync(wordsJson, 'utf8'));
  const cues = buildCuesFromWords(lines, spokenText, words, duration);
  encodeVoice(rawMp3, join(outDir, 'voice.m4a'), tail);
  return { duration, cues };
}

function synthPerLine(lines) {
  const template = ttsTemplate || (which('edge-tts') ? 'edge-tts --voice {voice} --rate {rate} --text {text} --write-media {out}' : null);
  if (!template) {
    throw new Error('no TTS adapter: install edge-tts (pip install edge-tts), use macOS say, or pass --tts "<command with {text} {out}>"');
  }
  const segDir = join(outDir, 'segments');
  mkdirSync(segDir, { recursive: true });
  const cues = [];
  const chunks = [];
  let cursor = 0;
  const RATE = 48000;
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i];
    const idx = String(i + 1).padStart(2, '0');
    const raw = join(segDir, `seg-${idx}-src.${ttsExt}`);
    const norm = join(segDir, `seg-${idx}.wav`);
    const hash = createHash('sha1').update([text, voiceId, rate, pitch, volume, template].join('|')).digest('hex').slice(0, 12);
    const metaPath = join(segDir, `seg-${idx}.json`);
    let cached = false;
    if (!force && existsSync(metaPath) && existsSync(raw) && existsSync(norm)) {
      try {
        const m = JSON.parse(readFileSync(metaPath, 'utf8'));
        cached = m.hash === hash;
      } catch {}
    }
    if (!cached) {
      const cmd = template
        .replace(/\{text\}/g, shq(text))
        .replace(/\{out\}/g, shq(raw))
        .replace(/\{voice\}/g, shq(voiceId))
        .replace(/\{rate\}/g, shq(rate))
        .replace(/\{pitch\}/g, shq(pitch))
        .replace(/\{volume\}/g, shq(volume));
      run('bash', ['-lc', cmd]);
      normalizeWav(raw, norm);
      writeFileSync(metaPath, JSON.stringify({ hash, text, voice: voiceId, rate }, null, 2));
    }
    const dur = probeDuration(norm);
    const start = cursor;
    const end = start + dur;
    cues.push({
      id: i + 1, start: Number(start.toFixed(3)), end: Number(end.toFixed(3)),
      text: captionText(text), words: [], tokens: [{ text: captionText(text), start: null, end: null }],
      file: `segments/seg-${idx}.wav`,
    });
    chunks.push(readWavPcm(norm));
    const pad = i === lines.length - 1 ? tail : gap;
    chunks.push(Buffer.alloc(Math.round(pad * RATE) * 2));
    cursor = end + pad;
  }
  const duration = Number(cursor.toFixed(3));
  for (let i = 0; i < cues.length; i++) {
    cues[i].display_end = i + 1 < cues.length ? cues[i + 1].start : duration;
  }
  const voiceWav = join(outDir, 'voice.wav');
  writeWav(voiceWav, Buffer.concat(chunks), RATE);
  encodeVoice(voiceWav, join(outDir, 'voice.m4a'));
  return { duration, cues };
}

function main() {
  const lines = readFileSync(scriptPath, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map(applyRewrite);
  if (!lines.length) {
    console.error('voiceover: script is empty');
    process.exit(2);
  }
  mkdirSync(outDir, { recursive: true });
  let usedSay = false;
  if (!ttsTemplate && !which('edge-tts') && !findEdgePython()) {
    const sayVoice = findSayVoice();
    if (sayVoice) {
      ttsTemplate = `say -v ${sayVoice} -o {out} --data-format=LEI16@48000 {text}`;
      ttsExt = 'wav';
      usedSay = true;
    }
  }
  const meta = {
    voice: voiceId,
    preset: preset ? presetKey : 'custom',
    rate, pitch, volume,
    mode: ttsTemplate ? (usedSay ? 'say-per-line' : 'per-line') : 'auto',
  };
  const cacheKey = createHash('sha1').update(JSON.stringify({ rev: 2, lines, voiceId, rate, pitch, volume, ttsTemplate, ttsExt, gap, tail })).digest('hex');
  const metaPath = join(outDir, 'voiceover.json');
  if (!force && existsSync(metaPath) && existsSync(join(outDir, 'voice.m4a')) && existsSync(join(outDir, 'cues.json'))) {
    try {
      const old = JSON.parse(readFileSync(metaPath, 'utf8'));
      if (old.cacheKey === cacheKey) {
        const saved = JSON.parse(readFileSync(join(outDir, 'cues.json'), 'utf8'));
        writeOutputs(saved.duration, saved.cues, meta);
        console.log('voiceover: cached ' + outDir + ' (' + saved.cues.length + ' cues, ' + saved.duration + 's)');
        return;
      }
    } catch {}
  }

  let result;
  if (ttsTemplate) {
    result = synthPerLine(lines);
  } else {
    const py = findEdgePython();
    if (py) {
      result = synthEdgeFull(lines, lines.join(''));
      meta.mode = 'edge-tts-full';
    } else {
      result = synthPerLine(lines);
      meta.mode = 'edge-tts-per-line';
    }
  }
  writeOutputs(result.duration, result.cues, meta);
  writeFileSync(metaPath, JSON.stringify({ cacheKey, ...meta, duration: result.duration }, null, 2));

  console.log('voiceover: ' + voiceId + (preset ? ' (' + presetKey + ')' : '') + ', rate ' + rate + ', ' + result.duration + 's, ' + result.cues.length + ' cues');
  for (const c of result.cues) {
    console.log('  ' + String(c.start).padStart(6) + '-' + String(c.end).padEnd(6) + '  ' + c.text);
  }
  console.log('voiceover: wrote voice.m4a, cues.json, cues.js, cues.srt -> ' + outDir);
}

try {
  main();
} catch (err) {
  console.error('voiceover: ' + err.message);
  process.exit(2);
}
