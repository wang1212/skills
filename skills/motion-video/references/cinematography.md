# 镜头语言

网页动画感来自：元素逐个入场、场景之间淡入淡出、没有镜头运动。视频感来自：连续空间、镜头推拉、有方向的转场、运动模糊与光影。镜头运动不是装饰，而是用来表达内容关系：强调、递进、聚焦、节奏。

所有镜头运动都由 `t` 计算，不使用 CSS `transition` / `animation`、定时器或随机数。转场特效见 [transitions.md](transitions.md)，图形动效见 [motion-graphics.md](motion-graphics.md)，数据可视化见 [data-visualization.md](data-visualization.md)。

## 选择原则

- **按内容关系选镜头**：强调结论用推近；展示多层素材用视差；从概览到细节用焦点转移；展示产品卡用环绕倾斜；数字落地用轻震；场景加速用甩镜。
- **一条视频保持同一套运动语言**：要么整体利落（甩镜、闪切、分屏），要么整体柔和（推近、视差、色块擦除），不要混用冲突的节奏。
- **时长**：常规镜头运动 0.6-1.5s；甩镜 0.3-0.45s；轻震 0.25-0.45s。镜头运动后停留 ≥1s 再进入下一段阅读。
- **首尾帧**：第 0 帧是完整静止构图，不做镜头运动；最后一帧回到完整静止构图。
- **文字优先**：快速运动期间不新增长文案；需要读的信息放在运动前或运动后的稳定段。

## 镜头运动

### 推近 / 拉远 Push in / Pull out

强调结论、数字落地、开头抓人或结尾收束。对整个场景容器做 `scale`，不要逐个元素缩放。

```js
const p = easeInOutCubic(ramp(t, 0, 1.6));
camera.style.transform = `scale(${1 + 0.08 * p})`;
```

- 幅度 1.03-1.12，超过 1.2 会明显发虚。
- 锚点用 `transform-origin` 指向视觉焦点；竖版避免把底部文字推出安全区。
- 开头推近、结尾拉远是安全组合；不要在同一节拍里反复推拉。

### 视差推拉 Parallax

产品截图、封面、多层素材需要空间纵深时用。不同图层按不同速度平移或缩放，背景慢、前景快。

```js
grid.style.transform = `translate3d(0, ${-12 * p}px, 0) scale(1.06)`;
glow.style.transform = `translate3d(0, ${-28 * p}px, 0)`;
copy.style.transform = `translate3d(0, ${-6 * p}px, 0)`;
```

- 2-4 层足够；层数过多会显脏。
- 位移 10-40px，配合 1.02-1.08 的推近；不要让人误以为页面在滚动。
- 图层可用 CSS `translateZ`，也可以手动按 `p` 计算，手动计算更可控。

### 焦点转移 Rack focus

前景文字清晰、背景虚化，再让背景变清晰；或反过来突出某个区域。用于“问题 → 答案”“概览 → 细节”。

```js
const p = easeInOutCubic(ramp(lt, 0.3, 0.8));
bgEl.style.filter = `blur(${(1 - p) * 10}px)`;
```

- 模糊半径 6-14px，持续 0.4-0.8s；只在局部元素上用，不要整屏长时间模糊。
- 前景文字始终保持清晰；不要把需要阅读的文字放进虚化层。

### 环绕 / 倾斜 Orbit / Tilt

3D 产品卡、手机 mockup、数据卡片展示。用 CSS `perspective` + `rotateX/Y` + `translateZ`，不要依赖鼠标。

```js
card.style.transform =
  `rotateX(${10 - 6 * p}deg) rotateY(${-18 + 10 * p}deg) translateZ(40px)`;
```

- 角度控制在 ±25° 内；超过 ±35° 文字会明显变形。
- 外层容器设 `perspective: 1200-1800px`，卡片设 `transform-style: preserve-3d`。
- 文字放在卡片平面内，避免倾斜后字号低于下限。

### 轻震 Impact shake

数字落地、卡点、强调冲击。用确定性阻尼正弦，作用于包裹元素的 `translate`。

```js
function impact(t, start, dur = 0.4, amp = 12) {
  const x = ramp(t, start, dur);
  if (x <= 0 || x >= 1) return 0;
  return Math.sin(x * Math.PI * 8) * Math.exp(-x * 5) * amp;
}
```

- 幅度 6-16px，持续 0.25-0.45s；只震一次，不连续抖。
- 不要震整屏文字，只震数字或视觉锚；震动期间保持文字可读。

### 甩镜 Whip pan

场景切换、节奏加速。旧场景向左/向上甩出，新场景从反方向进入，叠加方向模糊和轻微倾斜。

```js
const p = easeInOutCubic(ramp(t, cut - 0.18, 0.36));
outEl.style.transform = `translateX(${-110 * p}%) skewX(${-8 * p}deg)`;
outEl.style.filter = `blur(${12 * Math.sin(Math.PI * p)}px)`;
inEl.style.transform = `translateX(${110 * (1 - p)}%) skewX(${8 * (1 - p)}deg)`;
inEl.style.filter = `blur(${12 * Math.sin(Math.PI * p)}px)`;
```

- 旧场景和新场景使用同一段进度、同时可见；不要旧场景先消失、新场景后进场，中间会露空白。
- 方向与内容递进一致：横向列表用左右，竖向步骤用上下。
- 转场 0.3-0.45s；模糊在中间最大、两端为 0，避免文字长时间糊掉。
- 甩镜前后场景要有相同色系，否则会像跳切。

## 组合示例

- **产品发布**：开场推近 + 视差 → 展示产品卡时环绕倾斜 → 闪切卡点 → 扫光收束。
- **数据复盘**：推近开场 → 焦点转移进入图表 → 分屏对比 → 翻牌展示最终数字。
- **观点口播**：轻震强调结论 → 推近收束；不要每个节拍都震。
- **知识盘点**：每页轻微推近 → 翻页或色块擦除切段 → 结尾拉远。

## 确定性与性能

- 所有 `transform`、`filter`、`opacity` 都由 `seek(t)` 直接赋值；不依赖上一帧状态。
- CSS 3D 在 headless Chromium 的软件渲染下可用；`backdrop-filter`、整屏大半径模糊、长段 WebGL 容易变慢，尽量不用。
- 模糊半径控制在 14px 内，且只在运动瞬间使用；`filter: blur()` 只加在局部层上。
- 镜头运动期间避免同时动画超过 3 个层；`will-change` 只给正在运动的层，不要常驻大量元素。
- 用 `--check` 校验契约和首尾帧，再用 `--check --at <运动时间点> --at-dir <dir>` 抽帧检查中间帧：无空白、无重叠错位、无文字越界。

## 检查清单

- [ ] 镜头运动由内容关系决定，一条视频保持同一套运动语言
- [ ] 幅度克制：推近 ≤1.12、倾斜 ≤25°、震动 ≤16px
- [ ] 推近/拉远不把关键文字推出安全区，焦点转移不模糊需要阅读的文字
- [ ] 甩镜前后场景同时可见，中间帧无空白、无长时间模糊
- [ ] 首帧无镜头运动、末帧静止完整；`--check` 通过
- [ ] 已按运动时间点抽帧检查，未只看首尾帧
