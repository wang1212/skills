# 视频格式与做法

按内容形态选格式；一条视频可以混用多种格式（产品介绍常是 UI 演示 + 动态文字 + 数据可视化）。先定每屏的主格式，再按节拍组合。`examples/` 中的文件是成品案例，不是带教学标注的模板；生成物中不出现格式名、节拍进度或示例占位文案。

| 格式 | 适合 | 主要载体 | 示例 |
| --- | --- | --- | --- |
| UI / 操作演示 | 功能演示、流程走查、操作教程 | DOM + CSS | `examples/ui-demo/ui-demo.html` |
| 图片与媒体素材 | 截图、照片、视频片段、产品展示 | `<img>` / `<video data-clip>` | `examples/media-clip/media-clip.html` |
| 数据可视化 | 指标、对比、趋势、占比 | DOM / Canvas / SVG | `examples/dataviz/dataviz.html`、`examples/openrouter-report/openrouter-report.html`、`examples/openrouter/openrouter.html` |
| 动态文字与标题卡 | 观点、金句、字幕、章节标题 | DOM + CSS | `examples/kinetic-type/kinetic-type.html` |
| 音频驱动 | 配音讲解、音乐卡点、字幕同步 | DOM + Canvas + `--audio` | `examples/audio-captions/audio-captions.html` |
| 3D 与风格化 | 空间感、风格化视觉、shader | CSS 3D / Canvas 2D 投影 / WebGL | `examples/perspective/perspective.html`、`examples/shapes/shapes.html` |

## 1. UI / 操作演示

- **做法**：用 HTML/CSS 画简化界面（3-5 个关键元素），不要录屏；每一步只演示一个动作：聚焦 → 操作（点击、输入、切换）→ 结果（状态变化、提示）。
- 光标与点击用确定性元素：光标位置按 `t` 沿路径插值，点击时缩放/涟漪用 `ramp(lt, ...)`；输入文字用 `text.slice(0, Math.floor(progress * len))`。
- 界面元素用 `transform: scale()` / `translate()` 做推近与聚焦；需要强调的区域加高亮框或遮罩，其余区域降透明度。
- 结果状态要停留 ≥0.8s；复杂界面只保留关键区域，缩小后看不清的细节直接删掉。
- **注意**：不依赖滚动、悬停、键盘交互；不用真实录屏或在线页面截图作为运动主体。

## 2. 图片与媒体素材

- 图片用 `<img src="assets/...">`，本地文件或 `data:`，不用外链；动画用 `seek(t)` 里算 `transform`（推近、平移、遮罩揭示），不用 CSS 动画或 `object-position` 过渡。
- 图片铺满时加半透明遮罩层（scrim）保证叠字可读；文字仍遵守 `references/specs.md` 的安全区与字号下限。
- 视频片段用 `<video data-clip>`；渲染器在加载时暂停并静音所有 `<video>` / `<audio>`，每帧按 `currentTime = clamp(t - data-start, 0, duration)` 定位并等待 `seeked`：

```html
<video data-clip data-start="2" src="assets/clip.mp4" muted playsinline preload="auto"></video>
```

- `data-start` 是片段在视频时间轴上的起点（秒，默认 0）；页面在 `seek(t)` 里按 `t >= start && t < start + 片段时长` 控制显隐与叠加层。
- 片段要求：H.264 MP4 / yuv420p，长度裁到实际用到的几秒，避免整段长素材拖慢渲染；不需要片段自带音轨。
- **注意**：媒体文件必须是本地路径；`file://` 页面下相对路径与页面同目录解析。首帧前确保片段 `readyState >= 1`（渲染器会自动等待元数据）。

## 3. 数据可视化

- 数字滚动：`value = from + (to - from) * easeOutExpo(p)`，按 `t` 直接算，不累加；格式化在最后一步做（千分位、百分号、小数位）。
- 柱状/条形：高度或宽度用缓动插值，最后 1s 静止展示；柱间留白，坐标轴与网格弱化。
- 折线：用 SVG `stroke-dasharray` / `stroke-dashoffset` 或 Canvas 按 `t` 截取折线点；描边宽度 ≥ 4px（1080 宽）。
- 环形/进度条：`arc` 半径用 `Math.max(0, r)` 保护；进度角 `Math.PI * 2 * p`。
- 一屏只强调一个主数字或一条结论，其余做陪衬；数据必须来自真实输入，不编造精度。
- **注意**：图表动画结束后至少停留 1s；数字和单位在 title-safe 内。

## 4. 动态文字与标题卡

- 适合 5-15s 短片：一句主标题 + 2-3 条支撑信息；每屏 3-7 个词或一行短句，中文阅读速度按 4-6 字/秒留时间。
- 入场用遮罩揭示（`clip-path` 或外层 `overflow: hidden` + `translateY`）、逐词淡入、字距收紧；强调词用颜色或放大 1.1-1.2 倍，不逐字乱跳。
- 字幕条：底部安全区上方，深色半透明底或描边保证对比度；同一时刻只高亮当前句/当前词。
- 标题卡作为章节分隔时停留 0.8-1.5s，和下一节拍用 0.15-0.25s 过渡。
- **注意**：正文 ≥ 3.2% 画宽、注释 ≥ 2.6%；不把整段文案塞满屏幕；不用无限循环的文字动画。

## 5. 音频驱动

- 两种用法：外部音轨用 `--audio track.mp3` 混流；画面节拍按已知时间点硬编码在 `seek(t)` 里。
- **先拿时间表**：配音稿或音乐卡点先整理成 `[{ start, end, text }]` 或节拍秒数数组，直接写进页面常量；不要在页面里用 Web Audio 分析音频（渲染时无声、不可重复）。
- 字幕同步：按 `t` 查找当前句，当前句高亮、上一句淡出；长句拆成 ≤12 字的短句，避免逐帧重排。
- 卡点动效：在节拍时间点触发一次脉冲/缩放（`ramp(t, beat, 0.25)`），不要用 `setTimeout` 或音频 `currentTime` 事件。
- 画面仍要静音可看懂：关键信息烧录在画面里，音频只是增强。
- **注意**：音轨时长与 `data-duration` 对齐，结尾留 ≥1s 静止；混流由 `render.mjs --audio` 完成，页面里的 `<audio data-clip>` 只做时间参考，不产生声音。

## 6. 3D 与风格化画面

- **CSS 3D**：`perspective` + `rotateX/Y` + `translateZ` 做卡片翻转、空间旋转；变换全部由 `seek(t)` 计算，不用过渡。示例见 `examples/perspective/perspective.html`。
- **Canvas 2D 投影**：自己写透视除法（`scale = focal / (focal + z)`）或等距投影，画多边形和描边；比 WebGL 稳，适合短视频。
- **WebGL**：只在需要 shader 时用；把 `t` 作为 uniform 传入，不用随机函数和外部纹理库；渲染器默认 `--disable-gpu`，WebGL 走软件渲染，shader 保持轻量并用 `--check` 验证。
- 风格化配色控制在 4 色以内，背景干净；文字用 DOM 叠加，不画在 WebGL / Canvas 里。
- **注意**：所有变换是 `t` 的纯函数；不要在 shader 里用 `Math.random()` 或依赖帧计数；3D 场景同样要满足首帧完整、尾帧干净。

## 混用规则

- 一个节拍只选一种主格式；混用时文字负责信息，图形/媒体负责演示。
- 节拍之间用 0.15-0.25s 过渡，新节拍在局部 `t=0` 已有可见内容。
- 格式切换不改变画幅与安全区规则，字号下限和可读性检查对所有格式一致。
