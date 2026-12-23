// Deterministic motion helpers and procedural post-FX for motion-video pages.
// Loaded as a classic script; exposes window.MotionKit. No dependencies, no timers, no random().
(function (global) {
  'use strict';

  function clamp01(v) { return Math.min(1, Math.max(0, v)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function ramp(t, start, dur) { return clamp01((t - start) / Math.max(1e-6, dur)); }
  function smoothstep(p) { p = clamp01(p); return p * p * (3 - 2 * p); }
  function easeOutCubic(p) { p = clamp01(p); return 1 - Math.pow(1 - p, 3); }
  function easeInCubic(p) { p = clamp01(p); return p * p * p; }
  function easeInOutCubic(p) {
    p = clamp01(p);
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }
  function easeOutExpo(p) { p = clamp01(p); return p >= 1 ? 1 : 1 - Math.pow(2, -10 * p); }
  function easeOutBack(p, amount) {
    p = clamp01(p);
    const c = amount === undefined ? 1.70158 : amount;
    const c3 = c + 1;
    return 1 + c3 * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
  }

  // Damped spring response on normalized progress p (0..1). Overshoots naturally.
  function spring(p, opts) {
    opts = opts || {};
    p = clamp01(p);
    if (p <= 0) return 0;
    const stiffness = opts.stiffness === undefined ? 140 : opts.stiffness;
    const damping = opts.damping === undefined ? 14 : opts.damping;
    const mass = opts.mass === undefined ? 1 : opts.mass;
    const w0 = Math.sqrt(stiffness / mass);
    const zeta = damping / (2 * Math.sqrt(stiffness * mass));
    if (zeta >= 1) {
      const e = Math.exp(-w0 * p);
      return 1 - e * (1 + w0 * p);
    }
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const e = Math.exp(-zeta * w0 * p);
    const value = 1 - e * (Math.cos(wd * p) + (zeta * w0 / wd) * Math.sin(wd * p));
    return opts.clamp ? clamp01(value) : value;
  }
  function springAt(t, start, dur, opts) {
    return spring(ramp(t, start, dur), opts);
  }

  // Slight wind-up before a move: returns negative values early, 0 at start/end.
  function anticipate(p, amount) {
    p = clamp01(p);
    const a = amount === undefined ? 0.08 : amount;
    return -a * Math.sin(Math.PI * p) * (1 - p);
  }

  // Squash and stretch pair for an impact/landing at progress p.
  function squash(p, amount) {
    p = clamp01(p);
    const a = amount === undefined ? 0.18 : amount;
    const wave = Math.sin(Math.PI * p) * Math.exp(-p * 3);
    return { sx: 1 + a * wave, sy: 1 - a * wave };
  }

  function stagger(index, step, start) {
    return (start || 0) + index * (step === undefined ? 0.08 : step);
  }

  function pulse(t, center, width) {
    const w = width || 0.35;
    const d = Math.abs(t - center) / w;
    return d >= 1 ? 0 : Math.pow(1 - d, 2);
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const grainTiles = new WeakMap();

  function grainTile(canvas, seed, size) {
    const key = seed + ':' + size;
    const cached = grainTiles.get(canvas);
    if (cached && cached.key === key) return cached.tile;
    const tile = document.createElement('canvas');
    tile.width = size;
    tile.height = size;
    const tctx = tile.getContext('2d');
    const img = tctx.createImageData(size, size);
    const rng = mulberry32(seed);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rng() * 255);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    tctx.putImageData(img, 0, 0);
    grainTiles.set(canvas, { key: key, tile: tile });
    return tile;
  }

  // Film grain overlay. Use a dedicated canvas above the scene; canvas CSS should be
  // position:absolute; inset:0; pointer-events:none. Blend mode defaults to overlay.
  function paintGrain(canvas, t, opts) {
    opts = opts || {};
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const size = opts.tile || 256;
    const seed = opts.seed === undefined ? 11 : opts.seed;
    const fps = opts.fps || 30;
    const frame = Math.floor(t * fps);
    const tile = grainTile(canvas, seed, size);
    const pattern = ctx.createPattern(tile, 'repeat');
    const rng = mulberry32(seed + frame * 7919);
    const ox = Math.floor(rng() * size);
    const oy = Math.floor(rng() * size);
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = opts.alpha === undefined ? 0.22 : opts.alpha;
    ctx.translate(-ox, -oy);
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, w + size, h + size);
    ctx.restore();
    if (opts.blend && canvas.style.mixBlendMode !== opts.blend) canvas.style.mixBlendMode = opts.blend;
    if (opts.opacity !== undefined) canvas.style.opacity = String(opts.opacity);
    return canvas;
  }

  function paintVignette(ctx, w, h, opts) {
    opts = opts || {};
    const strength = opts.strength === undefined ? 0.45 : opts.strength;
    const inner = opts.inner === undefined ? 0.42 : opts.inner;
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * inner, w / 2, h / 2, Math.max(w, h) * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,' + strength + ')');
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  global.MotionKit = {
    clamp01: clamp01,
    lerp: lerp,
    ramp: ramp,
    smoothstep: smoothstep,
    easeOutCubic: easeOutCubic,
    easeInCubic: easeInCubic,
    easeInOutCubic: easeInOutCubic,
    easeOutExpo: easeOutExpo,
    easeOutBack: easeOutBack,
    spring: spring,
    springAt: springAt,
    anticipate: anticipate,
    squash: squash,
    stagger: stagger,
    pulse: pulse,
    mulberry32: mulberry32,
    paintGrain: paintGrain,
    paintVignette: paintVignette
  };
})(window);
