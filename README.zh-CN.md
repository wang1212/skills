# skills

[![Skills.sh](https://img.shields.io/badge/skills.sh-compatible-blue)](https://www.skills.sh)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

[English](./README.md)

面向全栈 Builder 与 AI 原生知识工作者的 Agent Skills。

Agent skills for full-stack builders & AI-native knowledge work.

这是我的个人 AI Agent 技能库，用来沉淀日常写代码和做内容运营时真正高频使用的工作流。比起每次重新写提示词，我更习惯把验证过的思路封装成独立的 `SKILL.md` 模块，在多个设备与 Agent 工具间直接复用。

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

## 技能列表

| 技能 | 说明 |
| --- | --- |
| [wechat-article-formatting](skills/wechat-article-formatting/) | 生成可直接粘贴到微信编辑器的公众号文章 HTML：固定顶部品牌模块 + 底部「互动引导 + 关于作者签名」，全内联样式、夜间模式安全 |
| [social-card](skills/social-card/) | 用 HTML 生成社交传播图卡（封面、海报、信息卡）：文字精确、数字准确、风格统一，浏览器打开预览，内嵌 SnapDOM 一键导出 PNG |
| [public-data](skills/public-data/) | 从免费无鉴权的公开 API 抓取实时数据（HN、GitHub、npm/PyPI、arXiv、汇率、天气…）：带实测验证的端点缓存与出处契约，每个数字都带来源 URL 和抓取时间戳 |
| [content-repurpose](skills/content-repurpose/) | 把一篇成稿按平台语感改写为多平台内容：X 推文线程 + 小红书笔记（含评论区自答策略）+ 公众号贴图（图卡 + 短文案），配图风格按内容类型选型而非写死，逐平台重写而非复制粘贴，输出可直接发布的成品与发布前检查清单 |
| [humanizer-voice](skills/humanizer-voice/) | 中文写作「去 AI 味 + 个人声线」层：清除套话、机械句式、过度升华与聊天残留，保护事实、引用与作者结论；作为 content-repurpose、wechat-article-formatting 的声线依赖 |

## 本地更新已安装的技能

之前安装过本仓库技能的话，仓库内容变更后可刷新：

```bash
npx skills update
```

## License

[MIT](./LICENSE)
