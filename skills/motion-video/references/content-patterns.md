# 内容形态与做法

按内容形态选做法；一条视频可以混用多种形态（产品介绍常是 UI 演示 + 动态文字 + 数据可视化）。先定每屏的主形态，再按节拍组合。`examples/` 中的文件是成品案例，不是带教学标注的模板；生成物中不出现形态名、节拍进度或示例占位文案。

| 形态 | 适合 | 主要载体 | 详见 / 示例 |
| --- | --- | --- | --- |
| UI / 操作演示 | 功能演示、流程走查、操作教程 | DOM + CSS | 本文第 1 节；`examples/ui-demo/ui-demo.html` |
| 图片与媒体素材 | 截图、照片、视频片段、产品展示 | `<img>` / `<video data-clip>` | 本文第 2 节；`examples/media-clip/media-clip.html` |
| 数据可视化 | 指标、对比、趋势、占比 | DOM / Canvas / SVG | [data-visualization.md](data-visualization.md)；`examples/dataviz/dataviz.html` |
| 标题、动态文字与字幕 | 观点、金句、字幕、章节标题 | DOM + CSS | [titles-and-captions.md](titles-and-captions.md)；`examples/kinetic-type/kinetic-type.html` |
| 音频驱动 | 配音讲解、音乐卡点、字幕同步 | DOM + Canvas + `--audio` | 本文第 3 节；`examples/audio-captions/audio-captions.html` |
| 3D 与风格化 | 空间感、风格化视觉、shader | CSS 3D / Canvas 2D 投影 / WebGL | 本文第 4 节；`examples/perspective/perspective.html`、`examples/shapes/shapes.html` |

## 1. UI / 操作演示

- **做法**：用 HTML/CSS 画简化界面（3-5 个关键元素），不要录屏；每一步只演示一个动作：聚焦 → 操作（点击、输入、切换）→ 结果（状态变化、提示）。
- 光标与点击用确定性元素：光标位置按 `t` 沿路径插值，点击时缩放/涟漪用 `ramp(lt, ...)`；输入文字用 `text.slice(0, Math.floor(progress * len))`。
- 界面元素用 `transform: scale()` / `translate()` 做推近与聚焦；需要强调的区域加高亮框或遮罩，其余区域降透明度。
- 结果状态要停留 ≥0.8s；复杂界面只保留关键区域，缩小后看不清的细节直接删掉。
- **注意**：不依赖滚动、悬停、键盘交互；不用真实录屏或在线页面截图作为运动主体。模拟应用自身的顶栏/侧栏属于画面内容，给该容器加 `data-allow-chrome`，`--check` 不会把它当作视频页眉页脚。

## 2. 图片与媒体素材

- 图片用 `<img src="assets/...">`，本地文件或 `data:`，不用外链；动画用 `seek(t)` 里算 `transform`（推近、平移、遮罩揭示），不用 CSS 动画或 `object-position` 过渡。
- 图片铺满时加半透明遮罩层（scrim）保证叠字可读；文字仍遵守 [delivery-specs.md](delivery-specs.md) 的安全区与字号下限。
- 视频片段用 `<video data-clip>`；渲染器在加载时暂停并静音所有 `<video>` / `<audio>`，每帧按 `currentTime = clamp(t - data-start, 0, duration)` 定位并等待 `seeked`：

```html
<video data-clip data-start="2" src="assets/clip.mp4" muted playsinline preload="auto"></video>
```

- `data-start` 是片段在视频时间轴上的起点（秒，默认 0）；页面在 `seek(t)` 里按 `t >= start && t < start + 片段时长` 控制显隐与叠加层。
- 片段要求：H.264 MP4 / yuv420p，长度裁到实际用到的几秒，避免整段长素材拖慢渲染；不需要片段自带音轨。
- **注意**：媒体文件必须是本地路径；`file://` 页面下相对路径与页面同目录解析。首帧前确保片段 `readyState >= 1`（渲染器会自动等待元数据）。

## 3. 音频驱动

- 两种用法：外部音轨用 `--audio track.mp3` 混流；画面节拍按已知时间点硬编码在 `seek(t)` 里。
- **先拿时间表**：配音稿或音乐卡点先整理成 `[{ start, end, text }]` 或节拍秒数数组，直接写进页面常量；不要在页面里用 Web Audio 分析音频（渲染时无声、不可重复）。
- 字幕同步：按 `t` 查找当前句，当前句高亮、上一句淡出；长句拆成 ≤12 字的短句，避免逐帧重排。
- 卡点动效：在节拍时间点触发一次脉冲/缩放（`ramp(t, beat, 0.25)`），不要用 `setTimeout` 或音频 `currentTime` 事件。
- 画面仍要静音可看懂：关键信息烧录在画面里，音频只是增强。
- **注意**：音轨时长与 `data-duration` 对齐，结尾留 ≥1s 静止；混流由 `render.mjs --audio` 完成，页面里的 `<audio data-clip>` 只做时间参考，不产生声音。
- 口播与 TTS 流程见 [voiceover.md](voiceover.md)。

## 4. 3D 与风格化画面

- **CSS 3D**：`perspective` + `rotateX/Y` + `translateZ` 做卡片翻转、空间旋转、3D 翻页；变换全部由 `seek(t)` 计算，不用过渡。示例见 `examples/perspective/perspective.html`、`examples/transitions/transitions.html`；写法见 [transitions.md](transitions.md) 与 [cinematography.md](cinematography.md)。
- **Canvas 2D 投影**：自己写透视除法（`scale = focal / (focal + z)`）或等距投影，画多边形和描边；比 WebGL 稳，适合短视频。
- **WebGL**：只在需要 shader 时用；把 `t` 作为 uniform 传入，不用随机函数和外部纹理库；渲染器默认 `--disable-gpu`，WebGL 走软件渲染，shader 保持轻量并用 `--check` 验证。
- 风格化配色控制在 4 色以内，背景干净；文字用 DOM 叠加，不画在 WebGL / Canvas 里。
- **注意**：所有变换是 `t` 的纯函数；不要在 shader 里用 `Math.random()` 或依赖帧计数；3D 场景同样要满足首帧完整、尾帧干净。

## 混用规则

- 一个节拍只选一种主形态；混用时文字负责信息，图形/媒体负责演示。
- 节拍之间按 [cinematography.md](cinematography.md) 与 [transitions.md](transitions.md) 选择镜头运动和转场（推近、视差、3D 翻页、穿越放大、分屏、卡片翻转、翻牌滚轮、色块擦除等），常规转场 0.2-0.45s，3D 翻页 0.5-0.8s；新节拍在局部 `t=0` 已有可见内容。
- 形态切换不改变画幅与安全区规则，字号下限和可读性检查对所有形态一致。
