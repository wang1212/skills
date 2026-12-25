---
name: wechat-article-formatting
description: >-
  为个人微信公众号生成可直接粘贴到微信编辑器的文章 HTML：固定品牌报头与 TL;DR 导语框、
  固定底部互动引导与作者签名，正文含章节标题、提示卡、代码块等组件，全内联样式、夜间模式安全。
  触发词：公众号排版、公众号文章、微信 HTML、发公众号、公众号草稿。
  EN: Generate ready-to-paste WeChat Official Account article HTML with fixed brand header,
  TL;DR intro, inlined styles and dark-mode safety.
  Triggers: wechat article formatting, WeChat MP HTML.
  不适用于：无排版需求的纯文字草稿、非微信平台文章。
metadata:
  version: 0.1.0
---

# 微信公众号文章排版

生成可直接粘贴到微信公众号后台编辑器的文章 HTML。视觉风格：极客终端绿——mono 等宽字体做元信息与编号，亮绿做小面积点缀，代码块用 GitHub Dark，不用大面积色块与渐变。动手前通读本文件；需要完整骨架、组件 HTML 片段与色板时读 [references/template-personal.md](references/template-personal.md)；结构与样式拿不准时，以 [examples/example-article.html](examples/example-article.html) 为对照基准，预览图见 [examples/preview.png](examples/preview.png)。

## 工作流

1. 确认输入：文章正文与导语（Markdown 或大纲均可）；去 AI 味、口吻改写由用户另行处理，纯排版可跳过
2. 按下文骨架与规则生成完整 HTML，写入工作目录 `.tmp/wechat-article.html`（须含 `<!doctype html>` 与 `<meta charset="utf-8">`，缺 charset 时浏览器按 Latin-1 解码，预览与截图的中文全是乱码）
3. 浏览器打开该文件，全选复制页面渲染内容，粘贴到公众号后台编辑器（直接粘贴 HTML 源码不会生效；外层包裹不会被带入编辑器）
4. 图片在编辑器内手动上传替换；标题、摘要、封面在后台单独填写
5. 粘贴后按「发布前自查」核对

## 模块

### 顶部（报头 + 导语框）

品牌口号（逐字固定）→ 虚线导语框（每篇唯一在顶部的可变内容，带固定 `TL;DR` mono 标签）。分工：**报头承担品牌 IP 认知，导语框承担当篇摘要**——文章标题仍在后台编辑器单独填写，顶部不放期数、不放标题、不做胶囊、不做渐变、不放 mono 装饰行。导语框自带闭合边界，**框下不加 hr**。

```html
<!-- 品牌口号（固定，一句话，报头样式） -->
<p style="margin:8px 0 16px;font-size:16px;font-weight:bold;color:#047857;text-align:center;letter-spacing:1px;">全栈 Builder，写代码，也沉淀思考</p>
<!-- 虚线导语框（每篇）：固定 TL;DR 标签 + 2-3 句，痛点/背景 → 这篇讲什么 → 阅读收益 -->
<section style="border:1px dashed #10B981;padding:12px 16px;border-radius:8px;margin:0 0 24px;">
  <p style="margin:0;font-family:Menlo,Consolas,monospace;font-size:12px;color:#047857;">TL;DR</p>
  <p style="margin:4px 0 0;font-size:14px;line-height:1.75;color:#374151;">导语第一句。</p>
  <p style="margin:6px 0 0;font-size:14px;line-height:1.75;color:#374151;">导语第二句。</p>
</section>
```

### 话题标签（每篇，当篇内容）

正文末尾、Builder Radar 之前放一行话题标签：2-4 个，**单井号格式** `#话题名`、空格分隔（微信话题是单井号，不是微博的双井号包裹），按文章主题生成（如 `#AI #OpenRouter #超级个体`），发布后由微信自动识别为可点击的话题组件。**模板不给它排任何品牌样式**（话题组件样式由微信原生接管）。粘贴后在编辑器内确认话题已被识别为组件，未识别则手动重新插入。

```html
<!-- 话题标签（每篇，2-4 个，发布后由微信识别为话题组件） -->
<p style="margin:0 0 20px;font-size:14px;color:#6B7280;">#AI #OpenRouter #超级个体</p>
```

### 推荐模块（可选，默认不加）

**默认不输出**：用户没有明确要求时不加本模块，不自行编造推荐。用户主动要求加「Builder Radar · 资源雷达」且未指定条目时，使用下面两条默认推荐（逐字保留，不改写描述与 URL）；用户提供了其他推荐内容时按用户原文替换或追加。模块标签「Builder Radar · 资源雷达」用 16px 加粗深绿纯文字（高于推荐条目的 14px）；不用 mono、色条或章节标题样式。位置固定在底部发丝线之前。每条固定为三行：标题（14px 加粗近黑，与描述同字号，仅靠加粗与颜色区分）→ 一句话描述（14px 灰，不加粗）→ 明文 URL（12px mono 绿，微信会剥除 `<a>`）。多条推荐时重复三行结构，条间 12px。描述必须是用户提供的原文；用户没给描述就不写描述行。

```html
<!-- 推荐模块（默认不加；仅用户主动要求时输出） -->
<section style="margin:24px 0;">
  <p style="margin:0;font-size:16px;font-weight:bold;color:#047857;">Builder Radar · 资源雷达</p>
  <p style="margin:10px 0 0;font-size:14px;font-weight:bold;color:#111827;">WeaveFox</p>
  <p style="margin:4px 0 0;font-size:14px;line-height:1.75;color:#6B7280;">蚂蚁推出的免费全栈应用创作平台，集成了支付宝 AI 付，可以快速把想法做成小工具应用并变现。</p>
  <p style="margin:6px 0 0;font-size:12px;font-family:Menlo,Consolas,monospace;color:#047857;">https://www.weavefox.cn/</p>
  <p style="margin:12px 0 0;font-size:14px;font-weight:bold;color:#111827;">OPC 创业小工具</p>
  <p style="margin:4px 0 0;font-size:14px;line-height:1.75;color:#6B7280;">给独立创业者的工具箱，覆盖找方向、做出 MVP、上线准备、开始收费、首客验证、常态经营多个环节的小工具应用。</p>
  <p style="margin:6px 0 0;font-size:12px;font-family:Menlo,Consolas,monospace;color:#047857;">https://aipay.alipay.com/tool/list?chinfo=weavefox</p>
</section>
```

### 底部（每篇必有，固定文案不改写）

推荐模块（可选，见上）之后是底部三件套：hr 发丝线（横贯全文，标记正文结束）→ 互动引导 → 关于作者签名。个人博客只在签名里出现一次（博客内已有 GitHub 等链接，不重复列）；正文结尾不放链接行。签名采用平实口吻：身份一行 + 「在这里记录……的真实过程」一行；容器用**无底色主题绿实线框**；不喊关注口号，不逐字复述账号简介，**不新增事实断言**（仓库开源范围、更新频率等事实必须由用户逐字提供，生成时不得自行编写或扩写）。

```html
<!-- hr 发丝线 -->
<hr style="border-style:solid;border-width:1px 0 0;border-color:rgba(0,0,0,0.1);-webkit-transform-origin:0 0;-webkit-transform:scale(1,0.5);transform-origin:0 0;transform:scale(1,0.5);">
<!-- 互动引导 -->
<section style="text-align:center;margin:20px 0 24px;">
  <p style="margin:0;font-size:14px;font-weight:bold;color:#047857;">觉得有用 | 点赞 · 在看 · 转发三连</p>
</section>
<!-- 关于作者（签名式，无底色主题绿实线框；不逐字复述账号简介、不新增事实断言） -->
<section style="border:1px solid #10B981;padding:14px 16px;border-radius:8px;">
  <p style="margin:0;font-size:14px;font-weight:bold;color:#111827;">我是不如怀念</p>
  <p style="margin:4px 0 0;font-size:14px;line-height:1.75;color:#374151;">一名全栈 Builder，探索 AI 时代的超级个体实践。</p>
  <p style="margin:4px 0 0;font-size:14px;line-height:1.75;color:#374151;">在这里记录新的开发方式、独立构建与个人知识工作流。</p>
  <p style="margin:6px 0 0;font-size:14px;color:#047857;">更多内容见 wang1212.dev</p>
</section>
```

## 公共生成规则（微信兼容性，逐条强制）

1. **所有样式内联**：不使用 class、`<style>`、CSS 变量或外部 CSS
2. **不输出 `js_darkmode__*` 类**：那是微信运行时自动生成的，手工输出无效
3. **纯色装饰 section**（如章节标题下的短色条）内部必须放 `<br>` 或 `&nbsp;`，否则可能被编辑器清除
4. **图片**：`display:block;max-width:100%;` 必须带 `alt`；圆角 8px
5. **容器底色一律 rgba 叠加**（如 `rgba(16,185,129,0.07)`），不用纯浅色实底、不用 box-shadow；唯一例外是深底代码块（`#0D1117`，深底不受夜间反色影响）
6. **夜间模式安全**：微信跟随系统切深色；层级靠描边、左竖线、留白区分，不靠填充色；品牌色只做小面积点缀（边框、编号、竖线、强调字），不做大面积填充
7. **禁用 `h1`-`h6`**：编辑器会重置标题标签的边距与字号，标题一律 `p`/`section` + 内联 `font-size`/`font-weight`，视觉层级靠样式表达
8. **外链会被剥除**：正文 `<a>` 粘贴后只保留文字，外部链接一律写明文 URL（GitHub、演示地址等），引导跳转靠「阅读原文」
9. **mono 只用于西文与数字**：等宽字体栈 `Menlo,Consolas,monospace` 只用在编号、注释前缀、`TL;DR` 标签、代码与明文链接等元信息上；中文走系统字体，不要整段套 mono
10. 文案语气：陈述句、短段落（1-2 句一段）、少感叹号；章节标题用「动词短语 + 结果」或名词短语；中文引号一律用弯引号（“ ”），不用直引号
11. **字号阶梯**：章节标题 18px bold > 报头、小节标题、Builder Radar 标签 16px > 正文、要点列表 **15px**（全模板唯一奇数例外，行高 1.9 + letter-spacing 0.3px）> 导语、话题标签、提示卡正文、签名、互动引导、推荐条目、图注 14px > TL;DR、提示卡标签、明文链接 12px mono；代码块 14px mono（深底，例外见规则 5）；其余行高 1.75（代码块 1.6）。完整色板与间距令牌见 references

## 正文组件

| 组件 | 用途 |
| --- | --- |
| 章节标题 | mono 注释式编号 `// 01` + 标题 + 亮绿短色条 |
| 小节标题 | 加粗 16px，无编号 |
| 提示卡 | 左竖线 + 浅绿底 + mono 标签独立成行（如 `// 坑 3`） |
| 代码块 | GitHub Dark 深底圆角 monospace |
| 行内代码 | 中性浅灰底 + mono |
| 强调 | 三档：词级深绿加粗（每节 ≤2）→ 句级深绿加粗（每节 ≤1）→ 句级亮绿荧光底（每 1000 字 1 处，整篇 2-5 处） |
| 要点列表 | 绿色 `·` 标记 + 悬挂缩进（折行对齐文字） |
| 图片位 | 居中 8px 圆角 + 14px 灰图注 |

各组件完整 HTML 片段与色板见 [references/template-personal.md](references/template-personal.md)。

## 发布前自查

- [ ] 全文无 `<h1>`-`<h6>`、无 class、无 `<style>`、无 CSS 变量
- [ ] 所有装饰性纯色 section 内部有 `<br>` 或 `&nbsp;`
- [ ] 顶部品牌口号逐字固定、导语框为当篇摘要；底部互动引导、签名齐全且逐字固定，未按文章内容改动；签名不逐字复述账号简介、无新增事实断言；博客全文只在签名出现一次
- [ ] 推荐模块默认不出现；仅用户主动要求时出现（未指定条目时用默认两条 WeaveFox + OPC 创业小工具，或用户提供原文），描述与链接逐字保留
- [ ] 话题标签 2-4 个位于正文末尾、Builder Radar 之前，未侵入发丝线之后的固定区
- [ ] 无胶囊、无渐变、无大面积色块
- [ ] 外部链接均为明文 URL，无依赖 `<a>` 的跳转
- [ ] 浏览器预览中文正常（无乱码）；把系统切深色后预览，无刺眼白块与失效对比
