# 内容生产工作流

## 日常场景

### 1. 运营主循环：素材 → 主稿 → 分发

触发：有素材、热点或选题，要发主阵地并拆到其他平台。

路径：`creative-strategy` 定主线/角度/收束句 → 写主稿 → `humanizer-voice` 定稿 → 主阵地（`wechat-article-formatting` 或直接发）→ `content-repurpose` 拆平台 → `social-card` 做封面/贴图卡 → 需要时 `motion-video` 做口播或数据视频 → 发布 → 看数据回改。

只做当天需要的：不拆平台就不跑 `content-repurpose`；不做视频就不跑 `motion-video`。

### 2. Build in public / 产品更新（独立开发者）

触发：功能上线、踩坑、阶段进展。

路径：写更新文案 → `humanizer-voice` → `social-card`（更新卡/对比卡）或 `motion-video`（演示/数据视频）→ 发 X / 即刻 / 小红书；重要节点再写公众号长文。

### 3. 已有成稿分发

触发：主稿已写好，只差多平台。

路径：`content-repurpose` 拆平台 → `social-card` 做贴图卡/封面；口吻不合适先 `humanizer-voice`。

### 4. 数据 / 报告内容

触发：有公开数据或报告要出内容。

路径：`public-data` 取数与来源 → `creative-strategy` 选题/角度 → 写稿 / `social-card` / `motion-video`。

### 5. 改稿 / 复盘

触发：数据不好、标题或封面不行。

路径：回到 `creative-strategy` 换角度/钩子 → 重做对应物料；不改事实。

## 输入与交接

| 步骤 | 输入 | 交接物 |
| --- | --- | --- |
| `creative-strategy` | 原始素材、受众、目标、平台 | brief：核心信息、叙事结构、收束句、标题候选、每段文案 |
| `humanizer-voice` | 定稿文案、渠道 | 改定后的文案；只清模式，不动结构 |
| `content-repurpose` | 成稿、可选 brief、目标平台 | `output/<slug>/` 各平台文案与 `plan.md` |
| `social-card` | 核心信息、材料（数字分层）、比例、风格 | `output/<slug>.html` 与导出 PNG |
| `motion-video` | 核心信息、收束句、脚本或分镜、画幅、时长、是否口播 | HTML、MP4、封面 PNG、`voice/cues.srt` |

文案在步骤间显式传递。

## 验收

- 图卡：`measure.mjs` 0 FAIL；首卡钩子、末卡结论；卡间不重复 hero。
- 视频：`render.mjs --check` 无 FAIL、最后 1s 静止；`contact-sheet.mjs` 看抽帧；`audio-check.mjs` 过响度与真峰值；人工看首尾帧和字幕。
- 文案：事实逐条对原文，无编造、无导流词。
- 脚本检查是底线，不是质量结论；画面和声音要人工看一遍。
