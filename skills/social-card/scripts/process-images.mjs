#!/usr/bin/env node
// Batch-process local images with procedural effects using headless Chrome Canvas.
// Usage: node scripts/process-images.mjs <image...> --out-dir <dir> [--effects duotone,halftone,grain]
//   [--colors "#0B4FBF,#FF6B4A"] [--paper "#F4F1EA"] [--ink "#0C0C09"] [--grain 0.12]
//   [--ratio 1:1] [--width 1200] [--seed 7]
// Requires Node 22+ (global WebSocket) and Chrome / Edge / Chromium.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const VALUE_OPTS = ['--out-dir', '--effects', '--colors', '--paper', '--ink', '--grain', '--ratio', '--width', '--seed', '--chrome'];
const inputs = args.filter((a, i) => !a.startsWith('--') && !VALUE_OPTS.includes(args[i - 1]));
const outDirArg = opt('--out-dir');
const effects = String(opt('--effects', 'duotone')).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const colors = String(opt('--colors', '#0B4FBF,#FF6B4A')).split(',').map((s) => s.trim());
const paper = opt('--paper', '#F4F1EA');
const ink = opt('--ink', '#0C0C09');
const grain = Number(opt('--grain', '0.12')) || 0.12;
const ratioArg = opt('--ratio', null);
const maxWidth = parseInt(opt('--width', '0'), 10) || 0;
const seed = parseInt(opt('--seed', '7'), 10) || 7;

if (!inputs.length || !outDirArg || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/process-images.mjs <image...> --out-dir <dir> [--effects duotone,halftone,grain] [--colors "#0B4FBF,#FF6B4A"] [--paper "#F4F1EA"] [--ink "#0C0C09"] [--grain 0.12] [--ratio 1:1] [--width 1200] [--seed 7]');
  process.exit(inputs.length && outDirArg ? 0 : 2);
}
for (const e of effects) {
  if (!['duotone', 'halftone', 'grain'].includes(e)) {
    console.error('process-images: unknown effect "' + e + '" (use duotone, halftone, grain).');
    process.exit(2);
  }
}
const mimeByExt = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif',
};
const files = inputs.map((p) => resolve(p));
for (const f of files) {
  if (!existsSync(f)) {
    console.error('process-images: file not found: ' + f);
    process.exit(2);
  }
  if (!mimeByExt[extname(f).toLowerCase()]) {
    console.error('process-images: unsupported extension: ' + extname(f));
    process.exit(2);
  }
}
const outDir = resolve(outDirArg);
mkdirSync(outDir, { recursive: true });

function findChrome() {
  const explicit = opt('--chrome');
  if (explicit && existsSync(explicit)) return explicit;
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const candidates = [];
  if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
    );
  } else if (process.platform === 'win32') {
    candidates.push(
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
    );
  } else {
    for (const bin of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
      const found = spawnSync('which', [bin], { encoding: 'utf8' });
      if (found.status === 0 && found.stdout.trim()) candidates.push(found.stdout.trim());
    }
  }
  return candidates.find((c) => existsSync(c)) || null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function connect(wsUrl) {
  return new Promise((resolveConn, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 0;
    const pending = new Map();
    ws.addEventListener('open', () => {
      resolveConn({
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const id = ++seq;
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        close() { ws.close(); },
      });
    });
    ws.addEventListener('error', () => reject(new Error('DevTools WebSocket failed to connect')));
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message)); else res(msg.result);
      }
    });
  });
}

const chromePath = findChrome();
if (!chromePath) {
  console.error('process-images: Chrome / Edge / Chromium not found. Pass --chrome <path> or set CHROME_PATH.');
  process.exit(2);
}
if (typeof WebSocket === 'undefined') {
  console.error('process-images: Node 22+ is required (global WebSocket missing).');
  process.exit(2);
}

const profile = mkdtempSync(join(tmpdir(), 'social-card-process-'));
const proc = spawn(chromePath, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
  '--no-default-browser-check', '--disable-extensions',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank',
], { stdio: 'ignore' });

try {
  const portFile = join(profile, 'DevToolsActivePort');
  let port = null;
  for (let i = 0; i < 150; i++) {
    if (existsSync(portFile)) {
      port = readFileSync(portFile, 'utf8').split('\n')[0].trim();
      if (port) break;
    }
    await sleep(100);
  }
  if (!port) throw new Error('Chrome did not expose a DevTools port');
  const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  let page = targets.find((t) => t.type === 'page');
  if (!page) {
    page = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
  }
  const cdp = await connect(page.webSocketDebuggerUrl);
  await cdp.send('Runtime.enable');

  for (const file of files) {
    const mime = mimeByExt[extname(file).toLowerCase()];
    const dataUrl = 'data:' + mime + ';base64,' + readFileSync(file).toString('base64');
    const expression = `(async () => {
      const img = new Image();
      img.src = ${JSON.stringify(dataUrl)};
      await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('image decode failed')); });
      let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
      const ratio = ${JSON.stringify(ratioArg)};
      if (ratio) {
        const parts = ratio.split(':').map(Number);
        if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
          const target = parts[0] / parts[1];
          const cur = sw / sh;
          if (cur > target) { sw = Math.round(sh * target); sx = Math.round((img.naturalWidth - sw) / 2); }
          else if (cur < target) { sh = Math.round(sw / target); sy = Math.round((img.naturalHeight - sh) / 2); }
        }
      }
      let outW = sw, outH = sh;
      const maxW = ${maxWidth};
      if (maxW > 0 && outW > maxW) { outH = Math.round(outH * maxW / outW); outW = maxW; }
      const canvas = document.createElement('canvas');
      canvas.width = outW; canvas.height = outH;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
      const imgData = ctx.getImageData(0, 0, outW, outH);
      const d = imgData.data;
      const hex = (s) => {
        const h = String(s).replace('#', '').trim();
        if (h.length === 3) return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
        return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
      };
      const lerp = (a, b, p) => a + (b - a) * p;
      const effects = ${JSON.stringify(effects)};
      const c1 = hex(${JSON.stringify(colors[0] || '#0B4FBF')});
      const c2 = hex(${JSON.stringify(colors[1] || colors[0] || '#FF6B4A')});
      const paperC = hex(${JSON.stringify(paper)});
      const inkC = hex(${JSON.stringify(ink)});
      const grainAmount = ${grain};
      const seed = ${seed};
      const rng = (() => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
      for (const effect of effects) {
        if (effect === 'duotone') {
          for (let i = 0; i < d.length; i += 4) {
            const lum = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
            d[i] = Math.round(lerp(c1[0], c2[0], lum));
            d[i + 1] = Math.round(lerp(c1[1], c2[1], lum));
            d[i + 2] = Math.round(lerp(c1[2], c2[2], lum));
          }
        } else if (effect === 'grain') {
          for (let i = 0; i < d.length; i += 4) {
            const n = (rng() - 0.5) * 255 * grainAmount;
            d[i] = Math.max(0, Math.min(255, d[i] + n));
            d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
            d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
          }
        } else if (effect === 'halftone') {
          const cell = Math.max(3, Math.round(Math.max(outW, outH) / 140));
          const cellsX = Math.ceil(outW / cell), cellsY = Math.ceil(outH / cell);
          const avg = new Float32Array(cellsX * cellsY);
          const cnt = new Uint32Array(cellsX * cellsY);
          for (let y = 0; y < outH; y++) for (let x = 0; x < outW; x++) {
            const idx = (y * outW + x) * 4;
            const lum = 0.2126 * d[idx] + 0.7152 * d[idx + 1] + 0.0722 * d[idx + 2];
            const ci = Math.floor(y / cell) * cellsX + Math.floor(x / cell);
            avg[ci] += lum; cnt[ci]++;
          }
          for (let i = 0; i < avg.length; i++) if (cnt[i]) avg[i] /= cnt[i];
          for (let y = 0; y < outH; y++) for (let x = 0; x < outW; x++) {
            const ci = Math.floor(y / cell) * cellsX + Math.floor(x / cell);
            const cx = (Math.floor(x / cell) + 0.5) * cell;
            const cy = (Math.floor(y / cell) + 0.5) * cell;
            const dist = Math.hypot(x - cx, y - cy);
            const radius = (1 - avg[ci] / 255) * cell * 0.62;
            const idx = (y * outW + x) * 4;
            const c = dist <= radius ? inkC : paperC;
            d[idx] = c[0]; d[idx + 1] = c[1]; d[idx + 2] = c[2]; d[idx + 3] = 255;
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
      return { width: outW, height: outH, data: canvas.toDataURL('image/png') };
    })()`;
    const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error((exceptionDetails.exception && exceptionDetails.exception.description) || exceptionDetails.text || 'processing failed');
    const out = result.value;
    const base = basename(file).replace(/\.[^.]+$/, '');
    const suffix = effects.length ? '-' + effects.join('-') : '';
    const outFile = join(outDir, base + suffix + '.png');
    writeFileSync(outFile, Buffer.from(String(out.data).split(',')[1], 'base64'));
    console.log('process-images: ' + outFile + '  ' + out.width + 'x' + out.height);
  }
  cdp.close();
} catch (err) {
  console.error('process-images: ' + err.message);
  process.exitCode = 1;
} finally {
  proc.kill();
  await new Promise((res) => { proc.once('exit', res); setTimeout(res, 800); });
  for (let i = 0; i < 3; i++) {
    try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); }
  }
}
