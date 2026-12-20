---
name: motion-video
description: >-
  用 HTML 做确定性动态短视频：把信息卡、数据图、终端演示、标题卡、字幕叠加写成
  可按时间定位的网页，用 headless Chrome 逐帧渲染成 MP4，支持 9:16 / 1:1 / 16:9。
  当用户提到做动态卡片、数据动画视频、代码演示视频、HTML 转视频、把图卡做成视频时使用。
  触发词：动态卡片、数据动画、视频生成、HTML 转视频、motion graphics、信息图视频。
  EN: Deterministic HTML-to-MP4 motion videos — data animations, terminal demos,
  title cards and captions rendered frame by frame. Triggers: motion video,
  HTML to video, animated card, data animation, motion graphics.
  不适用于：真人/实拍/电影感素材、长视频剪辑与调色、纯静态图卡（用 social-card）。
metadata:
  version: 0.1.0
---

# motion-video

把一段 5-15 秒的动效写成 HTML，逐帧渲染成 MP4。核心不是录屏，而是**确定性逐帧渲染**：画面是时间 `t` 的纯函数，同一份 HTML 每次渲染结果完全一致。

完整规格见 [references/specs.md](references/specs.md)，分镜与动效规则见 [references/motion.md](references/motion.md)。

## 环境要求

- Node 22+（依赖全局 `WebSocket` / `fetch`）
- Chrome / Edge / Chromium（可用 `CHROME_PATH` 或 `--chrome` 指定）
- ffmpeg（`brew install ffmpeg` / `apt install ffmpeg`；或用 `--ffmpeg` 指定）
- 脚本零 npm 依赖；视觉风格可复用 social-card 的风格包（可选，不依赖也能跑）

## 工作流

1. **确认输入与规格**：内容来源、目标平台/画幅（9:16、1:1、16:9）、时长、是否静音；按 [references/specs.md](references/specs.md) 定像素尺寸和安全区。
2. **写分镜**：3-5 个节拍（时间、焦点、文案），每个节拍只讲一件事；先把分镜和时长给用户确认，用户已指定或要求直接生成时继续。
3. **写 HTML**：从 [assets/template-video.html](assets/template-video.html) 起手，按下方契约实现 `window.seek(t)`；示例见 `examples/openrouter/openrouter.html`（9:16 数据卡）和 `examples/terminal/terminal.html`（16:9 终端演示）。
4. **自查与预览**：浏览器打开 HTML 预览；跑 `node scripts/render.mjs <file> --check`，再 `--samples .tmp/<slug>-frames` 抽 5 帧检查文字、安全区、动效节奏。
5. **渲染**：`node scripts/render.mjs <file> -o output/<slug>/<slug>.mp4 --poster output/<slug>/<slug>-poster.png`；需要音轨加 `--audio track.mp3`。
6. **交付**：输出目录含 HTML 源码、MP4 成片、可选封面帧；附 [references/specs.md](references/specs.md) 的渲染前检查清单。

## HTML 契约（硬性）

- 导出画面是 `[data-video]` 根元素：固定 `data-width` × `data-height`，`data-duration`（秒），`data-fps` 默认 30；`body` 无外边距，根元素不被滚动裁剪。
- 画面状态必须是 `t`（秒）的纯函数：实现 `window.seek(t)`，或在页面里使用 CSS/WAAPI 动画（渲染器会暂停后逐帧设置 `currentTime`）；优先 `window.seek(t)`。
- 禁止在画面代码里用 `Date.now()`、`Math.random()`、`setTimeout` / `setInterval`、网络请求；不要用上一帧状态做累加。
- 字体与素材本地化（系统字体或 `assets/` 内文件），不依赖 CDN；避免字体加载失败导致画面漂移。
- 预览控件（播放按钮、进度条）放在 `[data-video]` 外并加 `data-render-hide`，渲染时自动隐藏。
- 可读性下限：正文/字幕 ≥ 3.2% 画宽、注释 ≥ 2.6%、标题 6-10%、主数字 ≥ 12%；关键文字放在 80% title-safe 内。
- 默认静音可看懂：关键信息烧录在画面里；不做无限循环动画；结尾至少停留 1s。

## 脚本

| 脚本 | 作用 |
| --- | --- |
| `scripts/render.mjs <video.html> -o out.mp4` | 逐帧渲染并编码 MP4；支持 `--fps`、`--duration`、`--width`、`--height`、`--crf`、`--png`、`--audio`、`--poster`、`--poster-at <s>`、`--samples <dir>`、`--ffmpeg`、`--chrome` |
| `scripts/render.mjs <video.html> --check` | 校验页面契约 + 抽 5 帧，检测空白帧、静态视频；不调用 ffmpeg |

## 参考与示例

- [references/specs.md](references/specs.md)：画幅、安全区、可读性下限、编码与交付
- [references/motion.md](references/motion.md)：分镜结构、动效参数、禁止项
- [assets/template-video.html](assets/template-video.html)：9:16 起手模板（含预览 HUD）
- `examples/openrouter/openrouter.html`：9:16 数据卡（数字滚动 + 进度条）
- `examples/terminal/terminal.html`：16:9 终端打字 + 进度条

## 常见故障

- `ffmpeg not found`：安装 ffmpeg，或用 `--ffmpeg <path>` 指定。
- `no [data-video] root element found`：检查根元素是否带 `data-video` 及尺寸属性。
- `[data-video] size is ...`：`data-width/height` 与 CSS 尺寸不一致，统一成目标像素。
- `check FAIL: all sampled frames are identical`：画面没有动，检查 `seek(t)` 是否真的改变了状态。
- 字体不一致：外部字体没加载完；改用系统字体或把字体文件放进页面同目录。
