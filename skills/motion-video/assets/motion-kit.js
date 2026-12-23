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

  function smear(vx, vy, opts) {
    opts = opts || {};
    const amount = opts.amount === undefined ? 0.35 : opts.amount;
    const ax = clamp01(Math.abs(vx * amount)) * (vx < 0 ? -1 : 1);
    const ay = clamp01(Math.abs(vy * amount)) * (vy < 0 ? -1 : 1);
    return {
      sx: 1 + Math.abs(ax),
      sy: 1 + Math.abs(ay),
      skewX: -ay * 0.6,
      skewY: ax * 0.6,
      dx: -ax * 18,
      dy: -ay * 18
    };
  }
  function smearCSS(vx, vy, opts) {
    const s = smear(vx, vy, opts);
    return 'translate(' + s.dx.toFixed(2) + 'px,' + s.dy.toFixed(2) + 'px) scale(' +
      s.sx.toFixed(4) + ',' + s.sy.toFixed(4) + ') skew(' +
      s.skewX.toFixed(2) + 'deg,' + s.skewY.toFixed(2) + 'deg)';
  }

  function paintMesh(ctx, w, h, opts) {
    opts = opts || {};
    const colors = opts.colors || ['#0B1222', '#1677FF', '#FF6A00'];
    const seed = opts.seed === undefined ? 5 : opts.seed;
    const rng = mulberry32(seed);
    const t = opts.t || 0;
    ctx.save();
    ctx.fillStyle = colors[0];
    ctx.fillRect(0, 0, w, h);
    for (let i = 1; i < colors.length; i++) {
      const cx = (0.12 + rng() * 0.76) * w + Math.sin(t * 0.25 + i) * w * 0.02;
      const cy = (0.12 + rng() * 0.76) * h + Math.cos(t * 0.2 + i) * h * 0.02;
      const r = (0.35 + rng() * 0.35) * Math.max(w, h);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, colors[i]);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = opts.alpha === undefined ? 0.55 : opts.alpha;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function paintParticles(ctx, w, h, t, opts) {
    opts = opts || {};
    const count = opts.count === undefined ? 70 : opts.count;
    const seed = opts.seed === undefined ? 17 : opts.seed;
    const color = opts.color || '#7DB4FF';
    const size = opts.size === undefined ? 3 : opts.size;
    const rng = mulberry32(seed);
    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const bx = rng() * w, by = rng() * h;
      const phase = rng() * Math.PI * 2, speed = 0.3 + rng() * 0.9;
      const amp = 10 + rng() * 36;
      const x = bx + Math.sin(t * speed + phase) * amp;
      const y = by + Math.cos(t * speed * 0.8 + phase) * amp * 0.6;
      const a = 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(t * speed + phase * 2));
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(x, y, size * (0.6 + 0.6 * rng()), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function paintHalftone(ctx, w, h, opts) {
    opts = opts || {};
    const spacing = opts.spacing || 18;
    const color = opts.color || 'rgba(198,255,74,0.55)';
    const cx = opts.cx === undefined ? w * 0.5 : opts.cx;
    const cy = opts.cy === undefined ? h * 0.5 : opts.cy;
    const radius = opts.radius === undefined ? Math.max(w, h) * 0.6 : opts.radius;
    ctx.save();
    ctx.fillStyle = color;
    for (let y = 0; y <= h + spacing; y += spacing) {
      for (let x = 0; x <= w + spacing; x += spacing) {
        const d = Math.hypot(x - cx, y - cy) / radius;
        if (d >= 1) continue;
        const r = (1 - d) * spacing * 0.34;
        if (r < 0.5) continue;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function paintLines(ctx, w, h, t, opts) {
    opts = opts || {};
    const count = opts.count === undefined ? 12 : opts.count;
    const seed = opts.seed === undefined ? 31 : opts.seed;
    const color = opts.color || 'rgba(125,180,255,0.28)';
    const rng = mulberry32(seed);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = opts.width || 2;
    for (let i = 0; i < count; i++) {
      const y = (0.12 + (i / count) * 0.76) * h;
      const amp = (0.04 + rng() * 0.12) * h;
      const phase = rng() * Math.PI * 2 + t * (0.3 + rng() * 0.4);
      ctx.beginPath();
      for (let x = 0; x <= w; x += Math.max(8, w / 80)) {
        const yy = y + Math.sin((x / w) * Math.PI * 2 + phase) * amp;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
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
    smear: smear,
    smearCSS: smearCSS,
    mulberry32: mulberry32,
    paintGrain: paintGrain,
    paintVignette: paintVignette,
    paintMesh: paintMesh,
    paintParticles: paintParticles,
    paintHalftone: paintHalftone,
    paintLines: paintLines
  };
})(window);
