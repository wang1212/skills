# Agents

## Overview

`mime-skills` 是个人 AI Agent 技能库，兼容 [skills.sh](https://www.skills.sh) 生态（[Agent Skills 标准](https://agentskills.io/specification)）。所有技能通过 `npx skills add wang1212/skills` 分发，无需注册流程。

## Directory Structure

```plain
mime-skills/
├── skills/              # 技能目录（一个技能一个子目录，唯一发布产物）
│   └── <skill-name>/
│       ├── SKILL.md     # 必需：YAML frontmatter + 指令正文
│       ├── scripts/     # 可选：可执行脚本
│       ├── references/  # 可选：长文档、清单、模板
│       └── assets/      # 可选：静态资源
├── README.md            # 英文说明（使用者视角）
├── README.zh-CN.md      # 中文说明（使用者视角）
├── AGENTS.md            # 本文件（维护者/Agent 视角）
└── LICENSE
```

注意：`skills/<name>/` 之外不要出现任何名为 `SKILL.md` 的文件，否则会被 skills CLI 误发现为可安装技能。

## Adding a New Skill

新增技能时严格遵守以下约定。SKILL.md 的通用格式（frontmatter、渐进披露）是 Agent Skills 标准的既有知识，Agent 无需额外模板；脚手架可用官方命令生成：`npx skills init <skill-name>`，再按下述约定调整。

1. **目录与命名**：技能放在 `skills/<skill-name>/`，入口文件必须是 `SKILL.md`。frontmatter 的 `name` 必须与父目录名完全一致，仅允许小写字母、数字和连字符（`[a-z0-9-]`）。
2. **description 是路由依据**：Agent 主要根据 `description` 决定是否激活技能。必须写成触发规则（做什么 + 何时用 + 触发词），不要写成标题式描述；主体语言写一段完整说明，另一语言只补触发关键词，不整段翻译；`不适用于` / `Not for` 放在主体语言段末尾。
3. **渐进式披露**：`SKILL.md` 只保留工作流主干（何时使用、输入、步骤、验证、常见故障）；长材料移入 `references/`，静态文件放 `assets/`，脚本放 `scripts/`，由正文按需引用。
4. **脚本路径**：脚本引用一律使用相对技能自身目录的路径（如 `bash scripts/foo.sh`）。Agent 从技能安装后的位置解析路径，不是本仓库布局。
5. **安全红线**：SKILL.md 与脚本中不得包含密钥、token、内网地址等敏感信息。
6. **frontmatter 可选字段**：`license`（缺省继承仓库 MIT，可不写）、`metadata`（适合放语义化版本）、`compatibility`（仅在存在环境要求时写）。`allowed-tools` 为实验性字段，谨慎使用。
7. **技能版本号**（`metadata.version`）：所有技能统一保持 `0.1.0`，不升版——技能仍在迭代、尚未稳定，变更历史由 git 记录；稳定后再按变更类型升版（改规则/组件/固定文案升 minor，错别字等微调升 patch）。

## Local Verification

提交前在仓库根目录用 skills CLI 验证：

```bash
npx skills add . --list                    # 列出可发现的技能（应为新增技能）
npx skills add . --skill <skill-name> -y   # 试装到当前目录的 Agent
```

skills CLI 要求 Node `>=22.20.0`。

## Conventions

- Commit message：一律英文，遵循 Conventional Commits——`feat:`、`fix:`、`docs:`、`chore:`、`refactor:`、`test:` 等类型前缀；祈使句（如 `add skill` 而非 `added skill`），结尾不加句号，subject 不超过 72 字符；正文与脚注（如有）同样用英文。
- 文档路由：影响使用者的变更（安装方式、技能列表、使用说明）→ 更新 `README.md` 与 `README.zh-CN.md`；影响维护的变更（结构、约定、验证流程）→ 更新本文件。
- 双语文档：`README.md`（英文主体）与 `README.zh-CN.md`（中文主体）内容对应、互相链接，两份同步更新。
- 语言互链位置统一放在徽章之后、tagline 之前。
- 正文引用技能资源时使用相对路径。
