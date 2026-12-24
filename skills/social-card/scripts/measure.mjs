#!/usr/bin/env node
// Automated pass of the visual QA checklist: opens a workbench page in headless Chrome
// and measures every .card against the readability floor, fill rules and overflow checks.
// Usage: node scripts/measure.mjs <workbench.html> [--json] [--chrome <path>]
// Requires Node 22+ (global WebSocket) and Chrome / Edge / Chromium.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const targetArg = args.find((a) => !a.startsWith('--'));
const chromeArg = args.includes('--chrome') ? args[args.indexOf('--chrome') + 1] : null;

if (!targetArg || flags.has('--help') || flags.has('-h')) {
  console.error('Usage: node scripts/measure.mjs <workbench.html> [--json] [--chrome <path>]');
  process.exit(targetArg ? 0 : 2);
}

const target = resolve(targetArg);
if (!existsSync(target)) {
  console.error('measure: file not found: ' + target);
  process.exit(2);
}

function findChrome() {
  if (chromeArg && existsSync(chromeArg)) return chromeArg;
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
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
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

const MEASURE_SRC = String.raw`(() => {
  const topbar = document.querySelector('.topbar');
  if (topbar) topbar.style.display = 'none';
  document.querySelectorAll('.card-slot-label').forEach((el) => { el.style.display = 'none'; });
  const world = document.getElementById('world');
  if (world) world.style.transform = 'none';

  const TOL = 2;
  const pct = (v, w) => Math.round((v / w) * 1000) / 10;
  const isVisible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const hasPaint = (el) => {
    const cs = getComputedStyle(el);
    const bg = cs.backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return true;
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      if (parseFloat(cs['border' + side + 'Width']) > 0 && cs['border' + side + 'Style'] !== 'none') return true;
    }
    return false;
  };
  const parseColor = (s) => {
    const m = /rgba?\(([^)]+)\)/.exec(s || '');
    if (!m) return null;
    const p = m[1].split(',').map((v) => parseFloat(v));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const bgOf = (el) => {
    let node = el;
    while (node && node.nodeType === 1) {
      const cs = getComputedStyle(node);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      const c = parseColor(cs.backgroundColor);
      if (c && c.a > 0.9) return c;
      node = node.parentElement;
    }
    return null;
  };
  const GENERIC_FONT = /(^|,\s*)(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-serif|ui-sans-serif|ui-monospace)\s*$/i;

  return Array.from(document.querySelectorAll('.card')).map((card) => {
    const cr = card.getBoundingClientRect();
    const cw = card.clientWidth, ch = card.clientHeight;
    const out = { id: card.id || '(no id)', width: cw, height: ch, fails: [], warns: [], info: {} };
    if (!cw || !ch) { out.fails.push('card has zero size'); return out; }
    if (card.scrollWidth > cw + TOL || card.scrollHeight > ch + TOL) {
      out.fails.push('card content overflows: ' + card.scrollWidth + 'x' + card.scrollHeight + ' > ' + cw + 'x' + ch);
    }

    const els = Array.from(card.querySelectorAll('*'));
    const contentRects = [];
    let minLeft = Infinity, minTop = Infinity, minRight = Infinity, minBottom = Infinity;
    let minFont = Infinity, minFontText = '';
    let heroSize = 0, heroText = '';
    let textCount = 0, belowBody = 0;
    const copyTexts = [];
    const copyRects = [];

    for (const el of els) {
      if (!isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const tag = el.tagName.toLowerCase();
      const cls = typeof el.className === 'string' ? el.className : '';

      if (cs.overflow !== 'visible' || cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
        if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + TOL) {
          out.warns.push('box narrower than its content (clipped?): <' + tag + ' class="' + cls + '"> ' + el.scrollWidth + ' > ' + el.clientWidth);
        }
        if (el.clientHeight > 0 && el.scrollHeight > el.clientHeight + TOL) {
          out.warns.push('box shorter than its content (clipped?): <' + tag + ' class="' + cls + '"> ' + el.scrollHeight + ' > ' + el.clientHeight);
        }
      }

      const left = r.left - cr.left, top = r.top - cr.top;
      const right = cr.right - r.right, bottom = cr.bottom - r.bottom;
      const text = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent)
        .join('')
        .trim();
      minLeft = Math.min(minLeft, left); minTop = Math.min(minTop, top);
      minRight = Math.min(minRight, right); minBottom = Math.min(minBottom, bottom);

      if (text) {
        textCount++;
        if (/。$/.test(text)) out.fails.push('trailing full stop on "' + text.slice(0, 24) + '" — on-card copy omits 。');
        copyTexts.push(text.replace(/\s+/g, ' '));
        if (left < -TOL || top < -TOL || right < -TOL || bottom < -TOL) {
          out.fails.push('text outside card: "' + text.slice(0, 24) + '"');
        }
        const fs = parseFloat(cs.fontSize);
        const ratio = fs / cw;
        if (fs > heroSize) { heroSize = fs; heroText = text.replace(/\s+/g, ' '); }
        if (ratio < minFont) { minFont = ratio; minFontText = text.slice(0, 24); }
        if (ratio < 0.026 - 0.0005) {
          out.fails.push('font ' + fs + 'px = ' + pct(fs, cw) + '% of width (<2.6% note floor) on "' + text.slice(0, 24) + '"');
        }
        if (ratio < 0.032 - 0.0005) belowBody++;
        copyRects.push({ el, r, text: text.replace(/\s+/g, ' ') });
        const fg = parseColor(cs.color);
        const bg = fg ? bgOf(el) : null;
        if (fg && bg && fg.a > 0.9 && cs.position !== 'absolute') {
          const l1 = lum(fg), l2 = lum(bg);
          const contrast = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          if (contrast < 3) out.warns.push('low contrast ' + contrast.toFixed(1) + ':1 on "' + text.slice(0, 24) + '"');
          else if (contrast < 4.5 && ratio < 0.04) out.warns.push('contrast ' + contrast.toFixed(1) + ':1 on small text "' + text.slice(0, 24) + '"');
        }
        const family = cs.fontFamily || '';
        if (family && !GENERIC_FONT.test(family.trim())) {
          out.fails.push('font-family missing generic fallback on "' + text.slice(0, 24) + '": ' + family);
        }
      } else if (left < -TOL || top < -TOL || right < -TOL || bottom < -TOL) {
        out.warns.push('element extends past card edge (bleed): <' + tag + ' class="' + cls + '">');
      }

      if (text || hasPaint(el)) {
        contentRects.push({ x0: left, y0: top, x1: cw - right, y1: ch - bottom });
      }
    }

    if (textCount === 0) out.fails.push('card has no visible text');
    const BANNED_COPY = /\bTEMPLATE\b|\bYOUR BRAND\b|\bLOREM IPSUM\b|\bPROPORTION\b|\bCOMPARISON\b|\bSEQUENCE\b|^\s*\d{1,2}\s+\/\s+\d{1,2}\s*$/i;
    for (const t of copyTexts) {
      if (BANNED_COPY.test(t)) out.fails.push('process/placeholder copy: "' + t.slice(0, 24) + '"');
    }
    const sourceCounts = new Map();
    for (const t of copyTexts) {
      if (!/OPENROUTER|STATE OF AI|©|SOURCE\s*:/i.test(t)) continue;
      const key = t.trim().toLowerCase();
      sourceCounts.set(key, (sourceCounts.get(key) || 0) + 1);
    }
    for (const [key, count] of sourceCounts) {
      if (count > 1) out.warns.push('duplicate source label "' + key.slice(0, 32) + '" appears ' + count + ' times');
    }
    for (let i = 0; i < copyRects.length; i++) {
      for (let j = i + 1; j < copyRects.length; j++) {
        const a = copyRects[i], b = copyRects[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        const minArea = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
        if (ix > 8 && iy > 8 && ix * iy > minArea * 0.2) {
          out.warns.push('text overlap: "' + a.text.slice(0, 18) + '" and "' + b.text.slice(0, 18) + '"');
        }
      }
    }
    const emptyGroups = new Map();
    for (const el of els) {
      if (!isVisible(el) || el.children.length > 0) continue;
      const directText = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent)
        .join('')
        .trim();
      if (directText) continue;
      if (el.getAttribute('aria-label') || el.getAttribute('title')) continue;
      if (el.closest('[data-encoding], [data-visual], [role="img"], [aria-label]')) continue;
      if (!hasPaint(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      const cs = getComputedStyle(el);
      const bg = cs.backgroundColor;
      if (!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') continue;
      const key = Math.round(r.width) + 'x' + Math.round(r.height) + '|' + bg;
      const g = emptyGroups.get(key) || {
        count: 0,
        cls: typeof el.className === 'string' && el.className ? el.className.split(' ')[0] : '',
      };
      g.count++;
      emptyGroups.set(key, g);
    }
    for (const [key, g] of emptyGroups) {
      if (g.count >= 9) {
        const [size] = key.split('|');
        out.fails.push(
          'unlabeled repeated blocks (' + g.count + '× ' + size + (g.cls ? ' .' + g.cls : '') +
          ') — decorative tally/grid; label or group each unit, or remove'
        );
      }
    }

    out.info.minFontPx = minFont === Infinity ? 0 : Math.round(minFont * cw);
    out.info.minFontPct = minFont === Infinity ? 0 : pct(minFont * cw, cw);
    out.info.minFontText = minFontText;
    out.info.hero = heroText;
    out.info.belowBodyCount = belowBody;
    out.info.children = Array.from(card.children).map((el) => {
      const r = el.getBoundingClientRect();
      return {
        el: el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : ''),
        top: Math.round(r.top - cr.top),
        bottom: Math.round(r.bottom - cr.top),
      };
    });

    const margins = {
      left: Math.round(minLeft), top: Math.round(minTop),
      right: Math.round(minRight), bottom: Math.round(minBottom),
    };
    out.info.marginsPx = margins;
    for (const side of ['left', 'right', 'top', 'bottom']) {
      if (margins[side] > cw * 0.05) {
        out.fails.push(side + ' outer margin ' + margins[side] + 'px = ' + pct(margins[side], cw) + '% of width (>5%)');
      }
    }

    const G = 24;
    const cellW = cw / G, cellH = ch / G;
    const rowEmpty = new Array(G).fill(0);
    let emptyCells = 0;
    for (let gy = 0; gy < G; gy++) {
      for (let gx = 0; gx < G; gx++) {
        const x0 = gx * cellW, x1 = x0 + cellW;
        const y0 = gy * cellH, y1 = y0 + cellH;
        let covered = false;
        for (const r of contentRects) {
          if (r.x0 < x1 && r.x1 > x0 && r.y0 < y1 && r.y1 > y0) { covered = true; break; }
        }
        if (!covered) { emptyCells++; rowEmpty[gy]++; }
      }
    }
    let run = 0, bestRun = 0, bestEnd = 0;
    for (let gy = 0; gy < G; gy++) {
      if (rowEmpty[gy] >= G - 1) { run++; if (run > bestRun) { bestRun = run; bestEnd = gy; } } else run = 0;
    }
    const emptyPct = Math.round((emptyCells / (G * G)) * 100);
    const bandPct = Math.round((bestRun / G) * 100);
    out.info.emptyPct = emptyPct;
    out.info.emptyBandPct = bandPct;
    if (bestRun > 0) {
      out.info.emptyBandRows = [
        Math.round((bestEnd - bestRun + 1) * cellH),
        Math.round((bestEnd + 1) * cellH),
      ];
    }
    if (bandPct > 8 && card.getAttribute('data-whitespace') !== 'hero-field') {
      out.warns.push('empty band ' + bandPct + '% of card area (declared hero-field whitespace exempts this)');
    }

    out.fails = [...new Set(out.fails)];
    out.warns = [...new Set(out.warns)];
    return out;
  });
})()`;

async function launch(chromePath) {
  const profile = mkdtempSync(join(tmpdir(), 'social-card-measure-'));
  const proc = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', '--disable-extensions',
    '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank',
  ], { stdio: 'ignore' });

  const portFile = join(profile, 'DevToolsActivePort');
  let port = null;
  for (let i = 0; i < 150; i++) {
    if (existsSync(portFile)) {
      port = readFileSync(portFile, 'utf8').split('\n')[0].trim();
      if (port) break;
    }
    await sleep(100);
  }
  if (!port) {
    proc.kill();
    rmSync(profile, { recursive: true, force: true });
    throw new Error('Chrome did not expose a DevTools port');
  }
  return { proc, profile, port };
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 0;
    const pending = new Map();
    const listeners = new Map();

    ws.addEventListener('open', () => {
      resolve({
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

async function main() {
  const chromePath = findChrome();
  if (!chromePath) {
    console.error('measure: Chrome / Edge / Chromium not found. Pass --chrome <path> or set CHROME_PATH.');
    process.exit(2);
  }
  if (typeof WebSocket === 'undefined') {
    console.error('measure: Node 22+ is required (global WebSocket missing).');
    process.exit(2);
  }

  const { proc, profile, port } = await launch(chromePath);
  try {
    const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    const page = targets.find((t) => t.type === 'page');
    if (!page) throw new Error('no page target');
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
      expression: MEASURE_SRC,
      returnByValue: true,
      awaitPromise: true,
    });
    cdp.close();

    if (exceptionDetails) throw new Error(exceptionDetails.text || 'evaluation failed');
    const cards = result.value;
    if (!Array.isArray(cards) || cards.length === 0) {
      console.error('measure: no .card elements found in ' + target);
      process.exit(2);
    }

    if (cards.length > 1) {
      const heroMap = new Map();
      for (const c of cards) {
        const h = ((c.info && c.info.hero) || '').trim().toLowerCase();
        if (!h) continue;
        if (!heroMap.has(h)) heroMap.set(h, []);
        heroMap.get(h).push(c.id);
      }
      for (const [h, ids] of heroMap) {
        if (ids.length < 2) continue;
        for (const c of cards) {
          if (ids.includes(c.id)) c.warns.push('duplicate hero copy "' + h.slice(0, 32) + '" across cards: ' + ids.join(', '));
        }
      }
    }

    if (flags.has('--json')) {
      console.log(JSON.stringify(cards, null, 2));
    } else {
      let fails = 0, warns = 0;
      console.log('measure: ' + cards.length + ' card(s) in ' + target);
      for (const c of cards) {
        fails += c.fails.length;
        warns += c.warns.length;
        const status = c.fails.length ? 'FAIL' : 'PASS';
        console.log(
          '  ' + status.padEnd(4) + ' ' + c.id + '  ' + c.width + '×' + c.height +
          '  min font ' + c.info.minFontPx + 'px (' + c.info.minFontPct + '%)' +
          '  empty ' + c.info.emptyPct + '%' +
          '  band ' + c.info.emptyBandPct + '%'
        );
        for (const f of c.fails) console.log('         FAIL  ' + f);
        for (const w of c.warns) console.log('         warn  ' + w);
      }
      console.log('measure: ' + fails + ' FAIL, ' + warns + ' WARN');
      if (fails > 0) process.exitCode = 1;
    }
  } finally {
    proc.kill();
    await new Promise((res) => { proc.once('exit', res); setTimeout(res, 800); });
    for (let i = 0; i < 3; i++) {
      try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); }
    }
  }
}

main().catch((err) => {
  console.error('measure: ' + err.message);
  process.exit(2);
});
