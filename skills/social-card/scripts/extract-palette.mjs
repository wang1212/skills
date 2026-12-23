#!/usr/bin/env node
// Extract a deterministic dominant-color palette from a local image using headless Chrome Canvas.
// Usage: node scripts/extract-palette.mjs <image> [--colors 6] [--json]
// Requires Node 22+ (global WebSocket) and Chrome / Edge / Chromium.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const targetArg = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--colors');
const jsonMode = args.includes('--json');
const colorCount = Math.max(2, Math.min(12, parseInt(opt('--colors', '6'), 10) || 6));

if (!targetArg || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/extract-palette.mjs <image> [--colors 6] [--json]');
  process.exit(targetArg ? 0 : 2);
}
const target = resolve(targetArg);
if (!existsSync(target)) {
  console.error('palette: file not found: ' + target);
  process.exit(2);
}
const mimeByExt = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif',
};
const mime = mimeByExt[extname(target).toLowerCase()];
if (!mime) {
  console.error('palette: unsupported image extension: ' + extname(target));
  process.exit(2);
}
const dataUrl = 'data:' + mime + ';base64,' + readFileSync(target).toString('base64');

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
  console.error('palette: Chrome / Edge / Chromium not found. Pass --chrome <path> or set CHROME_PATH.');
  process.exit(2);
}
if (typeof WebSocket === 'undefined') {
  console.error('palette: Node 22+ is required (global WebSocket missing).');
  process.exit(2);
}

const profile = mkdtempSync(join(tmpdir(), 'social-card-palette-'));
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
  const expression = `(async () => {
    const img = new Image();
    img.src = ${JSON.stringify(dataUrl)};
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = () => rej(new Error('image decode failed'));
    });
    const maxSide = 480;
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    const buckets = new Map();
    let total = 0;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 32) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      let bkt = buckets.get(key);
      if (!bkt) { bkt = { r: 0, g: 0, b: 0, n: 0 }; buckets.set(key, bkt); }
      bkt.r += r; bkt.g += g; bkt.b += b; bkt.n++;
      total++;
    }
    const centers = Array.from(buckets.values())
      .sort((a, b) => b.n - a.n)
      .slice(0, ${colorCount})
      .map((b) => ({ r: b.r / b.n, g: b.g / b.n, b: b.b / b.n }));
    if (!centers.length) return { width: img.naturalWidth, height: img.naturalHeight, colors: [] };
    const assign = new Array(centers.length).fill(0);
    const sums = centers.map(() => ({ r: 0, g: 0, b: 0, n: 0 }));
    for (let iter = 0; iter < 8; iter++) {
      sums.forEach((s) => { s.r = 0; s.g = 0; s.b = 0; s.n = 0; });
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 32) continue;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        let best = 0, bestD = Infinity;
        for (let k = 0; k < centers.length; k++) {
          const dr = r - centers[k].r, dg = g - centers[k].g, db = b - centers[k].b;
          const d = dr * dr + dg * dg + db * db;
          if (d < bestD) { bestD = d; best = k; }
        }
        sums[best].r += r; sums[best].g += g; sums[best].b += b; sums[best].n++;
      }
      for (let k = 0; k < centers.length; k++) {
        if (sums[k].n > 0) {
          centers[k] = { r: sums[k].r / sums[k].n, g: sums[k].g / sums[k].n, b: sums[k].b / sums[k].n };
          assign[k] = sums[k].n;
        } else assign[k] = 0;
      }
    }
    const hex = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    const lum = (c) => {
      const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
    };
    const colors = centers.map((c, i) => ({
      hex: '#' + hex(c.r) + hex(c.g) + hex(c.b),
      rgb: [Math.round(c.r), Math.round(c.g), Math.round(c.b)],
      share: total ? Math.round((assign[i] / total) * 1000) / 10 : 0,
      luminance: Math.round(lum(c) * 1000) / 1000,
    })).filter((c) => c.share > 0).sort((a, b) => b.share - a.share);
    return { width: img.naturalWidth, height: img.naturalHeight, colors: colors };
  })()`;
  const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails) throw new Error((exceptionDetails.exception && exceptionDetails.exception.description) || exceptionDetails.text || 'palette extraction failed');
  const out = result.value;
  cdp.close();
  if (jsonMode) {
    console.log(JSON.stringify(out, null, 2));
  } else {
    console.log('palette: ' + target + ' (' + out.width + 'x' + out.height + ')');
    for (const c of out.colors) {
      console.log('  ' + c.hex + '  ' + String(c.share).padStart(5) + '%  lum ' + c.luminance);
    }
  }
} catch (err) {
  console.error('palette: ' + err.message);
  process.exitCode = 1;
} finally {
  proc.kill();
  await new Promise((res) => { proc.once('exit', res); setTimeout(res, 800); });
  for (let i = 0; i < 3; i++) {
    try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); }
  }
}
