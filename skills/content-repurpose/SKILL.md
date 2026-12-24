---
name: content-repurpose
description: >-
  将一篇成稿（公众号文章、博客、长文草稿、口播稿或脚本）按平台语感改写为多平台文案：
  X 推文线程、小红书笔记（含评论区自答策略）、公众号贴图文案、即刻动态。
  触发词：拆推文、发小红书、发贴图、发即刻、一鱼多吃、内容分发、多平台改写、笔记改写。
  EN: Repurpose a finished article into platform-native X thread, Xiaohongshu note,
  WeChat 贴图 copy and Jike post drafts, with a pre-publish checklist.
  Triggers: repurpose, content distribution, thread, cross-post, multi-platform rewrite,
  WeChat image post, Jike post.
  不适用于：从零创作新文章。
metadata:
  version: 0.1.0
---

# content-repurpose 一鱼多吃

把一篇成稿拆成多平台内容。核心原则：**每个平台都是重写，不是搬运**——同一观点，X 单条独立成论，小红书写成经验帖，贴图一卡一点，即刻一段连贯的判断。

## 工作流

1. **确认输入**：成稿原文（Markdown / 链接 / 粘贴均可），可选创意 brief（核心信息、标题候选）；确认目标平台（默认 X + 小红书 + 贴图，用户可增减即刻等）
2. **定主线与母题**：按 [references/methods.md](references/methods.md) 的论点抽取法，提取 1 个核心观点 + 3-5 个可独立成立的论点/素材点，列出来给用户确认，避免拆偏；用户已提供创意 brief 时按其核心信息与标题候选提取，不另选主线。用户未明确回复或任务禁止交互时，按当前结论继续，把待确认项记入 `plan.md`
3. **选首屏钩子**：按钩子五维评分（具体 / 反差 / 利益好奇 / 简洁 / 一致）写 3 个候选，选总分最高者；候选都是核心观点的表达，可用原文最强证据或反差强化；选出的全局钩子用于所有平台首屏，超过某平台字数上限时压缩或改写为同核心观点的短标题，不换主线；无法向用户确认时按评分结果直接采用，记入 `plan.md`
4. **按平台改写**：逐个读取对应平台适配器，按「平台机制 → 规则」产出成品
   - X 线程 → [references/platform-x.md](references/platform-x.md)
   - 小红书笔记（含评论区策略）→ [references/platform-xiaohongshu.md](references/platform-xiaohongshu.md)
   - 公众号贴图文案（含图卡内容清单）→ [references/platform-tietu.md](references/platform-tietu.md)
   - 即刻动态（单条，无串文）→ [references/platform-jike.md](references/platform-jike.md)
5. **交付与校验**：每个平台一个独立文件，默认写入 `output/<slug>/`（用户指定路径时按用户指定）；步骤 2-3 的母题、论点、钩子候选评分与待确认项写入 `plan.md`；按 [references/methods.md](references/methods.md) 的事实核对与判定清单逐项检查，任一项失败回改

本技能只产出文案与图卡内容清单，不生成图片和视频；需要时由用户另行指定下游处理。

## 输出结构

```
output/<slug>/
├── plan.md              # 核心观点、论点、钩子候选评分、待确认项
├── x-thread.md          # 推文线程，每条推文独立编号
├── xiaohongshu.md       # 笔记正文 + 首图内容 + 评论区自答稿
├── tietu.md             # 贴图文案（标题 + 描述 + 话题）+ 图卡内容清单
├── jike.md              # 即刻动态（单条成稿 + 圈子/话题建议）
└── checklist.md         # 各平台发布前检查清单
```

按所选平台生成对应文件，未选的平台不生成。

## 硬性规则

- **不编造**：原文没有的数字、案例、引用一律不添加；改写只改变表达，不改变事实与结论强度
- **保留钩子**：核心观点必须出现在每个平台的首屏（首条推文 / 小红书标题与首图 / 贴图 Hook 卡 / 即刻首句），可用「核心观点 + 原文最强证据或反差」组合
- **来源不补写**：来源、机构名、作者只写原文已有的；原文没写就不补、不猜测，记入 `plan.md` 待确认项
- **平台隔离**：各平台文件互不引用，单独可发；不出现「见我公众号」这类跨平台硬广；引流信息只放平台个人简介，不写进正文
- **不写 AI 腔**：不用排比堆砌、总结套话和空泛形容词；按各适配器语感写
- **只做文案**：不生成图片和视频，图卡只给内容清单（每张卡的文字与作用）
- **平台规则时效**：字数、图片数、标签数等为 2026-12 核实值，发布前以平台当前提示为准；无公开数据支撑的运营断言不写

## 扩展新平台

新增平台时在 `references/` 下建 `platform-<name>.md`，至少包含：平台机制 → 规则表、语感正反例、结构模板、形态规格与核实日期、发布检查清单（判定条件）。先小范围试写两篇验证再入库。

## 参考

- [references/methods.md](references/methods.md)：理论依据、论点抽取、钩子评分、平台映射、事实核对与判定清单
- [references/worked-example.md](references/worked-example.md)：完整示例（成稿 → 四平台成品 → 事实核对）
