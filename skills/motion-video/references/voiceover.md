# 自动配音与口播

配音有两种做法：**纯音乐 BGM**（见 `assets/template-scenes.html` 与 `--bgm`）和**口播 + BGM**（本文件）。口播默认走自动化 TTS：改完 `script.txt`，一条命令生成配音、时间表、字幕，再渲染成片。

## 音色预设

`scripts/voiceover.mjs` 内置 5 个音色预设（4 个常用 + 1 个可选）；也可以直接传任意 `edge-tts` voice id。

| 预设 | 音色 ID | 定位 | 默认语速 |
| --- | --- | --- | --- |
| `xiaoxiao`（默认） | `zh-CN-XiaoxiaoNeural` | 温暖女声：产品介绍 / 知识口播 | +8% |
| `xiaoyi` | `zh-CN-XiaoyiNeural` | 活泼女声：小红书 / 抖音 / 轻快内容 | +8% |
| `yunyang` | `zh-CN-YunyangNeural` | 专业男声：B 端 / 数据报告 / 发布 | +5% |
| `yunxi` | `zh-CN-YunxiNeural` | 阳光男声：科技 / 开发者 / 年轻内容 | +8% |
| `cute`（可选） | `zh-CN-YunxiaNeural` | 少年可爱男声：萌新教程 / 轻科普 | +8% |

`--list-voices` 打印预设；`--rate`、`--pitch`、`--volume` 可覆盖预设值。

## 流程

1. **写脚本**：`script.txt` 一行一句，按口播习惯拆短句（中文 4–6 字/秒，单句 ≤12 字，一行不超过 20 字）；第一句直接给钩子/结果。
2. **生成配音与时间表**：

```bash
node scripts/voiceover.mjs script.txt --out-dir output/<slug>/voice --voice xiaoxiao
```

输出到 `output/<slug>/voice/`：

- `voice.m4a`：整条配音（48kHz 立体声 AAC 192k）
- `cues.json`：`{duration, voice, cues:[{text, start, end, words, tokens}]}`
- `cues.js`：`window.CUES` + `window.VOICE_DURATION` + `window.VOICE_META`，供 HTML 直接加载
- `cues.srt`：字幕文件，上传平台备用
- `segments/`：逐句音频与缓存（仅自定义 TTS 逐句模式）
- `voice.mp3` / `words.json`：整段合成的中间产物与词级时间戳（仅 edge-tts 整段模式）

3. **写画面**：从 `assets/template-voiceover.html` 起手，把 `cues.js` 放在 HTML 同目录；一个 `<section class="scene">` 对应一句字幕（多出的 cue 复用最后一个 scene）。字幕自动按 `CUES` 显示并高亮当前词。
4. **混音并渲染**：

```bash
node scripts/render.mjs <slug>.html -o output/<slug>/<slug>.mp4 \
  --voice output/<slug>/voice/voice.m4a --bgm track.mp3
```

`--voice` + `--bgm` 会自动做人声标准化、BGM 循环/裁切/淡出、sidechain ducking 和最终响度标准化；只传 `--voice` 或只传 `--bgm` 也可用。`--audio` 用于已混好的单轨，不能与 `--voice/--bgm` 同时使用。

## 两种 TTS 适配

**默认：edge-tts 整段合成（推荐）**

- 整段带标点合成，语气连贯；通过 `edge_tts` Python API 取 `WordBoundary` 词级时间戳，字幕可逐词高亮。
- 安装：`pip install edge-tts`；如果装在虚拟环境里，用 `--edge-python <path>` 或环境变量 `EDGE_TTS_PYTHON` 指定解释器。
- 免费、不需要 API Key，但不是微软官方 SLA；正式商用可换官方 TTS。
- 整段模式按内容 hash 缓存，文案/音色没变时直接复用。

**自定义：`--tts` 命令模板（逐句合成）**

```bash
# 任意 TTS CLI，占位符：{text} {out} {voice} {rate} {pitch} {volume}
node scripts/voiceover.mjs script.txt --out-dir output/<slug>/voice \
  --voice yunyang --tts 'my-tts --voice {voice} --rate {rate} --text {text} --out {out}' --tts-ext mp3
```

- 逐句合成、逐句缓存（改哪句只重跑哪句），字幕为句级时间（无词级高亮）。
- macOS 系统语音示例：`--tts 'say -v Tingting -o {out} --data-format=LEI16@48000 {text}' --tts-ext wav`（音质一般，仅应急）。
- 云 TTS（火山/豆包、MiniMax、阿里云、Azure、ElevenLabs 等）都用这个模板接入；密钥只放在环境变量里，不进仓库。
- `--rewrite "OpenRouter=Open Router"` 可做发音替换（会同时改变字幕显示，需自行取舍）。

**降级：macOS `say`（无 edge-tts 时自动启用）**

- 环境没有 `edge-tts` 且系统是 macOS 时，`voiceover.mjs` 自动用 `say -v Tingting`（缺失时依次尝试 Meijia、Sandy）逐句合成；显式 `--tts` 优先于自动降级。
- 输出 `mode: say-per-line`，字幕为句级时间（无词级高亮）；音质一般，正式交付前试听，需要更好音质时用 `--tts` 接云 TTS。
- 仍无可用 TTS 时，用 `scripts/sfx.mjs` 合成音乐床（pad/kick/hat 循环）+ 卡点音效，不能只交零散音效；静音成片只在用户明确要求时交付。

## 字幕与画面规则

- 画面必须烧录字幕（静音自动播放也能看懂），同时保留 `cues.srt` 给平台上传。
- **字幕是辅助层**，不抢主视觉：默认 `bar`（紧凑半透明深色条，宽度随文字，最大 840px，字号 64px，最多 2 行）；`clean`（无底色，深色文字 + 轻阴影，适合浅色背景，68px）；`big`（78px，短钩子/金句，最多 2 行）。不要用铺满安全区的全宽大白卡或大色块。
- **位置与宽度**：1080×1920 下左右各留 120px（内容宽 ≤840px），水平居中；字幕放在 y 1150-1500，避开底部 18% 平台叠加区（y > 1574）和右侧约 12% 互动按钮区。
- **字号与行长**：竖版正文 64-72px（约 6% 画宽），字重 700-800，使用系统无衬线字体；单句 ≤12 字，1-2 行，一行 8-12 字；超长句在脚本阶段拆短，不靠缩小字号硬塞。
- **高亮**：只高亮当前词；未读词主色、已读词降灰、当前词用品牌强调色或反色底；标点不参与高亮；不要整句变色或每个词都加底色。
- **标点**：字幕句末不加句号（问号、感叹号、省略号保留）；`script.txt` 保留标点供 TTS 停顿，`voiceover.mjs` 生成 `cues.*` 时自动去掉句末句号；`--check` 会把句末句号报 FAIL。
- **样式与配色跟随画面**：按画面明暗选字幕样式——`bar`（紧凑条，深色/彩色画面）、`clean`（无底深色字，浅色画面）、`big`（短金句，无底）；配色取画面色板，在 `[data-video]` 上覆写 `--cap-bg / --cap-fg / --cap-past / --cap-hi / --cap-hi-fg / --cap-ink / --cap-ink-past / --cap-hi-ink / --cap-hi-soft`，高亮用画面强调色，不固定蓝/黄
- **收尾淡出**：最后一句字幕在语音结束（`cue.end`）后保留 0.35s，再用 0.25s 淡出；不挂到片尾。片尾停留的 1s 是画面收束，`display_end` 只用于句间衔接
- 每句口播对应一个画面场景，场景内至少一次视觉变化（卡片弹入、进度条、按钮脉冲）；不要整条只放字幕。
- 安全区与字号遵守 `references/delivery-specs.md`；竖版字幕放在 y 1150–1500，避开底部 18%（y > 1574）；舞台内容在可用区内垂直居中，背景和装饰可延伸到画幅底部，不留大面积空白底。
- 画面不设常驻顶栏或页脚；字幕只放口播内容，来源、品牌或单位需要时在结尾画面出现一次。不出现节拍进度（如 `01 / 03`）、格式名、模板名、空占位或制作过程说明。
- 句间停顿 0.2s、结尾留 1s（脚本默认值，可用 `--gap` / `--tail` 调整）。

## 响度与混音

| 轨道 | 目标 | 说明 |
| --- | --- | --- |
| 人声 | 约 -16 LUFS，真峰值 ≤ -1.5 dBTP | `render.mjs` 自动 `loudnorm` |
| BGM | 比人声低 15–20dB，约 -26 到 -24 LUFS | 自动循环/裁切/淡出 + ducking |
| 成片 | 约 -14 LUFS，真峰值 ≤ -1.5 dBTP | AAC 192k / 48kHz / 立体声 |

- `--bgm-volume 0.28` 可调 BGM 相对音量（默认 0.28）。
- 音轨时长应与 `data-duration` 一致；`voiceover.mjs` 会把 `VOICE_DURATION` 写进 `cues.js`，模板自动设置 `data-duration`。
- 品牌词/数字发音：优先选自然读法，必要时用云 TTS 的 SSML 或 `--rewrite`；生成后务必试听确认。

## 检查清单

- [ ] `script.txt` 一行一句，首句是钩子，单句 ≤12 字
- [ ] 音色与内容匹配，品牌词/数字发音试听确认
- [ ] `voiceover.mjs` 生成的 `cues.js` 与 HTML 同目录，`--check` 通过
- [ ] 字幕烧录且逐词高亮正常，标点和换行没有溢出
- [ ] 字幕与画面文案句末没有句号（问号、感叹号保留），`--check` 无 punct FAIL
- [ ] 字幕是紧凑辅助层：非全宽大卡片，1-2 行，字号 64-72px，左右各留 120px，避开右侧互动区和底部叠加区
- [ ] BGM 在人声下明显压低，无削波，成片约 -14 LUFS
- [ ] 结尾停留 ≥1s，最后一句字幕在语音结束后淡出，片尾无字幕残留
- [ ] 字幕配色取自画面色板（高亮用画面强调色），不是固定蓝/黄
- [ ] 封面独立设计（`references/cover.md`），不是视频抽帧

## 边界

- 不做语音克隆；AI 配音注意平台标识要求与音色授权。
- 自定义逐句 TTS 只有句级时间；需要词级高亮时用 edge-tts 整段模式或支持词级时间戳的 TTS/强制对齐方案。
- 长文本（>60s）建议拆成多段或先确认 TTS 的时长限制；不要把 API Key 写进脚本或提交到仓库。
