---
name: motion-video
description: >-
  用 HTML 做确定性动态短视频：把信息卡、数据图、终端演示、UI 操作演示、图片/视频素材、形状变形、粒子与物理模拟、
  产品介绍与流程讲解写成可按时间定位的网页，用 headless Chrome 逐帧渲染成 MP4，支持 9:16 / 1:1 / 16:9。
  当用户提到做动态卡片、数据动画视频、代码演示视频、UI 操作演示视频、图片/视频素材混排、AI 配音口播、音频驱动字幕、形状/粒子动画、物理模拟视频、
  产品介绍视频、流程讲解视频、HTML 转视频、把图卡做成视频时使用。
  触发词：动态卡片、数据动画、形状动画、粒子动效、物理模拟、产品介绍、流程讲解、UI 演示、AI 配音、口播视频、视频生成、HTML 转视频、motion graphics、信息图视频。
  EN: Deterministic HTML-to-MP4 motion videos — data animations, terminal demos,
  shape morphs, particle and physics simulations, product walkthroughs, UI walkthroughs,
  image/video clips, automated TTS voiceover, audio-synced captions, title cards and captions rendered frame by frame.
  Triggers: motion video, HTML to video, animated card, shape animation, particle simulation,
  product walkthrough, UI walkthrough, media montage, voiceover, TTS, audio-driven captions, data animation, motion graphics.
  不适用于：真人/实拍/电影感素材、长视频剪辑与调色、纯静态图卡。
metadata:
  version: 0.1.0
---

# motion-video

把一段动效写成 HTML，逐帧渲染成 MP4——短片 5-15 秒，多节拍长视频 15-60 秒（横版可到 90 秒）。核心不是录屏，而是**确定性逐帧渲染**：画面是时间 `t` 的纯函数，同一份 HTML 每次渲染结果完全一致。

交付规格见 [references/delivery-specs.md](references/delivery-specs.md)，分镜与叙事见 [references/storyboard.md](references/storyboard.md)，动效参数与时间函数见 [references/motion-design.md](references/motion-design.md)，镜头语言见 [references/cinematography.md](references/cinematography.md)，转场特效见 [references/transitions.md](references/transitions.md)，图形动效见 [references/motion-graphics.md](references/motion-graphics.md)，数据可视化见 [references/data-visualization.md](references/data-visualization.md)，标题与字幕见 [references/titles-and-captions.md](references/titles-and-captions.md)，内容形态见 [references/content-patterns.md](references/content-patterns.md)，封面设计见 [references/cover.md](references/cover.md)，自动配音与口播见 [references/voiceover.md](references/voiceover.md)，动效质感与程序化音效见 [references/motion-polish.md](references/motion-polish.md)。

## 环境要求

- Node 22+（依赖全局 `WebSocket` / `fetch`）
- Chrome / Edge / Chromium（可用 `CHROME_PATH` 或 `--chrome` 指定）
- ffmpeg（`brew install ffmpeg` / `apt install ffmpeg`；或用 `--ffmpeg` 指定）
- 可选：`edge-tts`（`pip install edge-tts`，用于自动配音与词级时间戳；虚拟环境可用 `--edge-python` 或 `EDGE_TTS_PYTHON` 指定）
- 脚本零 npm 依赖；视觉风格用 `assets/style-packs.css` 与 `assets/template-style.html`

## 工作流

1. **确认输入与交付规格**：内容来源（成稿或创意 brief，含核心信息、叙事结构、收束句；没有 brief 时先定一句核心信息与结尾收束句）、目标平台/画幅（9:16、1:1、16:9）、时长、是否静音；按 [references/delivery-specs.md](references/delivery-specs.md) 定像素尺寸和安全区。时长由内容复杂度决定：单点结论 5-15s；多个并列观点/报告拆解 30-60s，每个节拍只讲一个观点（见 [references/storyboard.md](references/storyboard.md)）。
2. **定方向、内容形态与分镜**：先按内容气质（`launch` 发布 / `report` 数据 / `opinion` 观点 / `narrative` 叙事 / `update` 更新）运行 `node scripts/pick-direction.mjs --tone <tone>`，在视觉主体、镜头运动、转场、质感、声音 5 个维度各选一项；连续两条视频至少 2 个维度不同（脚本自动避开最近 5 条历史）。选项与内容关系不匹配就换项，不为炫技硬塞。**反平庸底线**：转场不能只有淡入淡出（至少 2 种，相邻节拍不重复）；全片不能只有平铺条形图或纯文字一种视觉编码（至少一个节拍用非默认视觉语法）；必须有质感层（颗粒/暗角/漏光/色散/半调/弹簧过冲，与风格包匹配）；声音层不能只有零散 sfx（口播，或音乐床 + 卡点音效；用户明确要求静音除外）。再按 [references/content-patterns.md](references/content-patterns.md) 选每屏主形态（UI 操作演示、图片/视频素材、数据可视化、标题与字幕、音频驱动、3D/风格化）；再按节拍确定每屏的主角——排版（文字 / 数据 / 图表）、图形（形状 / 粒子 / 物理模拟）或混合（DOM 文案 + Canvas 图形，产品介绍与流程讲解默认用这种，见 [references/motion-graphics.md](references/motion-graphics.md)）；写 3-7 个节拍（时间、焦点、文案，按内容复杂度决定，见 [references/storyboard.md](references/storyboard.md)），每个节拍只讲一件事，最后一个节拍收束并回扣核心信息；**每个视觉锚必须有信息**：写清每个视觉单元代表什么、数据变化时图形怎么变，删掉图形只留数字/标题会损失信息；无标签重复方块不是图表。再按 [references/cinematography.md](references/cinematography.md) 与 [references/transitions.md](references/transitions.md) 为节拍选择匹配的镜头运动和转场（推近、视差、3D 翻页、穿越放大、甩镜、分屏、翻牌、色块擦除等），相邻节拍不重复同一种；先把方向、分镜、时长和视觉契约给用户确认，用户已指定或要求直接生成时继续。
3. **写 HTML**：单节拍卡片从 [assets/template-video.html](assets/template-video.html) 起手，多节拍长视频从 [assets/template-scenes.html](assets/template-scenes.html) 起手（DOM 文案 + Canvas 图形 + `data-delay` + 首尾帧规则），按下方契约实现 `window.seek(t)`；需要弹簧、过冲、挤压拉伸、颗粒/暗角等质感时加载 [assets/motion-kit.js](assets/motion-kit.js)（见 [references/motion-polish.md](references/motion-polish.md)）；需要风格包时从 [assets/template-style.html](assets/template-style.html) 起手并切换 `data-style`；数据图用 [assets/viz-kit.js](assets/viz-kit.js)；口播视频从 [assets/template-voiceover.html](assets/template-voiceover.html) 起手（加载 `cues.js`，字幕逐词高亮）；封面单独从 [assets/template-cover.html](assets/template-cover.html) 起手，不直接用视频帧；示例见 `examples/openrouter/openrouter.html`（9:16 数据卡）、`examples/terminal/terminal.html`（16:9 终端演示）和 `examples/shapes/shapes.html`（16:9 Canvas 形状变形 + 物理模拟）。
4. **自查与预览**：浏览器打开 HTML 预览；跑 `node scripts/render.mjs <file> --check`（校验契约、扫描整条时间轴的 seek 异常、抽 5 帧检测空白/静态、检查最后 1s 是否静止，并审计首尾帧文字溢出、越界与低对比度）；**`--check` 不审计 Canvas 文本**，必须用 `--check --at 2.6,7.5,12.6 --at-dir .tmp/<slug>-frames` 按每个节拍和转场前后导出 PNG，检查标签是否压节点/边线、数值是否贴边、文字是否压图形；用 `node scripts/contact-sheet.mjs <mp4> -o sheet.png` 生成抽帧总览；有音轨时跑 `node scripts/audio-check.mjs <wav|mp4>` 检查响度与真峰值（技术底线，不代表声音设计成立）；参考外部音频可用 `node scripts/audio-beats.mjs <audio>` 提取 BPM/onset；参考视频可用 `node scripts/video-analyze.mjs <video>` 看配色/运动/切点；两个版本对比用 `node scripts/frame-diff.mjs <a> <b>`；确认模板/示例中的占位符与过程标签已替换或删除；对照方向选择复核：5 个维度都有明确选择，至少一个与内容相关的 signature moment（镜头运动/转场/数据叙事），与上一条视频差异 ≥2 维度，声音层是口播或音乐床 + 音效而不是只有零散 sfx。
5. **渲染与声音**：`node scripts/render.mjs <file> -o output/<slug>/<slug>.mp4`；需要其他格式用 `--format webm|gif|apng|mov`，透明叠加用 `--alpha --format webm|mov`，轻量运动模糊用 `--motion-blur 3`；纯音乐加 `--bgm track.mp3`；需要程序化音效/卡点时写 `cues.json`，跑 `node scripts/sfx.mjs cues.json -o output/<slug>/soundtrack.wav` 再 `--audio soundtrack.wav`（见 [references/motion-polish.md](references/motion-polish.md)）；多画幅/多格式批量输出用 `node scripts/batch.mjs jobs.json --out-dir output`；口播先跑 `node scripts/voiceover.mjs script.txt --out-dir output/<slug>/voice --voice xiaoxiao` 生成配音与 `cues.js`（无 edge-tts 时自动降级到 macOS `say`，`mode: say-per-line`；再不行用 `--tts` 接云 TTS），再 `--voice voice/voice.m4a --bgm track.mp3`（自动 ducking 与响度标准化）。封面用独立封面页导出：`node scripts/render.mjs <slug>-cover.html --cover output/<slug>/<slug>-cover.png`，规则见 [references/cover.md](references/cover.md)。
6. **交付**：输出目录含 HTML 源码、MP4 成片、封面 PNG；口播视频附 `voice/cues.srt`；附 [references/delivery-specs.md](references/delivery-specs.md) 的渲染前检查清单。

## HTML 契约（硬性）

- 导出画面是 `[data-video]` 根元素：固定 `data-width` × `data-height`，`data-duration`（秒），`data-fps` 默认 30；`body` 无外边距，根元素不被滚动裁剪。
- 画面状态必须是 `t`（秒）的纯函数：实现 `window.seek(t)`，或把 seek 方法挂到 `window.__timelines`（函数或带 `seek(t)` 的对象），或在页面里使用 CSS/WAAPI 动画（渲染器会暂停后逐帧设置 `currentTime`）；优先 `window.seek(t)`。
- 禁止在画面代码里用 `Date.now()`、`Math.random()`、`setTimeout` / `setInterval`、网络请求；不要用上一帧状态做累加。
- Canvas 画面：canvas 像素尺寸等于 `data-width` × `data-height`；每帧在 `seek(t)` 内清空后全量重绘；物理/粒子模拟用固定步长在加载阶段预计算轨迹，再按 `t` 查表插值，不在每帧重算历史。
- 图形为主的节拍以形状和运动为主角，文字只做锚点（标签、一句收束）；混合布局与分工见 [references/motion-graphics.md](references/motion-graphics.md)。
- **视觉锚必须有信息**：每个视觉单元对应可命名的内容/数据单元；无标签重复方块不是图表；删掉图形只留数字/标题不损失信息，就删掉图形。封面数据英雄必须是真实图表（标签/数值/刻度），不是无标签网格。
- 媒体素材只用本地文件：图片用 `<img>`；视频片段用 `<video data-clip data-start="<s>" muted playsinline preload="auto">`，渲染器加载时暂停并静音所有 `<video>` / `<audio>`，每帧按 `currentTime = clamp(t - data-start, 0, duration)` 定位并等待 `seeked`；页面内 `<audio>` 不出声，音轨用 `--audio` / `--voice` / `--bgm` 混流。详见 [references/content-patterns.md](references/content-patterns.md)。
- 口播视频：`cues.js` 与 HTML 同目录，画面时长由 `window.VOICE_DURATION` 写入 `data-duration`；字幕必须烧录并按 `CUES` 切换，优先逐词高亮；字幕是紧凑辅助层（默认 `bar` 紧凑条 / `clean` 无底 / `big` 短金句，1-2 行，64-72px，左右各留 120px），不用全宽大卡片；脚本一行一句、首句给钩子；规则见 [references/voiceover.md](references/voiceover.md)。
- 字体与素材本地化（系统字体或 `assets/` 内文件），不依赖 CDN；避免字体加载失败导致画面漂移。
- 预览控件（播放按钮、进度条）放在 `[data-video]` 外并加 `data-render-hide`，渲染时自动隐藏。
- 可读性下限：正文/字幕 ≥ 3.2% 画宽、注释 ≥ 2.6%、标题 6-10%、主数字 ≥ 12%；关键文字放在 80% title-safe 内。
- 竖版构图：关键文字放在 y 192–1574，构图重心在可用区中心（约 y 883）；背景/图形可延伸到画幅底部，不留整块空白底。
- 横版构图（16:9）：内容重心在画面中部（约 y 540），左侧文字列与右侧视觉锚垂直居中对齐；扣除底部字幕带后，底部留白不超过画幅高度 20%，不要固定 `top` 对齐把文案堆在上半屏。
- 文案与字幕标点：画面内标题、正文、说明、图卡文案和字幕句末不加句号（问号、感叹号、省略号保留）；TTS 脚本保留标点用于停顿，`voiceover.mjs` 生成字幕时自动去掉句末句号；`--check` 会把句末句号报 FAIL。
- 分栏布局：文字与视觉主体分栏，文字容器宽度不超过视觉块左边界减 32–48px；卡片、图表、截图、装饰主体等视觉块加 `data-avoid`，`--check` 会检查文字与 `[data-avoid]` 是否重叠并在重叠时 FAIL。
- **Canvas 文本安全区**：标签位置按字号/基线计算，和节点、边线、条形保持间距；数值区按实际文字宽度预留 gutter；`VizKit` 的 `drawNetwork` / `drawBars` 已提供安全默认值，但 `--check` 不审计 Canvas 文本，必须逐拍/转场抽帧人工复核。
- 默认静音可看懂：关键信息烧录在画面里；不做无限循环动画；结尾至少停留 1s。
- 视频画面不是网页：禁止常驻页眉、页脚、顶栏、栏目名和主题复述（同一主题、品牌名或章节名不在每帧顶部或底部重复）；禁止把制作过程、工具能力或格式说明写进画面（如“静音可读”“渲染可复现”“直接烧录”“确定性逐帧”“CSS 3D 空间旋转”）。每处文案只承载内容：来自用户内容、真实数据、来源或品牌；来源、单位、日期只在需要时出现一次，不重复。教程步骤、流程编号、章节号等真实内容编号不受此限。UI 演示里模拟应用自身的顶栏属于内容，给该容器加 `data-allow-chrome` 可跳过常驻 chrome 检查。
- 首帧完整、尾帧干净：第 0 帧就有完整内容（首个节拍不淡入）；最后一帧是完整静止构图（末节拍不淡出，循环粒子在结束前收束或淡出）。
- 封面独立设计：先按 [references/cover.md](references/cover.md) 选原型（产品卡 / 大字报 / 数据英雄 / 对比等），一个钩子（3-4 行大标题）+ 一个视觉锚 + 高对比，主体放在 3:4 居中裁切安全区内；同系列连续封面不重复版式；不直接用视频帧、不放播放按钮/HUD/免责声明。
- 多节拍切换用 [references/cinematography.md](references/cinematography.md) 与 [references/transitions.md](references/transitions.md) 的镜头/转场语法：常规转场 0.2-0.45s，3D 翻页 0.5-0.8s，闪切 0.1-0.2s；新节拍在局部 `t=0` 已有内容，避免中间闪空；转场由内容关系决定，一条视频不超过 2-3 种，相邻节拍不重复同一种。
- 预览缩放用模板里的 `fitPreview()`（渲染器注入 `window.__MOTION_RENDER__` 时跳过），不要用 CSS 媒体查询缩放整页。

## 脚本

| 脚本 | 作用 |
| --- | --- |
| `scripts/render.mjs <video.html> -o out.mp4` | 逐帧渲染并编码；支持 `--format mp4\|webm\|gif\|apng\|mov`、`--alpha`（透明 WebM / ProRes 4444 MOV）、`--motion-blur <2-4>`、`--fps`、`--duration`、`--width`、`--height`、`--crf`、`--png`、`--audio`、`--voice`、`--bgm`、`--bgm-volume`、`--poster`、`--poster-at <s>`、`--cover <png>`、`--cover-at <s>`、`--samples <dir>`、`--at <t1,t2,...>`、`--at-dir <dir>`、`--ffmpeg`、`--chrome` |
| `scripts/render.mjs <cover.html> --cover out.png` | 封面页只导出一张 PNG（默认 t=0，`--cover-at <s>` 可选帧），不需要 ffmpeg；用于独立设计的封面页 |
| `scripts/pick-direction.mjs` | 方向选择：按内容气质（`--tone launch\|report\|opinion\|narrative\|update`）从视觉主体/镜头/转场/质感/声音 5 个维度给出 3 组方案，带滚动历史（`.motion-video/direction-history.json`，`--reset` 清空）避免连续视频重复 |
| `scripts/voiceover.mjs <script.txt> --out-dir <dir>` | 自动配音：默认用 `edge-tts` 整段合成 + 词级时间戳；无 edge-tts 时 macOS 自动降级到 `say` 逐句合成；支持 `--voice xiaoxiao\|xiaoyi\|yunyang\|yunxi\|cute`、`--rate`、`--pitch`、`--volume`、`--tts` 自定义命令、`--rewrite`、`--list-voices`；输出 `voice.m4a`、`cues.json`、`cues.js`、`cues.srt` |
| `scripts/edge_tts_words.py` | `voiceover.mjs` 调用的 edge-tts 辅助脚本：整段合成并输出 `WordBoundary` 词级时间戳（需要 `pip install edge-tts`） |
| `scripts/sfx.mjs <cues.json> -o soundtrack.wav` | 程序化音效合成：whoosh、riser、hit、impact、click、pop、sparkle、kick/snare/hat、环境 pad，支持 BPM 节拍网格与声道定位；零依赖、确定性 WAV；与 `render.mjs --audio` 配合做卡点音轨 |
| `scripts/batch.mjs <jobs.json> [--out-dir <dir>]` | 批量渲染：按 JSON 清单依次调用 `render.mjs`，支持 `variants` 展开多画幅/多格式/多音频变体；`--dry-run` 只打印命令 |
| `scripts/contact-sheet.mjs <video> -o sheet.png` | 抽帧总览图：按帧数/列数/宽度生成 contact sheet，用于快速审片与交付预览 |
| `scripts/audio-check.mjs <file>` | 音频质检：用 ffmpeg `ebur128` 读取综合响度与真峰值，低于 `--min-lufs` 或高于 `--max-peak` 时告警 |
| `scripts/audio-beats.mjs <audio-or-video> [-o beats.json]` | 外部音频分析：ffmpeg 解码 + 频谱通量，输出 BPM、节拍网格、onset 时间表，供卡点/转场对齐 |
| `scripts/frame-diff.mjs <a.mp4> <b.mp4> [--threshold 0.9]` | 版本对比：ffmpeg SSIM 逐帧比对，输出均值/最差帧/时间点，可设阈值失败 |
| `scripts/video-analyze.mjs <video> [-o report.json]` | 参考视频低层分析：主色、明暗、运动强度、镜头切换点、平均镜头时长 |
| `scripts/render.mjs <video.html> --check` | 校验页面契约 + 按 0.25s 扫描整条时间轴（报异常秒数与错误）+ 抽 5 帧检测空白帧、静态视频 + 最后 1s 静止检查（WARN）+ 首尾帧文字溢出/越界/低对比度审计 + 0.5s 采样检测文字与 `[data-avoid]` 视觉块重叠 + 构图重心审计（所有画幅，排除字幕带，底部留白 > 21% 告警）+ 文案审计（句末句号 FAIL；常驻顶栏/页脚、制作过程说明、模板占位与节拍进度）；可配合 `--at`/`--at-dir` 只导出指定帧，不调用 ffmpeg |

## 参考与示例

- [references/delivery-specs.md](references/delivery-specs.md)：画幅、安全区、可读性下限、编码与交付
- [references/storyboard.md](references/storyboard.md)：分镜结构、叙事节奏、视觉规则
- [references/narrative-templates.md](references/narrative-templates.md)：叙事模板（产品发布、数据简报、功能更新、案例复盘、清单观点、品牌宣言）
- [references/motion-design.md](references/motion-design.md)：动效参数、缓动、时间函数、禁止项
- [references/cinematography.md](references/cinematography.md)：镜头语言（推拉、视差、焦点转移、环绕倾斜、轻震、甩镜）
- [references/transitions.md](references/transitions.md)：转场特效（3D 翻页、穿越放大、形状匹配、遮罩擦除、分屏、卡片翻转、翻牌滚轮、闪切、扫光、液体、glitch）
- [references/motion-graphics.md](references/motion-graphics.md)：图形动效与模拟（形状变形、粒子、物理预积分、确定性随机）
- [references/data-visualization.md](references/data-visualization.md)：数据可视化（数字滚动、图表生长、条形竞赛、地图、2.5D）
- [references/titles-and-captions.md](references/titles-and-captions.md)：标题卡、动态文字、字幕
- [references/content-patterns.md](references/content-patterns.md)：内容形态与做法（UI 演示、图片/视频素材、音频驱动、3D/风格化）
- [references/cover.md](references/cover.md)：封面设计（独立封面页、3:4 裁切安全区、钩子 + 视觉锚、导出与检查）
- [references/voiceover.md](references/voiceover.md)：自动配音与口播（音色预设、TTS 适配、词级字幕、混音响度、检查清单）
- [references/motion-polish.md](references/motion-polish.md)：动效质感与程序化音效（弹簧/过冲/挤压拉伸、颗粒/暗角/辉光/漏光/半调、音效合成与卡点）
- [references/styles/](references/styles/)：Motion 风格包（科技发布、编辑数据、瑞士网格、新粗野、柔和产品、电影纪实）
- [assets/style-packs.css](assets/style-packs.css) / [assets/template-style.html](assets/template-style.html)：风格包 CSS 变量与起手模板（切换 `data-style`）
- [assets/viz-kit.js](assets/viz-kit.js)：Canvas 数据可视化 helper（条形、折线、环形、网络图）；标签按字号/基线避让，横向条形自动预留标签/数值 gutter
- [assets/motion-kit.js](assets/motion-kit.js)：确定性动效工具（spring、overshoot、squash、stagger、颗粒/暗角绘制）
- [assets/template-video.html](assets/template-video.html)：9:16 单节拍起手模板（含预览 HUD）
- [assets/template-scenes.html](assets/template-scenes.html)：16:9 多节拍起手模板（DOM 文案 + Canvas 图形 + 首尾帧规则 + 预览自适应缩放）
- [assets/template-voiceover.html](assets/template-voiceover.html)：9:16 口播模板（加载 `cues.js`、逐词高亮字幕、按句切场景、3 种字幕样式）
- [assets/template-cover.html](assets/template-cover.html)：9:16 产品卡型封面模板（大标题 + 示例卡片 + `--cover` 导出）
- [assets/template-cover-type.html](assets/template-cover-type.html)：9:16 大字报型封面模板（观点/反常识）
- [assets/template-cover-data.html](assets/template-cover-data.html)：9:16 数据英雄型封面模板（大数字 + 小图表）
- [assets/template-cover-compare.html](assets/template-cover-compare.html)：9:16 对比型封面模板（误区 vs 正解）
- `examples/ui-demo/ui-demo.html`：16:9 UI 操作演示（光标路径 + 点击涟漪 + 进度 + 结果面板）
- `examples/media-clip/media-clip.html`：16:9 图片 + `<video data-clip>` 视频片段（本地素材逐帧定位）
- `examples/dataviz/dataviz.html`：9:16 数据可视化（主数字 + 环形进度 + 条形图）
- `examples/kinetic-type/kinetic-type.html`：1:1 动态文字标题卡（三节拍交叉淡入）
- `examples/audio-captions/audio-captions.html`：9:16 音频驱动字幕 + 节拍波形（配合 `--audio`）
- `examples/perspective/perspective.html`：16:9 CSS 3D 旋转立方体（风格化空间感）
- `examples/openrouter-report/openrouter-report.html`：16:9 英文真实数据简报（OpenRouter State of AI 2026：模型迭代、开源权重、价格下降，三节拍 Canvas 图表）
- `examples/openrouter/openrouter.html`：9:16 数据卡（数字滚动 + 进度条）
- `examples/terminal/terminal.html`：16:9 终端打字 + 进度条
- `examples/shapes/shapes.html`：16:9 Canvas 图形动效（圆 → 方 → 三角变形 + 重力弹跳 + 粒子汇聚）
- `examples/cinematography/cinematography.html`：9:16 镜头语言（视差推近、焦点转移、轻震、环绕倾斜、甩镜、拉远收束）
- `examples/transitions/transitions.html`：16:9 转场特效（3D 翻页、卡片翻转、色块擦除、分屏滑移、闪切、翻牌滚轮、圆形匹配揭示、扫光、glitch）
- `examples/organic-transitions/organic-transitions.html`：16:9 有机转场（液态/墨迹揭示、撕纸擦除、斜切遮罩、扫光）
- `examples/data-story/data-story.html`：16:9 数据叙事（2.5D 等距柱状、条形竞赛排名、枢纽网络飞入）
- `examples/spring-showcase/spring-showcase.html`：16:9 动效质感综合（弹簧/过冲/次级运动、颗粒/暗角/漏光/色散、节拍卡点与程序化音效；配 `cues.json`）

## 常见故障

- `ffmpeg not found`：安装 ffmpeg，或用 `--ffmpeg <path>` 指定。
- `no [data-video] root element found`：检查根元素是否带 `data-video` 及尺寸属性。
- `[data-video] size is ...`：`data-width/height` 与 CSS 尺寸不一致，统一成目标像素。
- `check FAIL: all sampled frames are identical`：画面没有动，检查 `seek(t)` 是否真的改变了状态。
- `FAIL seek(1.25s): ...`：该时间点的绘制抛异常，按秒数定位并保护半径/模运算（负数取模用 `((x % 1) + 1) % 1`）。
- `The radius provided (...) is negative`：`arc` / 缩放 / alpha 未用 `Math.max(0, ...)` 或 `clamp01` 保护。
- `FAIL div.xxx "..." is clipped` / `extends outside [data-video]`：文字被容器裁切或超出画幅，缩短文案、加大容器或调整位置；`WARN ... contrast` 是文字与实色背景对比度低于 3:1，换色或加深遮罩。
- `FAIL p.desc "..." overlaps [data-avoid] div.xxx`：文字压到视觉块；收窄文字列（给视觉块留 32-48px gutter）或下移/右移视觉块，不要用 z-index 硬盖。
- `WARN portrait composition sits high`：竖版内容重心偏上、底部文字留白超过画幅 21%；把内容块下移或在可用区内垂直居中，并用背景/图形填充底部，关键文字仍保持在 y 192–1574。
- `<video>` 片段画面不动或首帧黑：检查 `src` 是否本地路径、`data-start` 是否与节拍对齐、片段是否为 H.264 MP4；`--check` 输出的 `media=N` 表示检测到的媒体元素数量。
- `voiceover: no TTS adapter`：安装 `edge-tts`（`pip install edge-tts`，虚拟环境用 `--edge-python` 指定）、用 macOS `say`（自动降级）或通过 `--tts` 传入自定义 TTS 命令模板。
- `voiceover: edge-tts is not installed`：Python 环境里没有 `edge_tts`；换用装有它的解释器或改用 `--tts`。
- 口播字幕不显示或时长不对：确认 `cues.js` 与 HTML 同目录，且 `voiceover.mjs` 输出的 `VOICE_DURATION` 已写入 `data-duration`。
- 预览只看到画面一部分：窗口小于画幅，用 `fitPreview()` 缩放（不要用 CSS 媒体查询，渲染时会被误缩放）。
- 转场中间帧空白、文字越界或双重曝光：`--check` 只审计首尾帧，按转场时间点用 `--check --at t1,t2 --at-dir <dir>` 抽帧检查；甩镜/分屏让旧场景与新场景同时可见，穿越放大/闪切用品牌色覆盖交换瞬间。
- 3D 翻页露空白或背面错位：下一页作为静态底层在翻页开始时就已可见，当前页绕左边缘翻走，背面放纸张底色；容器设 `transform-style: preserve-3d`，双面设 `backface-visibility: hidden`；不要等翻完再显示下一页。
- 字体不一致：外部字体没加载完；改用系统字体或把字体文件放进页面同目录。
