# 品牌 Token 与参考色

把品牌色、字体、间距、圆角、阴影固化为一组 CSS 变量，卡片和视频共用同一套视觉语言。

## brand.json

```json
{
  "colors": {
    "ink": "#0C0C09",
    "paper": "#F4F1EA",
    "accent": "#0B4FBF",
    "highlight": "#C6FF4A"
  },
  "fonts": {
    "display": "\"Archivo Black\", \"Noto Sans SC\", sans-serif",
    "body": "\"Inter\", \"Noto Sans SC\", sans-serif",
    "mono": "\"JetBrains Mono\", Menlo, monospace"
  },
  "space": { "1": 8, "2": 16, "3": 24, "4": 32 },
  "radius": { "sm": 4, "md": 12, "lg": 24 },
  "shadows": { "hard": "8px 8px 0 #0C0C09", "soft": "0 12px 36px rgba(0,0,0,0.12)" }
}
```

生成 CSS 变量：

```bash
node scripts/tokens.mjs brand.json -o output/brand/tokens.css
```

输出命名规则：`--color-*`、`--font-*`、`--space-*`、`--radius-*`、`--shadow-*`；`space` / `radius` 的数字自动补 `px`。在卡片里直接引用：

```css
.card {
  background: var(--color-paper);
  color: var(--color-ink);
  font-family: var(--font-body);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-hard);
}
```

## 参考图取色

```bash
node scripts/extract-palette.mjs reference.png --colors 6 --json
```

输出每色的 `hex`、`rgb`、`share`（占比）与 `luminance`（相对亮度）。用法：

- 选占比最高的 2-3 个色作为背景/主色；从剩余色里选 1 个高饱和或高对比色作为强调。
- 用 `luminance` 判断文字用深色还是浅色（背景亮度 > 0.5 用深色文字，反之用浅色）。
- 只取色，不照搬版式；同一套 token 可在 `social-card` 和 `motion-video` 复用。

## 规则

- 颜色角色固定：背景、表面、主文字、次文字、主色、强调、描边；不要按具体色值命名。
- 强调色全片/全卡只做一件事（数字、关键词或 CTA），不用于大面积背景。
- 字体最多三套：标题、正文、等宽；正文用可读性高的 workhorse 字体。
- 品牌 token 不改变可读性下限和构图规则；如果品牌色对比不足，调整文字/底色而不是缩小字号。
