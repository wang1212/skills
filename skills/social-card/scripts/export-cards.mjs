#!/usr/bin/env node
// Batch-export every .card in a social-card workbench to PNG using headless Chrome.
// Usage: node scripts/export-cards.mjs <workbench.html> --out-dir <dir> [--scale 2] [--selector .card]
// Requires Node 22+ (global WebSocket) and Chrome / Edge / Chromium.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const targetArg = args.find((a, i) => !a.startsWith('--') && !['--out-dir', '--scale', '--selector', '--chrome'].includes(args[i - 1]));
const outDirArg = opt('--out-dir');
const scale = Math.max(0.5, Math.min(4, Number(opt('--scale', '2')) || 2));
const selector = opt('--selector', '.card');
const pdfMode = args.includes('--pdf');
const zipMode = args.includes('--zip');

if (!targetArg || !outDirArg || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/export-cards.mjs <workbench.html> --out-dir <dir> [--scale 2] [--selector .card] [--pdf] [--zip]');
  process.exit(targetArg && outDirArg ? 0 : 2);
}
const target = resolve(targetArg);
if (!existsSync(target)) {
  console.error('export-cards: file not found: ' + target);
  process.exit(2);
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

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function makeZip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const file of files) {
    const name = Buffer.from(file.name, 'utf8');
    const data = file.data;
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, name, data);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);
    offset += local.length + name.length + data.length;
  }
  const centralSize = centrals.reduce((n, b) => n + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...locals, ...centrals, end]);
}

function connect(wsUrl) {
  return new Promise((resolveConn, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 0;
    const pending = new Map();
    const listeners = new Map();
    ws.addEventListener('open', () => {
      resolveConn({
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const id = ++seq;
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        on(method, fn) {
          if (!listeners.has(method)) listeners.set(method, []);
          listeners.get(method).push(fn);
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
      } else if (msg.method && listeners.has(msg.method)) {
        for (const fn of listeners.get(msg.method)) fn(msg.params);
      }
    });
  });
}

const chromePath = findChrome();
if (!chromePath) {
  console.error('export-cards: Chrome / Edge / Chromium not found. Pass --chrome <path> or set CHROME_PATH.');
  process.exit(2);
}
if (typeof WebSocket === 'undefined') {
  console.error('export-cards: Node 22+ is required (global WebSocket missing).');
  process.exit(2);
}

const profile = mkdtempSync(join(tmpdir(), 'social-card-export-'));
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
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  const loaded = new Promise((res) => cdp.on('Page.loadEventFired', res));
  await cdp.send('Page.navigate', { url: pathToFileURL(target).href });
  await Promise.race([loaded, sleep(15000)]);
  await cdp.send('Runtime.evaluate', {
    expression: 'document.fonts ? document.fonts.ready.then(() => true) : true',
    awaitPromise: true,
  }).catch(() => {});
  await sleep(400);

  const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
    expression: `(async () => {
      document.querySelectorAll('.topbar, .card-slot-label').forEach((el) => { el.style.display = 'none'; });
      const surface = document.getElementById('surface');
      if (surface) { surface.style.top = '0'; surface.style.left = '0'; surface.style.overflow = 'visible'; }
      const world = document.getElementById('world');
      if (world) world.style.transform = 'none';
      await new Promise((r) => requestAnimationFrame(() => r()));
      const cards = Array.from(document.querySelectorAll(${JSON.stringify(selector)}));
      return cards.map((el, i) => {
        const r = el.getBoundingClientRect();
        return { id: el.id || ('card-' + (i + 1)), x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height };
      });
    })()`,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.text || 'failed to collect cards');
  const cards = (result && result.value) || [];
  if (!cards.length) throw new Error('no cards matched ' + selector);

  const used = new Set();
  const exported = [];
  for (const card of cards) {
    let name = String(card.id).replace(/[^a-zA-Z0-9._-]+/g, '-') || 'card';
    if (used.has(name)) name = name + '-' + (used.size + 1);
    used.add(name);
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: Math.ceil(Number(card.width)),
      height: Math.ceil(Number(card.height)),
      deviceScaleFactor: scale,
      mobile: false,
    });
    await sleep(120);
    await cdp.send('Runtime.evaluate', {
      expression: `(async () => {
        document.querySelectorAll('.topbar, .card-slot-label').forEach((el) => { el.style.display = 'none'; });
        const surface = document.getElementById('surface');
        if (surface) { surface.style.top = '0'; surface.style.left = '0'; surface.style.overflow = 'visible'; }
        const world = document.getElementById('world');
        if (world) world.style.transform = 'translate(' + (-${Number(card.x)}) + 'px,' + (-${Number(card.y)}) + 'px)';
        await new Promise((r) => requestAnimationFrame(() => r()));
        return true;
      })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const png = Buffer.from(shot.data, 'base64');
    const outFile = join(outDir, name + '.png');
    writeFileSync(outFile, png);
    exported.push({ name: name + '.png', data: png });
    console.log('export-cards: ' + outFile + '  ' + Math.round(card.width * scale) + 'x' + Math.round(card.height * scale));
    if (pdfMode) {
      const pdf = await cdp.send('Page.printToPDF', {
        printBackground: true,
        preferCSSPageSize: false,
        paperWidth: Number(card.width) / 96,
        paperHeight: Number(card.height) / 96,
        marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0,
        scale: 1,
        pageRanges: '1',
      });
      const pdfBuf = Buffer.from(pdf.data, 'base64');
      const pdfFile = join(outDir, name + '.pdf');
      writeFileSync(pdfFile, pdfBuf);
      exported.push({ name: name + '.pdf', data: pdfBuf });
      console.log('export-cards: ' + pdfFile);
    }
  }
  if (zipMode) {
    const zipFile = join(outDir, 'cards.zip');
    writeFileSync(zipFile, makeZip(exported));
    console.log('export-cards: ' + zipFile + ' (' + exported.length + ' file(s))');
  }
  cdp.close();
} catch (err) {
  console.error('export-cards: ' + err.message);
  process.exitCode = 1;
} finally {
  proc.kill();
  await new Promise((res) => { proc.once('exit', res); setTimeout(res, 800); });
  for (let i = 0; i < 3; i++) {
    try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); }
  }
}
