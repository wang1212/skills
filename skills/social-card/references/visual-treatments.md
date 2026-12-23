# 视觉处理与程序化纹理

不依赖外部图片/插画工具，用 CSS/SVG 生成质感。目标是让文字型卡片有图像层的丰富度，同时不牺牲可读性和可编辑性。

## 规则

- 纹理是背景层：放在内容下方或作为叠加层，不能盖住文字；正文对比度仍满足可读性下限。
- 颗粒/噪点透明度 0.15-0.35，半调网点只在局部或大色块上使用，避免满屏高频干扰。
- 纹理元素加 `aria-hidden="true"`（SVG）或空 div；导出前检查 `measure.mjs` 无溢出、无越界。
- 纹理颜色取自卡片色板；同一卡片最多 2 种纹理（例如颗粒 + 半调），不要堆叠。
- 不把纹理或效果名写进画面（如 `HALFTONE`、`GRAIN`）。

## 胶片颗粒 / 纸纹

内联 SVG `feTurbulence` data URI 作为背景层：

```css
.grain {
  position: absolute; inset: 0; pointer-events: none;
  opacity: 0.28; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 160px 160px;
}
```

浅色纸面用 `mix-blend-mode: multiply; opacity: 0.18-0.26`；深色画面用 `overlay; opacity: 0.25-0.35`。

## 半调网点

CSS 径向渐变直接生成网点，可配合 `mask-image` 做局部渐隐：

```css
.halftone {
  position: absolute; pointer-events: none; mix-blend-mode: screen;
  background-image: radial-gradient(circle, rgba(198,255,74,0.85) 2px, transparent 2.6px);
  background-size: 18px 18px;
  -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 18%, transparent 68%);
  mask-image: radial-gradient(circle at 50% 50%, #000 18%, transparent 68%);
}
```

- 大色块上做阴影/渐变过渡；网点间距 12-20px，点径 1.5-2.5px。
- 也可以用 `<pattern>` 画规则点阵；避免与文字重叠。

## 双色调（Duotone）

用 `filter: grayscale(1) contrast(1.4)` 去色，再叠一层 `mix-blend-mode: color` 的渐变：

```html
<div class="art">
  <div class="scene"></div>
  <div class="tint"></div>
  <div class="dots"></div>
</div>
```

```css
.art { position: relative; overflow: hidden; }
.art .scene {
  position: absolute; inset: 0;
  background: linear-gradient(155deg, #E8EEF6 0%, #8FA6C4 42%, #1C2C46 100%);
  filter: grayscale(1) contrast(1.55) brightness(0.92);
}
.art .tint {
  position: absolute; inset: 0;
  background: linear-gradient(135deg, #0B4FBF 0%, #7DB4FF 44%, #FF6B4A 100%);
  mix-blend-mode: color;
}
.art .dots {
  position: absolute; inset: 0; mix-blend-mode: overlay; opacity: 0.72;
  background-image: radial-gradient(circle, rgba(255,255,255,0.95) 2px, transparent 2.7px);
  background-size: 15px 15px;
}
```

用户提供真实照片时，把 `.scene` 换成 `<img>` 并保留同一套 tint/dots；照片需内联为 data URI。

也可以用 `scripts/process-images.mjs` 直接批量处理本地图片：

```bash
node scripts/process-images.mjs photo1.jpg photo2.jpg --out-dir output/images \
  --effects duotone,grain --colors "#0B4FBF,#FF6B4A" --grain 0.12 --ratio 1:1 --width 1200
```

支持 `duotone`、`halftone`（`--paper` / `--ink` 控制配色）、`grain`，以及 `--ratio` 居中裁切和 `--width` 缩放。

## 渐变网格 / 生成式背景

用多层 `radial-gradient` 叠加，颜色取自卡片主色：

```css
.bg {
  position: absolute; inset: 0;
  background-color: #0B0E14;
  background-image:
    radial-gradient(760px 620px at 82% 22%, rgba(11,79,191,0.5), transparent 68%),
    radial-gradient(700px 640px at 10% 88%, rgba(255,107,74,0.24), transparent 66%);
}
```

生成式几何图形用内联 SVG 绘制（圆环、弧线、点阵、连线），坐标保持在 viewBox 内，避免越界；透明度 0.2-0.4，不抢主体。

## 图表与图示组件

- 比例：大数字 + 横条（`grid-template-columns: 79fr 21fr`）+ 图例。
- 对比：两组数值 + 同尺度轨道，旧值用低饱和、新值用强调色。
- 序列：三列编号卡片（`01/02/03`）+ 短标题 + 一句说明。
- 流程/路径：SVG 折线 + 节点圆点；节点标签用正文层级，不缩小到注释以下。
- 所有图表数字与标签来自真实内容；坐标轴、单位、来源只出现一次。

## 检查清单

- [ ] 纹理层不遮挡文字，正文对比度仍达标
- [ ] 颗粒/半调/双色调的颜色来自卡片色板，最多两种纹理叠加
- [ ] 生成式 SVG 与背景层不越界，`measure.mjs` 0 FAIL / 0 WARN
- [ ] 画面文字仍是内容、数据、来源或品牌，没有效果名或过程标签
