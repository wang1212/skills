# 转场特效

转场不是装饰，而是用来表达内容关系：对比、递进、因果、章节切换、节奏卡点。镜头运动见 [cinematography.md](cinematography.md)；图形动效见 [motion-graphics.md](motion-graphics.md)；数据可视化见 [data-visualization.md](data-visualization.md)；文字与字幕见 [titles-and-captions.md](titles-and-captions.md)。

所有转场都由 `t` 计算，不使用 CSS `transition` / `animation`、定时器或随机数。转场期间画面仍要满足安全区和字号下限；文字不在快速运动中承担阅读任务，转场结束后至少停留 1s。

## 选择原则

- **按内容关系选转场**：对比用分屏滑移或卡片翻转；多要点 / 章节用 3D 翻页；因果 / 递进用穿越放大或形状匹配；卡点 / 强钩子用闪切；品牌统一用色块擦除；展示产品用光影扫过。
- **一条视频最多 2-3 种转场**，相邻节拍不重复同一种；同一栏目可固定一套转场，但每期至少换一个主视觉关系。
- **时长**：常规转场 0.2-0.45s；3D 翻页 0.5-0.8s；闪切 0.1-0.2s。转场后停留 ≥1s 再进入下一段阅读。
- **首尾帧**：第 0 帧是完整静止构图，不做转场；最后一帧回到完整静止构图，不停在翻转中间。
- **文字优先**：快速转场期间不新增长文案；需要读的信息放在转场前或转场后的稳定段。

## 场景转场

### 3D 翻页 / 翻书 Page turn

知识盘点、报告章节、多要点翻页。当前页绕左侧或顶部旋转翻走，露出下方下一页，叠加渐变阴影模拟纸面受光。

```html
<div class="book" style="perspective: 1800px">
  <div class="page" id="page">
    <div class="face front">当前页</div>
    <div class="face back">纸张背面</div>
  </div>
</div>
```

```css
.book { position: absolute; inset: 0; perspective: 1800px; }
.page { position: absolute; inset: 0; transform-style: preserve-3d; transform-origin: left center; }
.face { position: absolute; inset: 0; backface-visibility: hidden; overflow: hidden; }
.face.back { transform: rotateY(180deg); background: #E7E1D4; }
```

```js
const p = easeInOutCubic(ramp(t, start, 0.65));
page.style.transform = `rotateY(${115 * p}deg)`;
shade.style.opacity = String(Math.sin(Math.PI * p) * 0.55);
```

- 下一页作为静态底层，在翻页开始时就已可见；当前页翻走露出下一页，不要等翻完再显示。
- 全屏页用正角度（`rotateY(115deg)`）让右边缘向后翻走，避免负角度在透视下把内容放大到失控；小卡片式翻页可用负角度，或把 `transform-origin` 改到右侧。
- 当前页正面要有实色背景，否则旋转初期会和底层下一页叠字。
- 背面放纸张底色或当前页背面内容；下一页不要放在翻动页的背面，否则翻到 180° 时会跟着跑到画幅外。
- 阴影用 `linear-gradient` 覆盖层，透明度随 `sin(πp)` 变化；不要用 `box-shadow` 动画。
- 整次翻页不超过 0.8s；翻页结束后当前页隐藏，下一页成为正常内容层。
- 需要更真实的卷曲时用 Canvas 分段折线 + 渐变阴影；CSS 3D 足以覆盖大多数运营场景。

### 穿越放大 Zoom-through

从画面里的一个元素放大进入下一场景，建立“同一个空间”的连续感。适合钩子、章节衔接、从总览进入细节。

```js
const p = easeInOutCubic(ramp(t, cut - 0.15, 0.45));
outEl.style.transform = `scale(${1 + 0.7 * p})`;
outEl.style.opacity = String(1 - p);
inEl.style.transform = `scale(${0.88 + 0.12 * p})`;
inEl.style.opacity = String(clamp01((p - 0.5) / 0.35));
```

- 放大锚点放在主数字、图标或卡片上，`transform-origin` 对齐该元素。
- 旧场景放大到 1.7-2 倍并淡出，新场景从 0.85-0.9 放大到 1；总时长 0.35-0.55s。
- 两个场景主色保持接近，或用一层品牌色闪切遮住交换瞬间，避免文字双重曝光。
- 不要对长段正文做穿越放大，文字会糊。

### 形状匹配 Match cut

圆 → 头像、柱状图 → 卡片、数字 → 全屏色块。两个场景共享一个几何锚点，让转场像自然变形。

- 在场景 A 和目标场景 B 放置同色、同位置的锚点元素。
- 锚点位置和尺寸由同一个 `t` 函数控制：A 中收缩/移动，B 中放大/展开。
- 也可用圆形 `clip-path` 揭示新场景：

```js
const p = easeInOutCubic(ramp(t, start, 0.5));
nextEl.style.clipPath = `circle(${p * 120}% at 75% 47%)`;
```

- 锚点必须在 title-safe 内；圆形揭示的中心与锚点一致（示例中为右侧视觉锚 75% 47%）。
- 新场景使用与旧场景对比明显的底色（如品牌蓝），否则圆形边缘看不清。
- 形状差异大时用遮罩揭示，不要强行做几何 morph。

### 色块 / 遮罩擦除 Color block / Mask wipe

品牌色块扫过换场，干净、通用、适合所有风格。用纯色块覆盖或 `clip-path` 揭示下一场景。

```js
const p = easeInOutCubic(ramp(t, start, 0.45));
block.style.transform = `translateX(${(-120 + 240 * p)}%) skewX(-12deg)`;
```

或直接揭示：

```js
const p = easeInOutCubic(ramp(t, start, 0.45));
nextEl.style.clipPath = `polygon(0 0, ${p * 100}% 0, ${p * 100 - 12}% 100%, 0 100%)`;
```

- 色块用品牌主色或与背景强对比的颜色；擦除方向跟随阅读方向。
- 转场 0.3-0.5s；色块完全覆盖时不超过 0.15s，避免黑场感；下一场景在色块完全覆盖后再出现，避免硬切露馅。
- 竖版可用自下而上擦除，避开底部平台叠加区。
- 斜切角度 8-15°，比纯矩形更有动感。

### 分屏滑移 Split push

对比、并列观点、前后变化。两列/两行从相反方向滑入，或旧面板滑出、新面板滑入。

```js
const p = easeOutCubic(ramp(t, start, 0.4));
leftEl.style.transform = `translateX(${-100 * (1 - p)}%)`;
rightEl.style.transform = `translateX(${100 * (1 - p)}%)`;
```

- 两栏中间留 12-24px 分隔线；颜色角色区分左右。
- 滑入距离为整栏宽度的 100%，不要只移动 20-30px，否则像入场动画；面板外侧有边距时，平移距离要加上边距（如 `calc(-100% - 96px)`），否则边缘会露一条。
- 分屏内容各自只放一个观点/数字，避免信息过密。

### 卡片翻转 Card flip

误区 vs 正解、Before / After、旧版 vs 新版。双面卡片绕 Y 轴 180° 翻转。

```css
.flip-card { perspective: 1400px; }
.flip-inner { position: relative; transform-style: preserve-3d; }
.flip-face { position: absolute; inset: 0; backface-visibility: hidden; }
.flip-face.back { transform: rotateY(180deg); }
```

```js
const p = easeInOutCubic(ramp(t, start, 0.6));
inner.style.transform = `rotateY(${180 * p}deg)`;
```

- 翻转前给用户 0.8-1.2s 读正面；翻后停留 ≥1s。
- 卡片宽度不超过画幅 80%，高度控制在 40-60%；翻转期间文字不可读，不要在翻转中加新信息。
- 翻转角度 180°，可用 `rotateY(-180deg)` 根据内容方向选择。

### 翻牌 / 滚轮 Flip board / Odometer

排名切换、列表替换、数字变化。用 `overflow: hidden` 容器 + 内部纵向/横向平移，或 `rotateX` 翻牌。

```html
<div class="slot"><div class="slot-track" id="track"><span>14</span><span>5</span></div></div>
```

```css
.slot { height: 180px; overflow: hidden; }
.slot-track { transition: none; }
```

```js
const p = easeInOutCubic(ramp(t, start, 0.7));
// 轨道总高 = 项数 × 单行高度；滚到下一项用 -p × 50%
track.style.transform = `translateY(${-50 * p}%)`;
```

- 数字用等宽字体；容器高度与单行高度一致，避免露出相邻项。
- 百分比相对轨道总高：N 项滚到第 k 项用 `-k / N * 100%`；两项切换是 `-50%`，不是 `-100%`。
- 列表滚轮一次只滚 1-2 项；不要快速连续滚动导致读不清。
- 3D 翻牌用 `rotateX(±90deg)` 配合上下两面；比滚轮更重，适合单个大数字。

### 闪切 / 速度坡道 Flash cut

卡点、强钩子、快节奏信息流。亮色闪白 + 缩放冲击 + 快速缓动，短促使用。

```js
const p = ramp(t, cut - 0.06, 0.18);
flash.style.opacity = String(Math.sin(Math.PI * p) * 0.9);
punch.style.transform = `scale(${1 + 0.08 * Math.sin(Math.PI * p)})`;
```

- 闪白持续 0.1-0.2s，透明度峰值 ≤0.9；不要整屏频闪。
- 每 5-10s 最多用 1-2 次；连续闪切会让观众疲劳。
- 缩放冲击幅度 1.05-1.1，配合 `ease-out`；闪白颜色用背景色或品牌浅色。

### 光影扫过 Light sweep

产品卡、标题高光、结束收束。用渐变高光层按 `t` 扫过，不是转场但能明显提升质感。

```js
const p = easeInOutCubic(ramp(t, start, 0.8));
sweep.style.transform = `translateX(${-120 + 240 * p}%) skewX(-18deg)`;
```

- 高光层用 `linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)`，宽度为元素 40-60%。
- 配合 `mix-blend-mode: screen` 或 `soft-light`；不要用 `backdrop-filter`。
- 一次只扫 1-2 个元素；停留段不要持续扫光。

### 液体 / 墨迹 / 撕纸 Liquid / Ink / Torn paper

品牌创意片、风格化内容。用 SVG mask、Canvas 噪声路径或预计算多边形做不规则揭示。

- 用固定 seed 的伪随机或预计算点集，不在每帧生成噪声。
- SVG `feTurbulence` 的 `seed` 必须固定；滤镜区域尽量小，避免整屏实时滤镜。
- 更稳的做法：加载阶段用确定性 PRNG 生成 2-3 个不规则多边形路径，`seek(t)` 只插值路径或缩放遮罩。
- 成本高、可读性风险大；运营信息类视频优先用色块 / 遮罩擦除，液体效果只放在片头或品牌片。
- 示例见 `examples/organic-transitions/organic-transitions.html`：液态/墨迹揭示、撕纸擦除与斜切遮罩。

### 故障 RGB 分离 Glitch

AI、科技、故障美学。短促的通道偏移 + 扫描线，不改变内容。

```js
const g = ramp(t, start, 0.18);
const dx = (1 - g) * 8 * Math.sin(g * 60);
titleEl.style.textShadow = `${dx}px 0 #FF3B5C, ${-dx}px 0 #22D3EE`;
```

- 持续 0.12-0.25s，偏移 4-10px；只在标题或装饰元素上用。
- 不要整屏持续 glitch，也不要让正文重影。

## 组合示例

- **产品发布**：推近开场 → 3D 翻页展示功能 → 闪切卡点 → 扫光收束。
- **数据复盘**：视差推近开场 → 穿越放大进入图表 → 分屏对比 → 翻牌展示最终数字。
- **观点口播**：卡片翻转制造反差 → 色块擦除切段 → 轻震强调结论。
- **知识盘点**：3D 翻页逐条展开 → 每页内轻微推近 → 结尾拉远收束。

## 确定性与性能

- 所有 `transform`、`clip-path`、`filter`、`opacity` 都由 `seek(t)` 直接赋值；不依赖上一帧状态。
- CSS 3D 在 headless Chromium 的软件渲染下可用；`backdrop-filter`、整屏大半径模糊、长段 WebGL 容易变慢，尽量不用。
- 模糊半径控制在 14px 内，且只在转场瞬间使用；`filter: blur()` 只加在局部层上。
- 转场期间避免同时动画超过 3 个层；`will-change` 只给正在运动的层，不要常驻大量元素。
- 用 `--check` 校验契约和首尾帧，再用 `--check --at <转场时间点> --at-dir <dir>` 抽帧检查转场中间帧：无空白、无重叠错位、无文字越界。
- 转场帧不计入首尾帧布局审计，需人工抽帧确认可读性和安全区。

## 检查清单

- [ ] 转场由内容关系决定，一条视频不超过 2-3 种，相邻节拍不重复
- [ ] 3D 翻页 / 卡片翻转双面内容正确，背面不镜像，翻后停留 ≥1s
- [ ] 穿越放大 / 甩镜 / 闪切中间帧无空白、无长时间模糊、无文字双重曝光
- [ ] 色块 / 遮罩转场在覆盖完成后再切换下一场景，无硬切露馅
- [ ] 转场期间文字不越界、不被平台叠加区遮挡，转场后关键信息可读
- [ ] 首帧无转场、末帧静止完整；`--check` 通过
- [ ] 已按转场时间点抽帧检查，未只看首尾帧
