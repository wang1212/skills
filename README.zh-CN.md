# solo skills

[![Skills.sh](https://img.shields.io/badge/skills.sh-compatible-blue)](https://www.skills.sh)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

[English](./README.md)

面向全栈 Builder 与 AI 原生知识工作者的 Agent Skills。

这是我的个人 AI Agent 技能库，用来沉淀日常写代码和做内容运营时真正高频使用的工作流。比起每次重新写提示词，我更习惯把验证过的思路封装成独立的 `SKILL.md` 模块，在多个设备与 Agent 工具间直接复用。

<p align="center">
  <img src="assets/readme/social-card.png" width="340" alt="social-card 示例：neo-brutalism 风格信息卡" />
</p>

<p align="center"><code>social-card</code> 生成的信息卡。</p>

<p align="center">
  <img src="assets/readme/motion-video.gif" width="640" alt="motion-video 示例：OpenRouter State of AI 2026 横屏数据简报" />
</p>

<p align="center"><code>motion-video</code> 生成的横屏 OpenRouter「State of AI 2026」数据简报视频（预览 GIF）。</p>

## 安装

使用 [skills CLI](https://github.com/vercel-labs/skills) 安装本仓库中的任意技能：

```bash
# 交互式浏览本仓库可用的技能
npx skills add wang1212/skills

# 只安装某个具体技能
npx skills add wang1212/skills --skill <skill-name>

# 全局安装（所有项目可用）
npx skills add wang1212/skills --skill <skill-name> -g
```

CLI 会自动识别你本机安装的 Agent（Claude Code、Codex、Cursor、OpenCode 等），并可选择将技能链接到对应工具。

## 从这里开始

大多数任务只需要一个技能。任务要跨多个技能时——策略、文案、图卡、视频、分发——用 **[using-solo-skills](skills/using-solo-skills/)** 作为入口。它把一句“做一套完整内容”变成可执行的路径：先跑什么、文案怎么交给下一步、在哪确认一次、交付前怎么验收。确认方案后，它会自动安装缺少的技能并进入流程；每个技能自己的确认点仍然保留。单件任务不用它，直接用对应技能。

## 技能列表

- **[wechat-article-formatting](skills/wechat-article-formatting/)** — 生成可直接粘贴到微信编辑器的公众号文章 HTML
- **[social-card](skills/social-card/)** — 用 HTML 生成社交图卡（封面、海报、信息卡），支持公众号、小红书、X、Instagram 等平台比例；程序化颗粒/半调/双色调、参考图取色、品牌 token、批量导出 PNG/PDF/ZIP
- **[public-data](skills/public-data/)** — 从免费公开 API 抓实时数据，每个数字带出处
- **[content-repurpose](skills/content-repurpose/)** — 一篇成稿改写为 X、小红书、公众号贴图和即刻动态
- **[humanizer-voice](skills/humanizer-voice/)** — 中文去 AI 味与个人声线层
- **[creative-strategy](skills/creative-strategy/)** — 把原始素材变成传播方案与创意 brief（核心信息、受众、创意概念、叙事结构、传播形式建议、执行 brief）
- **[motion-video](skills/motion-video/)** — 用 HTML 做动态短视频（数据动画、终端演示、UI 操作演示、图片/视频素材、镜头语言、转场特效、形状变形、粒子/物理模拟、产品流程讲解、AI 配音口播、音频驱动字幕、弹簧/过冲动效、程序化音效、Motion 风格包），逐帧渲染成 MP4/WebM/GIF/APNG，支持透明通道

每个技能的完整流程、规则与示例见其 `SKILL.md`。

## 本地更新已安装的技能

之前安装过本仓库技能的话，仓库内容变更后可刷新：

```bash
npx skills update
```

## 许可证

[MIT](./LICENSE)
