---
name: content-repurpose
description: >-
  将一篇成稿（公众号文章、博客、长文草稿）按平台语感改写为多平台分发内容：
  X 推文线程、小红书笔记（含评论区自答策略）、公众号贴图（图卡 + 短文案），
  后续可扩展知乎、即刻等。配图风格按内容气质选型（不写死、不默认 mono-geek），同一篇内容风格统一，
  图卡生产调用 social-card（依赖技能：需与 social-card 一并安装，未安装时
  提示用户补装，不在本技能内造样式）。文字改写遵循 humanizer-voice 的去 AI 味
  与个人声线规则（依赖技能：需与 humanizer-voice 一并安装）。不是复制粘贴，
  而是按每个平台的阅读习惯重写，并输出可直接粘贴的成品与发布前检查清单。当用户提到拆推文、发小红书、发贴图、
  一鱼多吃、内容分发、多平台改写、笔记改写时使用。
  EN: Repurpose a finished article into platform-native content — an X/Twitter
  thread, a Xiaohongshu (RED) note with comment-section strategy, and WeChat
  贴图 (image-card posts). Style is chosen per content type, never hardcoded;
  card production delegates to social-card; rewriting follows humanizer-voice
  de-AI and personal voice rules. Rewrites per-platform instead of
  copy-paste, outputs ready-to-post drafts with a pre-publish checklist.
  Triggers: repurpose, content distribution, thread, cross-post, multi-platform
  rewrite, WeChat image post.
  不适用于：从零创作新文章、公众号排版（用 wechat-article-formatting）、
  图卡样式定义（用 social-card，本技能只做风格选型并调用其产出）。
metadata:
  version: 0.1.0
---

# content-repurpose 一鱼多吃

把一篇成稿拆成多平台内容。核心原则：**每个平台都是重写，不是搬运**——同一观点，X 要锋利，小红书要像朋友聊天，贴图要一眼看懂。

## 工作流

1. **确认输入**：成稿原文（Markdown / 链接 / 粘贴均可），确认目标平台（默认 X + 小红书 + 贴图，用户可增减）
2. **提炼母题**：从原文提取 1 个核心观点 + 3-5 个可独立成立的论点/素材点，先列出来给用户确认，避免拆偏
3. **风格选型**：按内容气质（观点/数据/方法论/叙事/情绪）为本次全部配图选一套风格，用户点名则优先；记录选型理由 → [references/style-selection.md](references/style-selection.md)。
   **前置检查**：social-card 未安装时，先提示用户补装（`npx skills add wang1212/skills --skill social-card`），装完再继续，不内联样式
4. **按平台改写**：先读 humanizer-voice 的去 AI 味与个人声线规则（未安装时提示 `npx skills add wang1212/skills --skill humanizer-voice`），再逐个读取对应平台适配器，按其规则产出成品
   - X 线程 → [references/platform-x.md](references/platform-x.md)
   - 小红书笔记（含评论区策略）→ [references/platform-xiaohongshu.md](references/platform-xiaohongshu.md)
   - 公众号贴图（图卡 + 短文案）→ [references/platform-tietu.md](references/platform-tietu.md)
5. **交付**：每个平台一个独立文件，写入工作目录 `output/<slug>/`，附发布检查清单
6. **配图衔接**：图卡按第 3 步选定的风格，调用 social-card 生成（HTML 卡片 + 浏览器导出 PNG），不在本技能内重复造图

## 输出结构

```
output/<slug>/
├── x-thread.md          # 推文线程，每条推文独立编号
├── xiaohongshu.md       # 笔记正文 + 评论区自答稿
├── tietu.md             # 贴图文案（标题 + 描述 + 话题）+ 图卡内容清单
└── checklist.md         # 各平台发布前检查清单
```

## 硬性规则

- **不编造**：原文没有的数字、案例、引用一律不添加；改写只改变表达，不改变事实
- **保留钩子**：原文最抓人的那个点，必须出现在每个平台的首屏（首条推文 / 小红书首图 / 贴图 Hook 卡）
- **平台隔离**：各平台文件互不引用，单独可发；不出现「见我公众号」这类跨平台硬广，引流用统一的简介位
- **风格统一**：同一篇内容的全部配图一套风格，按内容气质选型（观点/数据/方法论/叙事/情绪），不写死默认风格，不因技术选题自动选 mono-geek
- **人味优先**：口吻与去 AI 味按 humanizer-voice 执行；平台适配器只管结构、字数、标签与发布规格

## 扩展新平台

新增平台时在 `references/` 下建 `platform-<name>.md`，至少包含：语感要求、结构模板、字数/尺寸限制、发布检查清单、禁止事项。先小范围试写两篇验证再入库。
