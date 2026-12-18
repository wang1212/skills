# 风格选型

配图风格**不写死**：先判断内容，再从风格库选。本文件是决策步骤，不是风格定义——
风格包本体在 social-card 技能的 `references/styles/` 下，本技能只引用不复制。

## 依赖：social-card

本技能不定义任何样式，风格包全部来自 social-card。若当前环境检测不到
social-card 技能目录（单独安装了本技能时会发生），**不要内联造样式、
不要复制风格定义**——直接提示用户先安装 social-card：

```bash
npx skills add wang1212/skills --skill social-card
```

安装完成后重试本步骤。

## 决策顺序

1. **用户点名 > 一切**：用户指定了风格就直接用，跳过下面的判断
2. **内容类型判断**：读母题和论点，按映射表选主风格（见下）
3. **一致性约束**：同一篇内容的所有图（封面、贴图卡、各平台配图）必须同一套风格，
   不允许一张极客绿一张粉嫩风打架
4. **记录决定**：在交付说明里写一句「选了什么风格、为什么」，方便复用和纠偏

## 内容类型 → 风格映射

| 内容类型 | 特征 | 推荐风格（social-card 风格库） |
| --- | --- | --- |
| 技术 / 开发 / 终端 | 代码、命令行、工具对比 | mono-geek（终端拟物，技术内容最顺） |
| 数据对比 / 排行 | 多项数字比较、榜单 | bold-impact（大数字冲击）或 mono-geek 数据行 |
| 观点 / 评论 | 立场鲜明、一句话结论 | bold-impact、neo-brutalism（强态度） |
| 方法论 / 教程 | 步骤、清单、流程 | minimal-air（克制留白）、editorial-poster |
| 生活 / 体验 | 日常、旅行、感受 | hand-doodle（手绘感）、storybook（叙事） |
| 情绪 / 文案 | 金句、氛围 | editorial-poster、minimal-air |

映射表是起点不是牢笼：内容跨类型时取主要类型；两个候选犹豫时，选与
目标平台调性更近的那个（技术社区偏 mono-geek，大众平台偏 minimal-air）。

## 风格库

引用 social-card 现有风格包：`mono-geek` / `bold-impact` / `minimal-air` /
`neo-brutalism` / `editorial-poster` / `hand-doodle` / `storybook` / `dither`。
新内容类型没有合适风格时，提示用户在 social-card 里新增风格包，不在本技能内造样式。

## 硬约束

- 同一篇内容一套风格（用户点名换风格时，全部图一起换）
- 图内数字必须来自原文，零编造（与 social-card 规则一致）
- 卡片尺寸按平台：贴图 3:4 竖版、X 16:9、小红书 3:4，封面按 social-card 规格
