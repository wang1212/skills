# skills

[![Skills.sh](https://img.shields.io/badge/skills.sh-compatible-blue)](https://www.skills.sh)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

[中文文档](./README.zh-CN.md)

Agent skills for full-stack builders & AI-native knowledge work.

This is my personal AI agent skill library — a place to capture the workflows I genuinely use every day while coding and doing content operations. Rather than rewriting prompts from scratch each time, I prefer to package proven approaches into standalone `SKILL.md` modules that can be reused directly across multiple devices and agent tools.

## Install

Install any skill from this repo with the [skills CLI](https://github.com/vercel-labs/skills):

```bash
# Browse available skills in this repo (interactive)
npx skills add wang1212/skills

# Install one specific skill
npx skills add wang1212/skills --skill <skill-name>

# Install globally (available across all your projects)
npx skills add wang1212/skills --skill <skill-name> -g
```

The CLI detects your installed agents (Claude Code, Codex, Cursor, OpenCode, etc.) and offers to link the skill into each one.

## Skills

| Skill | Description |
| --- | --- |
| [wechat-article-formatting](skills/wechat-article-formatting/) | Generate WeChat Official Account article HTML with a fixed brand header and an "About the author" signature footer — all styles inlined, dark-mode safe, ready to paste into the MP editor |
| [social-card](skills/social-card/) | Generate social media graphics (covers, posters, info cards) as HTML — precise text, exact numbers, brand-consistent styles — preview in any browser and export PNG with one click via embedded SnapDOM |
| [public-data](skills/public-data/) | Fetch live data from free, no-auth public APIs (HN, GitHub, npm/PyPI, arXiv, fx, weather…) with a verified endpoint cache and a provenance contract — every number carries a source URL and fetch timestamp |
| [content-repurpose](skills/content-repurpose/) | Repurpose a finished article into platform-native content — an X/Twitter thread, a Xiaohongshu note (with comment-section strategy), and WeChat 贴图 image-card posts — with per-content-type style selection (never hardcoded), ready-to-post drafts and a pre-publish checklist |
| [humanizer-voice](skills/humanizer-voice/) | Chinese de-AI rewriting and personal voice layer — removes AI writing tells while protecting facts, quotes and the author's conclusions; shared voice dependency for content-repurpose and wechat-article-formatting |

## Updating Skills Locally

If you installed skills from this repo before, refresh them after changes:

```bash
npx skills update
```

## License

[MIT](./LICENSE)
