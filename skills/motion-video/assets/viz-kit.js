// Deterministic Canvas data-visualization helpers for motion-video.
// Exposes window.VizKit. All drawing is a pure function of progress (0..1) and t.
(function (global) {
  'use strict';

  function clamp01(v) { return Math.min(1, Math.max(0, v)); }
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r || 0, Math.min(w, h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function label(ctx, text, x, y, opts) {
    opts = opts || {};
    ctx.save();
    const size = opts.size || 24;
    const textValue = String(text);
    ctx.fillStyle = opts.color || '#CBD5E1';
    ctx.font = (opts.weight || 700) + ' ' + size + 'px ' + (opts.font || '"Helvetica Neue", Arial, sans-serif');
    ctx.textAlign = opts.align || 'left';
    ctx.textBaseline = opts.baseline || 'middle';
    if (opts.background) {
      const m = ctx.measureText(textValue);
      const pad = opts.backgroundPad === undefined ? 6 : opts.backgroundPad;
      const x0 = ctx.textAlign === 'center' ? x - m.width / 2 : ctx.textAlign === 'right' ? x - m.width : x;
      const y0 = ctx.textBaseline === 'top' ? y : ctx.textBaseline === 'bottom' ? y - size : y - size / 2;
      ctx.fillStyle = opts.background;
      ctx.fillRect(x0 - pad, y0 - pad, m.width + pad * 2, size + pad * 2);
      ctx.fillStyle = opts.color || '#CBD5E1';
    }
    ctx.fillText(textValue, x, y);
    ctx.restore();
  }

  // Horizontal or vertical bar chart.
  // data: [{ label, value, color? }]; progress 0..1 animates bar lengths.
  function drawBars(ctx, box, data, progress, opts) {
    opts = opts || {};
    const p = clamp01(progress);
    const n = data.length;
    if (!n) return;
    const max = opts.max === undefined ? Math.max(...data.map((d) => Number(d.value) || 0), 1) : opts.max;
    const gap = opts.gap === undefined ? 18 : opts.gap;
    const radius = opts.radius === undefined ? 10 : opts.radius;
    const colors = opts.colors || ['#1677FF', '#7DB4FF', '#FF6A00', '#C6FF4A'];
    const font = opts.font || '"Helvetica Neue", Arial, sans-serif';
    const textColor = opts.textColor || '#E2E8F0';
    const mutedColor = opts.mutedColor || '#94A3B8';
    const labelGap = opts.labelGap === undefined ? 14 : opts.labelGap;
    const valueGap = opts.valueGap === undefined ? 14 : opts.valueGap;
    ctx.save();
    if (!opts.vertical) {
      const rowH = (box.h - gap * (n - 1)) / n;
      const labelSize = opts.labelSize || Math.min(32, rowH * 0.42);
      const valueSize = opts.valueSize || Math.min(34, rowH * 0.44);
      const labelFont = opts.labelFont || font;
      const valueFont = opts.valueFont || font;
      let labelW = opts.labelWidth === undefined ? 0 : opts.labelWidth;
      let valueW = opts.valueWidth === undefined ? 0 : opts.valueWidth;
      if (labelW > 0) {
        ctx.font = '700 ' + labelSize + 'px ' + labelFont;
        let maxLabelW = 0;
        for (const d of data) maxLabelW = Math.max(maxLabelW, ctx.measureText(String(d.label)).width);
        labelW = Math.max(labelW, maxLabelW + labelGap);
      }
      if (valueW > 0) {
        ctx.font = '700 ' + valueSize + 'px ' + valueFont;
        let maxValueW = 0;
        for (const d of data) {
          const text = opts.format ? opts.format(d.value) : String(d.value);
          maxValueW = Math.max(maxValueW, ctx.measureText(text).width);
        }
        valueW = Math.max(valueW, maxValueW + valueGap);
      }
      const trackX = box.x + labelW;
      const trackW = Math.max(1, box.w - labelW - valueW);
      for (let i = 0; i < n; i++) {
        const d = data[i];
        const y = box.y + i * (rowH + gap);
        const cy = y + rowH / 2;
        if (opts.track !== false) {
          ctx.fillStyle = opts.trackColor || 'rgba(255,255,255,0.08)';
          roundRect(ctx, trackX, y, trackW, rowH, radius);
          ctx.fill();
        }
        const w = trackW * clamp01((Number(d.value) || 0) / max) * p;
        if (w > 0.5) {
          ctx.fillStyle = d.color || colors[i % colors.length];
          roundRect(ctx, trackX, y, w, rowH, radius);
          ctx.fill();
        }
        if (labelW > 0) label(ctx, d.label, box.x, cy, { color: textColor, size: labelSize, font: labelFont });
        if (valueW > 0) {
          const text = opts.format ? opts.format(d.value) : String(d.value);
          label(ctx, text, box.x + box.w, cy, { color: d.color || textColor, size: valueSize, align: 'right', font: valueFont });
        }
      }
    } else {
      const labelH = opts.labelHeight === undefined ? 0 : opts.labelHeight;
      const colW = (box.w - gap * (n - 1)) / n;
      const chartH = Math.max(1, box.h - labelH);
      for (let i = 0; i < n; i++) {
        const d = data[i];
        const x = box.x + i * (colW + gap);
        if (opts.track !== false) {
          ctx.fillStyle = opts.trackColor || 'rgba(255,255,255,0.08)';
          roundRect(ctx, x, box.y, colW, chartH, radius);
          ctx.fill();
        }
        const h = chartH * clamp01((Number(d.value) || 0) / max) * p;
        if (h > 0.5) {
          ctx.fillStyle = d.color || colors[i % colors.length];
          roundRect(ctx, x, box.y + chartH - h, colW, h, radius);
          ctx.fill();
        }
        if (labelH > 0) label(ctx, d.label, x + colW / 2, box.y + chartH + labelH * 0.55, { color: mutedColor, size: opts.labelSize || 22, align: 'center', font });
      }
    }
    ctx.restore();
  }

  // Line chart with optional grid and dots.
  // series: [{ points: [number...], color?, label? }]; progress reveals left-to-right.
  function drawLine(ctx, box, series, progress, opts) {
    opts = opts || {};
    const p = clamp01(progress);
    const list = Array.isArray(series) && series.length && typeof series[0] === 'object' ? series : [{ points: series }];
    const all = list.flatMap((s) => s.points.map(Number));
    if (!all.length) return;
    const min = opts.min === undefined ? Math.min(...all) : opts.min;
    const max = opts.max === undefined ? Math.max(...all) : opts.max;
    const span = max - min || 1;
    const colors = opts.colors || ['#7DB4FF', '#FF6A00', '#C6FF4A'];
    const pad = opts.pad === undefined ? 0 : opts.pad;
    ctx.save();
    if (opts.grid) {
      ctx.strokeStyle = opts.gridColor || 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 3; i++) {
        const y = box.y + (box.h * i) / 3;
        ctx.beginPath(); ctx.moveTo(box.x, y); ctx.lineTo(box.x + box.w, y); ctx.stroke();
      }
    }
    ctx.lineWidth = opts.width || 5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (let si = 0; si < list.length; si++) {
      const s = list[si];
      const pts = s.points.map((v, i) => ({
        x: box.x + (i / Math.max(1, s.points.length - 1)) * box.w,
        y: box.y + box.h - ((Number(v) - min) / span) * (box.h - pad * 2) - pad,
      }));
      const cut = p * (pts.length - 1);
      ctx.strokeStyle = s.color || colors[si % colors.length];
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i > cut) break;
        const prev = pts[Math.max(0, i - 1)];
        const cur = pts[i];
        const t = i === 0 ? 1 : Math.min(1, cut - (i - 1));
        const x = prev.x + (cur.x - prev.x) * t;
        const y = prev.y + (cur.y - prev.y) * t;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      if (opts.dots !== false) {
        ctx.fillStyle = s.color || colors[si % colors.length];
        for (let i = 0; i < pts.length; i++) {
          if (i > cut) break;
          ctx.beginPath();
          ctx.arc(pts[i].x, pts[i].y, opts.dotRadius || 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  // Donut / progress arc. value 0..1; progress 0..1 reveals arc.
  function drawDonut(ctx, cx, cy, r, value, progress, opts) {
    opts = opts || {};
    const p = clamp01(progress);
    const v = clamp01(value);
    const width = opts.width || 18;
    ctx.save();
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.strokeStyle = opts.trackColor || 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    if (v * p > 0.001) {
      ctx.strokeStyle = opts.color || '#7DB4FF';
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * v * p);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Network graph. nodes: [{ x, y, r?, label?, color? }] with x/y in 0..1; edges: [[i, j], ...].
  function drawNetwork(ctx, box, nodes, edges, progress, opts) {
    opts = opts || {};
    const p = clamp01(progress);
    const pos = nodes.map((n) => ({ x: box.x + n.x * box.w, y: box.y + n.y * box.h, r: n.r || 12, color: n.color || '#7DB4FF', label: n.label, labelSide: n.labelSide, yNorm: n.y }));
    const labelGap = opts.labelGap === undefined ? 12 : opts.labelGap;
    ctx.save();
    ctx.lineWidth = opts.width || 2;
    for (const [a, b] of edges) {
      if (!pos[a] || !pos[b]) continue;
      const lp = clamp01(p * 1.4 - 0.2);
      if (lp <= 0) continue;
      ctx.strokeStyle = opts.lineColor || 'rgba(125,180,255,0.34)';
      ctx.beginPath();
      ctx.moveTo(pos[a].x, pos[a].y);
      ctx.lineTo(pos[a].x + (pos[b].x - pos[a].x) * lp, pos[a].y + (pos[b].y - pos[a].y) * lp);
      ctx.stroke();
    }
    for (let i = 0; i < pos.length; i++) {
      const n = pos[i];
      const np = clamp01(p * 1.6 - i / Math.max(1, pos.length) * 0.4);
      if (np <= 0) continue;
      ctx.globalAlpha = np;
      ctx.fillStyle = n.color;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r * (0.6 + 0.4 * np), 0, Math.PI * 2);
      ctx.fill();
      if (n.label) {
        const side = n.labelSide || (n.yNorm > 0.72 ? 'above' : 'below');
        const base = {
          color: opts.labelColor || '#CBD5E1',
          size: opts.labelSize || 22,
          align: 'center',
          font: opts.font,
          background: opts.labelBackground,
          backgroundPad: opts.labelBackgroundPad,
        };
        if (side === 'above') {
          label(ctx, n.label, n.x, n.y - n.r - labelGap, { ...base, baseline: 'bottom' });
        } else {
          label(ctx, n.label, n.x, n.y + n.r + labelGap, { ...base, baseline: 'top' });
        }
      }
    }
    ctx.restore();
  }

  global.VizKit = {
    drawBars: drawBars,
    drawLine: drawLine,
    drawDonut: drawDonut,
    drawNetwork: drawNetwork,
    roundRect: roundRect,
    label: label
  };
})(window);
