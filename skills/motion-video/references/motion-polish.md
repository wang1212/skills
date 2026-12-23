# 动效质感与程序化音效

补齐“能跑”到“有质感”的层：动效物理、后期纹理、程序化音效与卡点。全部不依赖外部素材或服务。

## 动效物理

`assets/motion-kit.js` 提供确定性时间函数（`window.MotionKit`）：

- `spring(p, { stiffness, damping, mass })`：阻尼弹簧响应，天然过冲；适合入场、缩放、位置回弹。
- `springAt(t, start, dur, opts)`：按全局时间取弹簧进度。
- `anticipate(p, amount)`：动作前的反向蓄力。
- `squash(p, amount)`：挤压拉伸 `{ sx, sy }`，用于落地/冲击。
- `stagger(i, step, start)`：列表错峰。
- `pulse(t, center, width)`：一次性脉冲，用于高亮/强调。
- 缓动：`easeOutCubic`、`easeInOutCubic`、`easeOutExpo`、`easeOutBack`。

```html
<script src="../../assets/motion-kit.js"></script>
<script>
  var MK = window.MotionKit;
  function seek(t) {
    var s = MK.springAt(t, 0.4, 0.9, { stiffness: 160, damping: 13 });
    card.style.transform = 'translateY(' + ((1 - s) * 48).toFixed(1) + 'px) scale(' + (0.94 + 0.06 * s).toFixed(4) + ')';
    var sq = MK.squash(MK.ramp(t, 2.0, 0.45), 0.16);
    ball.style.transform = 'scale(' + sq.sx.toFixed(3) + ',' + sq.sy.toFixed(3) + ')';
  }
</script>
```

原则：

- 入场位移 24-64px、缩放 0.94-1.0；过冲幅度控制在 3-8%，不要弹到看不清。
- 主元素用弹簧，次级元素用错峰 + 轻量缓动；一条画面最多一个强过冲。
- 先有主运动，再有跟随（阴影、光晕、圆点、次级文字）；跟随延迟 0.05-0.12s。
- 首帧保持完整：标题/关键信息不淡入；弹簧只作用于轻微位移或缩放。
- 挤压拉伸只给“有重量”的元素（圆点、卡片落地、图表柱），文字不挤压。

### Smear / 速度拉伸

`MotionKit.smear(vx, vy, opts)` 根据归一化速度返回 `{ sx, sy, skewX, skewY, dx, dy }`；`smearCSS(vx, vy, opts)` 直接返回 transform 字符串。适合甩镜、卡片翻转、快速位移的 1-2 帧拉伸/残影；静止元素不要用。

```js
var v = MK.ramp(t, 1.0, 0.18) * (1 - MK.ramp(t, 1.18, 0.12));
card.style.transform = MK.smearCSS(v * 0.9, 0, { amount: 0.4 }) + ' translateX(' + (v * 120).toFixed(1) + 'px)';
```

## 程序化背景

`MotionKit` 提供 Canvas 背景绘制函数，确定性、无外部素材：

- `paintMesh(ctx, w, h, { colors, seed, t, alpha })`：渐变网格/辉光底。
- `paintParticles(ctx, w, h, t, { count, seed, color, size })`：确定性漂浮粒子。
- `paintHalftone(ctx, w, h, { spacing, color, cx, cy, radius })`：局部半调网点。
- `paintLines(ctx, w, h, t, { count, seed, color, width })`：生成式曲线场。

```js
MK.paintMesh(ctx, 1080, 1920, { colors: ['#0B1222', '#1677FF', '#FF6A00'], seed: 5, t: s });
MK.paintParticles(ctx, 1080, 1920, s, { count: 60, seed: 17, color: '#7DB4FF' });
```

## 后期质感

用 CSS/SVG/Canvas 叠加层实现，渲染时同样是 `t` 的纯函数：

- **胶片颗粒**：`MotionKit.paintGrain(canvas, t, { seed, alpha, fps, blend: 'overlay' })`。画布覆盖全画面、`pointer-events: none`；`alpha` 0.10-0.20，`opacity` 0.4-0.7。
- **暗角**：CSS `radial-gradient(ellipse at 50% 46%, transparent 42%, rgba(0,0,0,0.34) 76%, rgba(0,0,0,0.62) 100%)`，或 `MotionKit.paintVignette`。
- **辉光 / Bloom**：在主视觉后面放 `filter: blur(60-90px)` 的径向色块，低透明度，随主运动轻微呼吸。
- **色散**：标题 `text-shadow: -4px 0 rgba(255,70,120,0.26), 4px 0 rgba(60,170,255,0.28)`；强度随冲击脉冲短暂增加。
- **漏光 / Light leak**：斜向渐变条 + `mix-blend-mode: screen`，在入场和切镜时扫过 0.6-1.0s。
- **扫描线**：`repeating-linear-gradient` 1px 线，透明度 ≤ 0.06。
- **半调网点**：`radial-gradient(circle, color 2px, transparent 2.6px)` + `background-size`，配合 `mask-image` 做局部渐隐。
- **纸纹 / 噪声**：内联 SVG `feTurbulence` data URI 作为背景层，`mix-blend-mode: overlay/multiply`，透明度 0.2-0.35。
- **运动模糊**：快速位移/粒子可在编码时加 `--motion-blur 2-4`（帧混合）；文字和静止画面不要开，透明视频不支持。

后期层放在内容之上、HUD 之下；不要盖住文字可读性，暗角中心保持透明。

## 声音设计先于音效

先写声音结构，再写 `cues.json`。`sfx.mjs` 是合成器，不是配乐；`audio-check.mjs` 只验证响度/峰值，不验证好不好听。

- **能量曲线**：按节拍划分 intro / build / peak / resolve；开头建立环境，中段逐步加层，高潮前有 riser，结尾回到稳定并淡出。
- **和声/音色变化**：ambient 的 notes 按段落变化，或至少让主音/低音随段落移动；不要全片一个静态 pad。
- **cue 地图**：切镜用 whoosh + hit，元素入场用 pop/click，数据落点用 sparkle；同一时间最多 2-3 个事件，不要每个元素都加音。
- **留白**：不是每一秒都有音效；让画面停顿处只留环境底，重点句/数字出现时再给强调。
- **时长匹配**：15s 以下做单点 teaser；30-60s 多段内容要有段落变化，不能把 12s 的 cue 循环三遍。

## 程序化音效

`scripts/sfx.mjs` 用纯 Node 合成确定性音轨，零依赖：

```bash
node scripts/sfx.mjs cues.json -o soundtrack.wav
node scripts/render.mjs video.html -o out.mp4 --audio soundtrack.wav
```

`cues.json`：

```json
{
  "duration": 12,
  "sampleRate": 48000,
  "seed": 7,
  "ambient": { "gain": 0.12, "notes": [110, 164.81, 220, 329.63], "fadeIn": 0.8, "fadeOut": 1.2 },
  "beat": { "bpm": 120, "bars": 6, "kick": [0, 2], "snare": [1, 3], "hat": "8n", "gain": 0.24 },
  "events": [
    { "type": "whoosh", "t": 0, "dur": 0.9, "gain": 0.4, "pan": -0.2 },
    { "type": "impact", "t": 4, "dur": 0.6, "gain": 0.45 },
    { "type": "riser", "t": 6.7, "dur": 1.3, "gain": 0.35 },
    { "type": "pop", "t": 4.1, "gain": 0.26, "pan": -0.2 },
    { "type": "sparkle", "t": 8.2, "dur": 0.7, "gain": 0.18, "pan": 0.2 }
  ]
}
```

可用事件：`whoosh`、`riser`、`hit`、`impact`、`click`、`pop`、`sparkle`、`kick`、`snare`、`hat`；`ambient` 生成低频 pad；`beat` 按 BPM 生成 kick/snare/hat 网格。

声音与画面卡点：

- 切镜：前 0.35-0.5s 放 `whoosh`，切点放 `hit`/`impact`。
- 元素入场：`pop`/`click` 与视觉弹簧起点对齐；列表逐项错峰时逐个加短促音。
- 高潮前：`riser` 覆盖 1.0-1.5s，落点接 `impact` + `sparkle`。
- 环境：`ambient` 保持低音量，避免盖过关键音效；结尾淡出与画面停留对齐。
- 音效只做强调，不要每个元素都加音；同一时间最多 2-3 个事件叠加。
- 混音后检查峰值（真峰值 ≤ -1.5 dBTP）与整体响度；`render.mjs --audio` 直接编码 AAC 192k/48kHz 立体声。

## 参考分析与对比

```bash
node scripts/audio-beats.mjs bgm.mp3 -o beats.json      # BPM / 节拍网格 / onset
node scripts/video-analyze.mjs ref.mp4 -o ref.json      # 主色 / 明暗 / 运动强度 / 镜头切点
node scripts/frame-diff.mjs a.mp4 b.mp4 --threshold 0.9 # 版本 SSIM 对比
```

- `audio-beats.mjs`：把 `beats` / `onsets` 写进页面或 `cues.json`，让切镜、pop、转场落在节拍上。
- `video-analyze.mjs`：参考视频的 `palette` 可直接作为配色输入；`cuts` 给出镜头切换节奏；`motion` 判断参考片是快剪还是慢推。
- `frame-diff.mjs`：改版前后逐帧 SSIM，输出均值与最差帧时间点；低于阈值时退出码为 1，可接入 CI。

## 检查清单

- [ ] 主运动有弹簧/过冲，次级元素有错峰或跟随，没有所有元素同一时间一起动
- [ ] 首帧完整、尾帧干净；后期层不遮挡关键文字，颗粒/暗角不过重
- [ ] 声音有能量曲线/段落变化/留白，不是全程静态 pad 或密集 whoosh；切点与画面动作对齐，结尾淡出
- [ ] `--check` 通过；文案仍遵守“视频画面不是网页”规则，无页眉页脚和过程说明
- [ ] `audio-check` 通过只作为技术底线；声音设计按上述结构人工复核
