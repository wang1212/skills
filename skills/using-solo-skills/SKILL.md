---
name: using-solo-skills
description: >-
  solo skills 技能库的入口与工作流路由：多技能组合、全流程、或不确定该用哪个技能时使用，
  按任务领域读对应工作流，给出路径、输入交接、确认点与验收方式。
  触发词：全流程、工作流、流水线、做一套内容、多平台内容生产、怎么组合技能、workflow、pipeline、which skill。
  EN: Entry skill for the solo skills library — routes multi-skill tasks to a domain workflow
  with input handoffs, confirmation points and checks.
  Triggers: workflow, pipeline, end-to-end, multi-skill, which skill, content production.
  不适用于：单件任务（直接使用对应技能）。
metadata:
  version: 0.1.0
---

# using-solo-skills

多技能任务先在这里选领域；单件任务直接走对应技能，不要套全流程。

## 何时使用

- 一个任务要经过两个以上技能：策略 → 文案 → 图卡 / 视频 / 分发
- 用户说「全流程」「流水线」「做一套内容」「多平台内容生产」
- 不确定该用哪个技能

不适用：单张图卡、单条视频、单篇文章改写——直接用对应技能。

## 领域路由

| 领域 | 工作流 | 何时读 |
| --- | --- | --- |
| 内容生产（策略、文案、图卡、视频、分发） | [references/content.md](references/content.md) | 内容类多技能任务 |

## 安装与进入

用户确认方案后：

1. 按路径列出需要的技能，逐个检查是否可用。
2. 缺失的直接安装：`npx skills add wang1212/skills --skill <name> -y`；安装失败再提示用户手动执行。
3. 安装后读取其 `SKILL.md` 进入工作流；当前会话技能清单未刷新时，直接读安装目录里的文件。
4. 每个子技能自己的确认点照常执行：策略主线、图卡 plan、视频分镜；入口不重复确认。

只有入口负责按路径安装和进入。

## 通用约定

- 按用户要的产物裁剪路径，只走需要的段；可分阶段停，等用户下一步。
- 文案在步骤间显式传递。
- 只留一个确认点：策略主线、图卡 plan 或视频分镜；用户要求直接出稿时跳过。
- 先出草稿再做全量；改稿按阶段，一次只改一层。
- 不重新选题：已有 brief 时下游按 brief 执行；brief 有问题回到上游改。
- 脚本检查是底线，不是质量结论；画面和声音要人工看一遍。

## 参考

- [references/content.md](references/content.md)：内容生产工作流（日常场景、输入交接、验收）
