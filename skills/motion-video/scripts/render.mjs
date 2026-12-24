#!/usr/bin/env node
// Deterministic HTML-to-MP4 renderer: seeks the page frame by frame in headless
// Chrome, captures screenshots, and pipes them to ffmpeg. Zero npm dependencies.
// Usage: node scripts/render.mjs <video.html> [-o out.mp4] [options]
// Requires Node 22+, Chrome / Edge / Chromium, and ffmpeg.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const targetArg = args.find((a, i) => !a.startsWith('--') && !['-o', '--fps', '--duration', '--poster', '--poster-at', '--cover', '--cover-at', '--samples', '--audio', '--voice', '--bgm', '--bgm-volume', '--crf', '--ffmpeg', '--chrome', '--width', '--height', '--at', '--at-dir', '--format', '--motion-blur'].includes(args[i - 1]));

if (!targetArg || flag('--help') || flag('-h')) {
  console.error('Usage: node scripts/render.mjs <video.html> [-o out.mp4] [--fps 30] [--duration 8] [--width 1080] [--height 1920] [--format mp4|webm|gif|apng|mov] [--alpha] [--motion-blur 3] [--poster poster.png] [--poster-at 4] [--cover cover.png] [--cover-at 0] [--samples dir] [--at 2.6,7.5] [--at-dir dir] [--audio track.mp3] [--voice voice.m4a] [--bgm bgm.mp3] [--bgm-volume 0.28] [--crf 18] [--png] [--check] [--ffmpeg path] [--chrome path]');
  process.exit(targetArg ? 0 : 2);
}

const target = resolve(targetArg);
if (!existsSync(target)) {
  console.error('render: file not found: ' + target);
  process.exit(2);
}

const formatArg = String(opt('--format', 'mp4') || 'mp4').toLowerCase();
const FORMATS = ['mp4', 'webm', 'gif', 'apng', 'mov'];
if (!FORMATS.includes(formatArg)) {
  console.error('render: unsupported --format "' + formatArg + '" (use mp4, webm, gif, apng or mov).');
  process.exit(2);
}
const alphaMode = flag('--alpha');
if (alphaMode && !['webm', 'mov'].includes(formatArg)) {
  console.error('render: --alpha requires --format webm or --format mov.');
  process.exit(2);
}
const motionBlur = Math.max(0, Math.min(8, parseInt(opt('--motion-blur', '0'), 10) || 0));
if (alphaMode && motionBlur > 0) {
  console.error('render: --motion-blur is not supported with --alpha.');
  process.exit(2);
}
const outArg = opt('-o', opt('--out', target.replace(/\.html?$/i, '.' + formatArg)));
const posterArg = opt('--poster');
const coverArg = opt('--cover');
const samplesArg = opt('--samples');
const atArg = opt('--at');
const atDirArg = opt('--at-dir');
const audioArg = opt('--audio');
const voiceArg = opt('--voice');
const bgmArg = opt('--bgm');
const bgmVolume = Number(opt('--bgm-volume', '0.28')) || 0.28;
const checkMode = flag('--check');
const pngMode = flag('--png');
const crf = opt('--crf', '18');
const chromeArg = opt('--chrome');
const ffmpegArg = opt('--ffmpeg');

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
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
    );
  } else {
    for (const bin of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
      const found = spawnSync('which', [bin], { encoding: 'utf8' });
      if (found.status === 0 && found.stdout.trim()) candidates.push(found.stdout.trim());
    }
  }
  return candidates.find((c) => existsSync(c)) || null;
}

function findFfmpeg() {
  if (ffmpegArg && existsSync(ffmpegArg)) return ffmpegArg;
  if (process.env.FFMPEG_PATH && existsSync(process.env.FFMPEG_PATH)) return process.env.FFMPEG_PATH;
  const found = spawnSync('which', ['ffmpeg'], { encoding: 'utf8' });
  return found.status === 0 && found.stdout.trim() ? found.stdout.trim() : null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch(chromePath) {
  const profile = mkdtempSync(join(tmpdir(), 'motion-video-render-'));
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
    console.error('render: Chrome / Edge / Chromium not found. Pass --chrome <path> or set CHROME_PATH.');
    process.exit(2);
  }
  if (typeof WebSocket === 'undefined') {
    console.error('render: Node 22+ is required (global WebSocket missing).');
    process.exit(2);
  }
  const ffmpegPath = checkMode || coverArg ? null : findFfmpeg();
  if (!checkMode && !coverArg && !ffmpegPath) {
    console.error('render: ffmpeg not found. Install it (macOS: brew install ffmpeg; Debian/Ubuntu: sudo apt install ffmpeg) or pass --ffmpeg <path>.');
    process.exit(2);
  }
  if (audioArg && !existsSync(resolve(audioArg))) {
    console.error('render: audio file not found: ' + resolve(audioArg));
    process.exit(2);
  }
  if (voiceArg && !existsSync(resolve(voiceArg))) {
    console.error('render: voice file not found: ' + resolve(voiceArg));
    process.exit(2);
  }
  if (bgmArg && !existsSync(resolve(bgmArg))) {
    console.error('render: bgm file not found: ' + resolve(bgmArg));
    process.exit(2);
  }
  if (audioArg && (voiceArg || bgmArg)) {
    console.error('render: use either --audio or --voice/--bgm, not both.');
    process.exit(2);
  }
  if (formatArg === 'gif' && (audioArg || voiceArg || bgmArg)) {
    console.error('render: gif has no audio track; drop --audio/--voice/--bgm.');
    process.exit(2);
  }
  if (formatArg === 'apng' && (audioArg || voiceArg || bgmArg)) {
    console.error('render: apng has no audio track; drop --audio/--voice/--bgm.');
    process.exit(2);
  }
  if (alphaMode && (voiceArg || bgmArg)) {
    console.error('render: --alpha supports --audio only, not --voice/--bgm.');
    process.exit(2);
  }

  const { proc, profile, port } = await launch(chromePath);
  try {
    const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    let page = targets.find((t) => t.type === 'page');
    if (!page) {
      page = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
    }
    if (!page) throw new Error('no page target');
    const cdp = await connect(page.webSocketDebuggerUrl);

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    if (alphaMode) {
      await cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    }
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: 'window.__MOTION_RENDER__ = true;',
    });
    const loaded = new Promise((res) => cdp.on('Page.loadEventFired', res));
    await cdp.send('Page.navigate', { url: pathToFileURL(target).href });
    await Promise.race([loaded, sleep(15000)]);
    await cdp.send('Runtime.evaluate', {
      expression: 'document.fonts ? document.fonts.ready.then(() => true) : true',
      awaitPromise: true,
    }).catch(() => {});
    await cdp.send('Runtime.evaluate', {
      expression: `(async () => {
        const media = Array.from(document.querySelectorAll('video, audio'));
        await Promise.all(media.map((el) => (el.readyState >= 1 ? true : new Promise((resolve) => {
          el.addEventListener('loadedmetadata', resolve, { once: true });
          el.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 8000);
        }))));
        return media.length;
      })()`,
      awaitPromise: true,
    }).catch(() => {});
    await sleep(300);

    const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        document.querySelectorAll('[data-render-hide]').forEach((el) => { el.style.display = 'none'; });
        const media = Array.from(document.querySelectorAll('video, audio'));
        media.forEach((el) => { try { el.muted = true; el.pause(); } catch {} });
        const root = document.querySelector('[data-video]');
        if (!root) return { error: 'no [data-video] root element found' };
        const r = root.getBoundingClientRect();
        const anims = document.getAnimations ? document.getAnimations({ subtree: true }).length : 0;
        let seekFn = null;
        let seekMode = 'animations';
        if (typeof window.seek === 'function') {
          seekFn = window.seek;
          seekMode = 'window.seek';
        } else if (typeof window.__timelines === 'function') {
          seekFn = window.__timelines;
          seekMode = 'window.__timelines';
        } else if (window.__timelines && typeof window.__timelines.seek === 'function') {
          seekFn = window.__timelines.seek.bind(window.__timelines);
          seekMode = 'window.__timelines';
        }
        window.__motionSeek = seekFn;
        return {
          width: Number(root.dataset.width) || Math.round(r.width),
          height: Number(root.dataset.height) || Math.round(r.height),
          fps: Number(root.dataset.fps) || 30,
          duration: Number(root.dataset.duration) || 0,
          rect: { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height },
          hasSeek: !!seekFn,
          seekMode,
          media: media.length,
          animations: anims,
        };
      })()`,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.text || 'failed to read video metadata');
    const meta = result.value;
    if (!meta || meta.error) throw new Error(meta ? meta.error : 'failed to read video metadata');

    const width = Number(opt('--width', meta.width)) || 1080;
    const height = Number(opt('--height', meta.height)) || 1920;
    const fps = Number(opt('--fps', meta.fps)) || 30;
    const duration = Number(opt('--duration', meta.duration)) || 0;
    if (duration <= 0) {
      console.error('render: [data-video] needs data-duration="<seconds>" (or pass --duration).');
      process.exit(2);
    }
    if (!meta.hasSeek && meta.animations === 0) {
      console.error('render: no window.seek(t) / window.__timelines and no CSS/WAAPI animations found — nothing to render.');
      process.exit(2);
    }
    if (Math.abs(meta.rect.width - width) > 1 || Math.abs(meta.rect.height - height) > 1) {
      console.error('render: [data-video] size is ' + meta.rect.width + 'x' + meta.rect.height + ' but data-width/height says ' + width + 'x' + height + '.');
      process.exit(2);
    }

    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        if (document.getAnimations) document.getAnimations({ subtree: true }).forEach((a) => a.pause());
        return true;
      })()`,
      returnByValue: true,
    }).catch(() => {});
    await sleep(100);

    const { result: rectRes } = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const root = document.querySelector('[data-video]');
        const r = root.getBoundingClientRect();
        return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height };
      })()`,
      returnByValue: true,
    });
    const clip = { ...rectRes.value, scale: 1 };
    const totalFrames = Math.max(1, Math.round(duration * fps));

    async function captureAt(seconds, format = 'png') {
      const { exceptionDetails: ex } = await cdp.send('Runtime.evaluate', {
        expression: `(async (t) => {
          if (window.__motionSeek) window.__motionSeek(t);
          else if (document.getAnimations) {
            for (const a of document.getAnimations({ subtree: true })) { a.pause(); a.currentTime = t * 1000; }
          }
          const media = Array.from(document.querySelectorAll('video, audio'));
          await Promise.all(media.map((el) => new Promise((resolve) => {
            if (el.readyState < 1) { resolve(); return; }
            const start = Number(el.dataset.start) || 0;
            const dur = Number.isFinite(el.duration) ? el.duration : 0;
            const local = Math.max(0, Math.min(Math.max(0, dur - 0.001), t - start));
            if (!el.seeking && Math.abs(el.currentTime - local) < 0.001) { resolve(); return; }
            let timer = null;
            const done = () => { if (timer) clearTimeout(timer); resolve(); };
            el.addEventListener('seeked', done, { once: true });
            timer = setTimeout(done, 2000);
            try { el.currentTime = local; } catch { done(); }
          })));
          await new Promise((r) => requestAnimationFrame(() => r()));
          return true;
        })(${Number(seconds)})`,
        awaitPromise: true,
      });
      if (ex) throw new Error((ex.exception && ex.exception.description) || ex.text || 'seek failed');
      const shot = await cdp.send('Page.captureScreenshot', {
        format,
        ...(format === 'jpeg' ? { quality: 92 } : {}),
        ...(alphaMode ? {} : { captureBeyondViewport: true, clip }),
      });
      return Buffer.from(shot.data, 'base64');
    }

    if (coverArg) {
      const coverAt = Number(opt('--cover-at', 0)) || 0;
      const buf = await captureAt(Math.min(Math.max(0, coverAt), Math.max(0, duration - 1 / fps)));
      mkdirSync(dirname(resolve(coverArg)), { recursive: true });
      writeFileSync(resolve(coverArg), buf);
      console.log('render: cover written to ' + resolve(coverArg));
      cdp.close();
      return;
    }

    if (checkMode && meta.hasSeek) {
      const scan = await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const errs = [];
          const fn = window.__motionSeek;
          if (typeof fn !== 'function') return errs;
          const end = ${duration} - 0.001;
          for (let t = 0; t <= end + 0.25; t += 0.25) {
            try { fn(Math.min(t, end)); } catch (e) { errs.push({ t: Number(t.toFixed(2)), msg: String((e && e.message) || e) }); if (errs.length >= 5) break; }
          }
          return errs;
        })()`,
        returnByValue: true,
      });
      const errs = (scan.result && scan.result.value) || [];
      if (errs.length) {
        for (const e of errs) console.error('  FAIL  seek(' + e.t + 's): ' + e.msg);
        process.exitCode = 1;
        cdp.close();
        return;
      }
    }

    if (samplesArg) {
      mkdirSync(resolve(samplesArg), { recursive: true });
      for (let i = 0; i < 5; i++) {
        const t = (duration * i) / 4;
        const buf = await captureAt(Math.min(t, duration - 1 / fps));
        writeFileSync(resolve(samplesArg, `sample-${i}.png`), buf);
      }
      console.log('render: samples written to ' + resolve(samplesArg));
    }

    if (posterArg) {
      const posterAt = Number(opt('--poster-at', 0)) || 0;
      const buf = await captureAt(Math.min(Math.max(0, posterAt), duration - 1 / fps));
      mkdirSync(dirname(resolve(posterArg)), { recursive: true });
      writeFileSync(resolve(posterArg), buf);
      console.log('render: poster written to ' + resolve(posterArg));
      const capRes = await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const el = document.querySelector('.cue, [data-caption], .caption-wrap');
          if (!el) return '';
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return '';
          return (el.textContent || '').trim();
        })()`,
        returnByValue: true,
      });
      const capText = capRes && capRes.result && capRes.result.value;
      if (capText) {
        console.error('  WARN  poster frame shows caption "' + capText.slice(0, 24) + '" — design a standalone cover page and export with --cover');
      }
      console.log('render: note: --poster is a video-frame still for platform thumbnails; covers use --cover on a standalone cover page (references/cover.md)');
    }

    if (atArg) {
      const times = atArg.split(',').map((v) => Number(v.trim())).filter((v) => Number.isFinite(v) && v >= 0);
      if (!times.length) {
        console.error('render: --at needs comma-separated seconds, e.g. --at 1.5,4,8.');
        process.exit(2);
      }
      let atDir = atDirArg ? resolve(atDirArg) : null;
      if (!atDir && !checkMode) atDir = resolve(dirname(resolve(outArg)), 'frames');
      if (!atDir) {
        console.error('render: --at in --check mode needs --at-dir <dir>.');
        process.exit(2);
      }
      mkdirSync(atDir, { recursive: true });
      for (const t of times) {
        const sec = Math.min(t, duration - 1 / fps);
        const buf = await captureAt(sec, 'png');
        writeFileSync(join(atDir, 't' + sec.toFixed(2) + '.png'), buf);
      }
      console.log('render: ' + times.length + ' frame(s) written to ' + atDir);
    }

    if (checkMode) {
      const frames = [];
      for (let i = 0; i < 5; i++) {
        const t = Math.min((duration * i) / 4, duration - 1 / fps);
        frames.push(await captureAt(t, 'jpeg'));
      }
      const sizes = frames.map((b) => b.length);
      const hashes = new Set(frames.map((b) => b.toString('base64').slice(0, 4000)));
      const issues = [];
      const warnings = [];
      if (sizes.some((s) => s < 4000)) issues.push('some sampled frames look blank (tiny screenshot payload)');
      if (hashes.size === 1) issues.push('all sampled frames are identical (video is static)');
      if (duration > 1) {
        const tailStart = Math.max(0, duration - 1);
        const a = await captureAt(tailStart, 'jpeg');
        const b = await captureAt(Math.min(duration - 1 / fps, duration - 0.001), 'jpeg');
        if (!a.equals(b)) warnings.push('last 1s is not static: frame at ' + tailStart.toFixed(2) + 's differs from the final frame — hold the closing frame for at least 1s');
      }

      const auditAt = async (t, overlapOnly) => {
        const { result: auditRes, exceptionDetails: auditEx } = await cdp.send('Runtime.evaluate', {
          expression: `(async (t, overlapOnly) => {
            if (window.__motionSeek) window.__motionSeek(t);
            await new Promise((r) => requestAnimationFrame(() => r()));
            const root = document.querySelector('[data-video]');
            const rootRect = root.getBoundingClientRect();
            const parse = (s) => {
              const m = /rgba?\\(([^)]+)\\)/.exec(s || '');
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
                const c = parse(cs.backgroundColor);
                if (c && c.a > 0.9) return c;
                node = node.parentElement;
              }
              return null;
            };
            const shown = (el) => {
              const own = getComputedStyle(el);
              if (own.visibility === 'hidden') return false;
              let n = el;
              while (n && n.nodeType === 1) {
                const c = getComputedStyle(n);
                if (c.display === 'none' || parseFloat(c.opacity) < 0.05) return false;
                n = n.parentElement;
              }
              return true;
            };
            const found = [];
            const textRects = [];
            const texts = [];
            let minY = Infinity, maxY = -Infinity;
            for (const el of Array.from(root.querySelectorAll('*'))) {
              const text = (el.textContent || '').trim();
              if (!text || el.children.length > 0) continue;
              const cs = getComputedStyle(el);
              if (!shown(el)) continue;
              const r = el.getBoundingClientRect();
              if (r.width < 1 || r.height < 1) continue;
              const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/).join('.') : '';
              const tag = el.tagName.toLowerCase() + cls;
              const snippet = text.replace(/\\s+/g, ' ').slice(0, 24);
              const CHROME_CLASS = /(^|[-_])(top|topbar|header|foot|footer|footbar|kicker|eyebrow|meta|tip|rail|statusbar)([-_]|$)/i;
              let chromeClass = false;
              for (let n = el; n && n !== root; n = n.parentElement) {
                if (typeof n.className === 'string' && CHROME_CLASS.test(n.className)) { chromeClass = true; break; }
              }
              textRects.push({ el: el, r: r, snippet: snippet, tag: tag });
              if (/。$/.test(text.replace(/\s+$/, ''))) {
                found.push({ type: 'punct', detail: tag + ' "' + snippet + '" ends with a full stop — omit trailing 。 on captions and on-screen copy' });
              }
              texts.push({
                text: text.replace(/\\s+/g, ' '),
                snippet: snippet,
                tag: tag,
                top: (r.top - rootRect.top) / rootRect.height,
                bottom: (r.bottom - rootRect.top) / rootRect.height,
                size: parseFloat(cs.fontSize) / rootRect.width,
                chrome: chromeClass && !el.closest('[data-allow-chrome]')
              });
              if (overlapOnly) continue;
              if (!el.closest('.caption-wrap, .cue, [data-caption]')) {
                if (r.top < minY) minY = r.top;
                if (r.bottom > maxY) maxY = r.bottom;
              }
              const clipped = ['hidden', 'clip', 'auto', 'scroll'];
              if (clipped.includes(cs.overflow) || clipped.includes(cs.overflowX) || clipped.includes(cs.overflowY)) {
                if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) {
                  found.push({ type: 'overflow', detail: tag + ' "' + snippet + '" is clipped (' + el.scrollWidth + 'x' + el.scrollHeight + ' > ' + el.clientWidth + 'x' + el.clientHeight + ')' });
                }
              }
              if (r.left < rootRect.left - 2 || r.top < rootRect.top - 2 || r.right > rootRect.right + 2 || r.bottom > rootRect.bottom + 2) {
                found.push({ type: 'bounds', detail: tag + ' "' + snippet + '" extends outside [data-video]' });
              }
              const fg = parse(cs.color);
              const bg = fg ? bgOf(el) : null;
              if (fg && bg && fg.a > 0.9) {
                const l1 = lum(fg), l2 = lum(bg);
                const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
                if (ratio < 3) found.push({ type: 'contrast', detail: tag + ' "' + snippet + '" contrast ' + ratio.toFixed(1) + ':1' });
              }
            }
            const avoidEls = Array.from(root.querySelectorAll('[data-avoid]')).filter(shown);
            for (const avoid of avoidEls) {
              const ar = avoid.getBoundingClientRect();
              if (ar.width < 1 || ar.height < 1) continue;
              const acls = typeof avoid.className === 'string' && avoid.className.trim() ? '.' + avoid.className.trim().split(/\\s+/).join('.') : '';
              const atag = avoid.tagName.toLowerCase() + acls;
              for (const item of textRects) {
                if (avoid === item.el || avoid.contains(item.el) || item.el.contains(avoid)) continue;
                const ix = Math.min(item.r.right, ar.right) - Math.max(item.r.left, ar.left);
                const iy = Math.min(item.r.bottom, ar.bottom) - Math.max(item.r.top, ar.top);
                if (ix > 4 && iy > 4) {
                  found.push({ type: 'overlap', detail: item.tag + ' "' + item.snippet + '" overlaps [data-avoid] ' + atag });
                }
              }
            }
            if (!overlapOnly && maxY > minY) {
              const capEl = root.querySelector('.caption-wrap, .cue, [data-caption]');
              let availBottom = rootRect.bottom;
              if (capEl) {
                const capRect = capEl.getBoundingClientRect();
                if (capRect.height > 0 && capRect.top > rootRect.top + rootRect.height * 0.75) availBottom = capRect.top;
              }
              const bottomGap = (availBottom - maxY) / rootRect.height;
              const center = ((minY + maxY) / 2 - rootRect.top) / rootRect.height;
              if (bottomGap > 0.21) {
                found.push({ type: 'balance', detail: 'composition sits high: bottom content gap ' + Math.round(bottomGap * 100) + '% (content center at ' + Math.round(center * 100) + '% height)' });
              }
            }
            return { found: found, texts: texts };
          })(${Number(t)}, ${overlapOnly ? 'true' : 'false'})`,
          awaitPromise: true,
          returnByValue: true,
        });
        if (auditEx) throw new Error((auditEx.exception && auditEx.exception.description) || auditEx.text || 'layout audit failed');
        return (auditRes && auditRes.value) || { found: [], texts: [] };
      };

      const audited = new Map();
      const seenCopy = new Set();
      const textFrames = new Map();
      let textSampleCount = 0;
      const META_COPY = /静音.{0,4}(可读|看懂)|渲染.{0,4}(可复现|一致)|时间表写死|直接烧录|确定性逐帧|时间的纯函数|画面是时间|不靠 WebGL|终端渲染|\bTEMPLATE\b|\bYOUR BRAND\b|\bLOREM IPSUM\b|^\s*\d{1,2}\s+\/\s+\d{1,2}\s*$/i;
      const SOURCE_LINE = /来源|Source|数据来源|单位|©|Licensed|CC BY/i;
      const trackTexts = (texts) => {
        textSampleCount++;
        const frameKeys = new Set();
        for (const item of texts || []) {
          if (META_COPY.test(item.text)) {
            const detail = 'process/meta copy "' + item.snippet + '" (' + item.tag + ')';
            if (!seenCopy.has(detail)) {
              seenCopy.add(detail);
              issues.push(detail);
            }
          }
          const key = item.text;
          if (frameKeys.has(key)) continue;
          frameKeys.add(key);
          let rec = textFrames.get(key);
          if (!rec) {
            rec = { count: 0, snippet: item.snippet, tag: item.tag, top: item.top, bottom: item.bottom, size: item.size, chrome: !!item.chrome };
            textFrames.set(key, rec);
          }
          if (item.chrome) rec.chrome = true;
          rec.count++;
        }
      };
      for (const t of [0, Math.max(0, duration - 1 / fps)]) {
        const res = await auditAt(t, false);
        trackTexts(res.texts);
        for (const item of res.found) {
          if (!audited.has(item.detail)) audited.set(item.detail, item);
        }
      }
      for (let t = 0.5; t < duration; t += 0.5) {
        const tt = Math.min(t, duration - 1 / fps);
        const res = await auditAt(tt, true);
        trackTexts(res.texts);
        for (const item of res.found) {
          if (!audited.has(item.detail)) audited.set(item.detail, item);
        }
      }
      for (const rec of textFrames.values()) {
        if (!rec.chrome) continue;
        if (textSampleCount < 3 || rec.count < 3 || rec.count / textSampleCount < 0.5) continue;
        const center = (rec.top + rec.bottom) / 2;
        if (center >= 0.15 && center <= 0.85) continue;
        if (rec.size > 0.05) continue;
        if (SOURCE_LINE.test(rec.snippet)) continue;
        const detail = 'persistent top/bottom chrome text "' + rec.snippet + '" (' + rec.tag + ') in ' + rec.count + '/' + textSampleCount + ' frames';
        if (!audited.has(detail)) audited.set(detail, { type: 'chrome', detail });
      }
      for (const item of audited.values()) {
        if (item.type === 'contrast' || item.type === 'balance') warnings.push(item.detail);
        else issues.push(item.detail);
      }

      console.log(
        'render: check ' + width + 'x' + height + ' @ ' + fps + 'fps, ' + duration + 's, ' +
        totalFrames + ' frames, seek=' + meta.seekMode + (meta.media ? ', media=' + meta.media : '') +
        ', sample bytes=' + sizes.join('/')
      );
      for (const warning of warnings) console.error('  WARN  ' + warning);
      if (issues.length) {
        for (const issue of issues) console.error('  FAIL  ' + issue);
        process.exitCode = 1;
      } else {
        console.log('render: check PASS' + (warnings.length ? ' (with ' + warnings.length + ' warning(s))' : ''));
      }
      cdp.close();
      return;
    }

    const out = resolve(outArg);
    mkdirSync(dirname(out), { recursive: true });
    const hasVoice = !!voiceArg;
    const hasBgm = !!bgmArg;
    const hasAudio = !!(audioArg || hasVoice || hasBgm);
    const durSec = totalFrames / fps;
    const fadeStart = Math.max(0, durSec - 1.2).toFixed(2);
    const frameFormat = pngMode || alphaMode || formatArg === 'apng' ? 'png' : 'jpeg';
    const mbFilter = motionBlur > 0 ? ',tmix=frames=' + motionBlur : '';
    const ffArgs = [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'image2pipe', '-vcodec', frameFormat === 'png' ? 'png' : 'mjpeg', '-framerate', String(fps), '-i', '-',
    ];
    if (formatArg !== 'gif' && formatArg !== 'apng') {
      if (audioArg) ffArgs.push('-i', resolve(audioArg));
      else if (hasVoice) ffArgs.push('-i', resolve(voiceArg));
      else if (hasBgm) ffArgs.push('-stream_loop', '-1', '-i', resolve(bgmArg));
      if (hasVoice && hasBgm) ffArgs.push('-stream_loop', '-1', '-i', resolve(bgmArg));
    }

    if (formatArg === 'gif') {
      const gifFps = Math.min(fps, 20);
      const fc = `[0:v]fps=${gifFps},split[s0][s1];[s0]palettegen=max_colors=256:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`;
      ffArgs.push('-filter_complex', fc, '-loop', '0');
    } else if (formatArg === 'apng') {
      ffArgs.push('-vf', 'scale=in_range=full:out_range=full,format=rgba');
    } else if (alphaMode) {
      const pix = formatArg === 'mov' ? 'yuva444p10le' : 'yuva420p';
      ffArgs.push('-vf', `scale=in_range=full:out_range=full,format=${pix}`);
    } else if (hasVoice && hasBgm) {
      const fc = [
        `[0:v]scale=in_range=full:out_range=tv${mbFilter},format=yuv420p[vout]`,
        '[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,asplit=2[v][sc]',
        `[2:a]atrim=0:${durSec},asetpts=PTS-STARTPTS,volume=${bgmVolume},afade=t=in:st=0:d=0.4,afade=t=out:st=${fadeStart}:d=1.2[bg]`,
        '[bg][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[duck]',
        '[v][duck]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.70:attack=5:release=80:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.80:attack=5:release=50:level=disabled[a]',
      ].join(';');
      ffArgs.push('-filter_complex', fc, '-map', '[vout]', '-map', '[a]');
    } else {
      ffArgs.push('-vf', `scale=in_range=full:out_range=tv${mbFilter},format=yuv420p`);
    }

    if (formatArg === 'mp4') {
      ffArgs.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', String(crf), '-movflags', '+faststart');
    } else if (formatArg === 'webm') {
      ffArgs.push('-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(crf), '-row-mt', '1');
      if (alphaMode) ffArgs.push('-pix_fmt', 'yuva420p', '-auto-alt-ref', '0');
      else ffArgs.push('-pix_fmt', 'yuv420p');
    } else if (formatArg === 'mov') {
      ffArgs.push('-c:v', 'prores_ks', '-vendor', 'apl0');
      if (alphaMode) ffArgs.push('-profile:v', '4444', '-pix_fmt', 'yuva444p10le');
      else ffArgs.push('-profile:v', '3', '-pix_fmt', 'yuv422p10le');
    } else if (formatArg === 'gif') {
      ffArgs.push('-an');
    } else if (formatArg === 'apng') {
      ffArgs.push('-c:v', 'apng', '-plays', '0', '-pix_fmt', 'rgba');
    }

    if (hasAudio && formatArg !== 'gif' && formatArg !== 'apng') {
      if (hasVoice && hasBgm) {
        // loudnorm is already in the filter_complex; only codec args remain
      } else if (hasVoice) {
        ffArgs.push('-af', 'loudnorm=I=-16:TP=-1.5:LRA=11');
      } else if (hasBgm) {
        ffArgs.push('-af', `afade=t=in:st=0:d=0.4,afade=t=out:st=${fadeStart}:d=1.2,loudnorm=I=-16:TP=-1.5:LRA=11`);
      }
      if (formatArg === 'webm') ffArgs.push('-c:a', 'libopus', '-b:a', '128k', '-ar', '48000', '-ac', '2');
      else if (formatArg === 'mov') ffArgs.push('-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2');
      else ffArgs.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2');
      ffArgs.push('-shortest');
    }
    ffArgs.push(out);

    const ff = spawn(ffmpegPath, ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
    const ffExit = new Promise((res, rej) => {
      ff.on('error', rej);
      ff.on('close', (code) => (code === 0 ? res() : rej(new Error('ffmpeg exited with code ' + code))));
    });

    const started = Date.now();
    for (let i = 0; i < totalFrames; i++) {
      const t = i / fps;
      const buf = await captureAt(t, frameFormat);
      if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
      if (i % Math.max(1, Math.round(fps * 2)) === 0 || i === totalFrames - 1) {
        process.stdout.write('\rrender: frame ' + (i + 1) + '/' + totalFrames + ' (' + t.toFixed(1) + 's)');
      }
    }
    ff.stdin.end();
    await ffExit;
    process.stdout.write('\n');
    const secs = ((Date.now() - started) / 1000).toFixed(1);
    console.log('render: ' + out + '  ' + width + 'x' + height + ' @ ' + fps + 'fps, ' + duration + 's (' + totalFrames + ' frames, ' + secs + 's' + (formatArg !== 'mp4' ? ', ' + formatArg + (alphaMode ? '/alpha' : '') : '') + (motionBlur ? ', blur=' + motionBlur : '') + ')');
    cdp.close();
  } finally {
    proc.kill();
    await new Promise((res) => { proc.once('exit', res); setTimeout(res, 800); });
    for (let i = 0; i < 3; i++) {
      try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(200); }
    }
  }
}

main().catch((err) => {
  console.error('\nrender: ' + err.message);
  process.exit(2);
});
