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
const targetArg = args.find((a, i) => !a.startsWith('--') && !['-o', '--fps', '--duration', '--poster', '--poster-at', '--samples', '--audio', '--crf', '--ffmpeg', '--chrome', '--width', '--height', '--at', '--at-dir'].includes(args[i - 1]));

if (!targetArg || flag('--help') || flag('-h')) {
  console.error('Usage: node scripts/render.mjs <video.html> [-o out.mp4] [--fps 30] [--duration 8] [--width 1080] [--height 1920] [--poster poster.png] [--poster-at 4] [--samples dir] [--at 2.6,7.5] [--at-dir dir] [--audio track.mp3] [--crf 18] [--png] [--check] [--ffmpeg path] [--chrome path]');
  process.exit(targetArg ? 0 : 2);
}

const target = resolve(targetArg);
if (!existsSync(target)) {
  console.error('render: file not found: ' + target);
  process.exit(2);
}

const outArg = opt('-o', opt('--out', target.replace(/\.html?$/i, '.mp4')));
const posterArg = opt('--poster');
const samplesArg = opt('--samples');
const atArg = opt('--at');
const atDirArg = opt('--at-dir');
const audioArg = opt('--audio');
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
  const ffmpegPath = checkMode ? null : findFfmpeg();
  if (!checkMode && !ffmpegPath) {
    console.error('render: ffmpeg not found. Install it (macOS: brew install ffmpeg; Debian/Ubuntu: sudo apt install ffmpeg) or pass --ffmpeg <path>.');
    process.exit(2);
  }
  if (audioArg && !existsSync(resolve(audioArg))) {
    console.error('render: audio file not found: ' + resolve(audioArg));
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
    await sleep(300);

    const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        document.querySelectorAll('[data-render-hide]').forEach((el) => { el.style.display = 'none'; });
        const root = document.querySelector('[data-video]');
        if (!root) return { error: 'no [data-video] root element found' };
        const r = root.getBoundingClientRect();
        const anims = document.getAnimations ? document.getAnimations({ subtree: true }).length : 0;
        return {
          width: Number(root.dataset.width) || Math.round(r.width),
          height: Number(root.dataset.height) || Math.round(r.height),
          fps: Number(root.dataset.fps) || 30,
          duration: Number(root.dataset.duration) || 0,
          rect: { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height },
          hasSeek: typeof window.seek === 'function',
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
      console.error('render: no window.seek(t) and no CSS/WAAPI animations found — nothing to render.');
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
          if (typeof window.seek === 'function') window.seek(t);
          else if (document.getAnimations) {
            for (const a of document.getAnimations({ subtree: true })) { a.pause(); a.currentTime = t * 1000; }
          }
          await new Promise((r) => requestAnimationFrame(() => r()));
          return true;
        })(${Number(seconds)})`,
        awaitPromise: true,
      });
      if (ex) throw new Error((ex.exception && ex.exception.description) || ex.text || 'seek failed');
      const shot = await cdp.send('Page.captureScreenshot', {
        format,
        ...(format === 'jpeg' ? { quality: 92 } : {}),
        captureBeyondViewport: true,
        clip,
      });
      return Buffer.from(shot.data, 'base64');
    }

    if (checkMode && meta.hasSeek) {
      const scan = await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const errs = [];
          const end = ${duration} - 0.001;
          for (let t = 0; t <= end + 0.25; t += 0.25) {
            try { window.seek(Math.min(t, end)); } catch (e) { errs.push({ t: Number(t.toFixed(2)), msg: String((e && e.message) || e) }); if (errs.length >= 5) break; }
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
      if (sizes.some((s) => s < 4000)) issues.push('some sampled frames look blank (tiny screenshot payload)');
      if (hashes.size === 1) issues.push('all sampled frames are identical (video is static)');
      console.log(
        'render: check ' + width + 'x' + height + ' @ ' + fps + 'fps, ' + duration + 's, ' +
        totalFrames + ' frames, seek=' + (meta.hasSeek ? 'window.seek' : 'animations') +
        ', sample bytes=' + sizes.join('/')
      );
      if (issues.length) {
        for (const issue of issues) console.error('  FAIL  ' + issue);
        process.exitCode = 1;
      } else {
        console.log('render: check PASS');
      }
      cdp.close();
      return;
    }

    const out = resolve(outArg);
    mkdirSync(dirname(out), { recursive: true });
    const ffArgs = [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'image2pipe', '-vcodec', pngMode ? 'png' : 'mjpeg', '-framerate', String(fps), '-i', '-',
    ];
    if (audioArg) ffArgs.push('-i', resolve(audioArg));
    ffArgs.push(
      '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', String(crf),
      '-movflags', '+faststart'
    );
    if (audioArg) ffArgs.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest');
    ffArgs.push(out);

    const ff = spawn(ffmpegPath, ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
    const ffExit = new Promise((res, rej) => {
      ff.on('error', rej);
      ff.on('close', (code) => (code === 0 ? res() : rej(new Error('ffmpeg exited with code ' + code))));
    });

    const started = Date.now();
    for (let i = 0; i < totalFrames; i++) {
      const t = i / fps;
      const buf = await captureAt(t, pngMode ? 'png' : 'jpeg');
      if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
      if (i % Math.max(1, Math.round(fps * 2)) === 0 || i === totalFrames - 1) {
        process.stdout.write('\rrender: frame ' + (i + 1) + '/' + totalFrames + ' (' + t.toFixed(1) + 's)');
      }
    }
    ff.stdin.end();
    await ffExit;
    process.stdout.write('\n');
    const secs = ((Date.now() - started) / 1000).toFixed(1);
    console.log('render: ' + out + '  ' + width + 'x' + height + ' @ ' + fps + 'fps, ' + duration + 's (' + totalFrames + ' frames, ' + secs + 's)');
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
