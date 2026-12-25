# 个人模板完整规范

本文件收录全部组件的可复制 HTML 片段与色板，所有片段均满足微信编辑器兼容性规则（样式内联、无 class、夜间模式安全）。

## 视觉风格：极客终端绿

设计语言来自开发者个人博客与终端美学：mono 等宽字体承担元信息（编号、注释前缀），亮绿做小面积点缀，代码块用 GitHub Dark，正文用冷灰。无胶囊、无渐变、无大面积色块。

## 色板

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| 极客绿（文字强调） | `#047857` | 品牌口号（报头）、注释式编号、提示卡标签、互动引导、GitHub 链接 |
| 亮绿（装饰） | `#10B981` | 短色条、左竖线、导语框虚线边 |
| 亮绿弱化底 | `rgba(16,185,129,0.07)` | 提示卡底色（rgba 叠加，夜间模式安全） |
| 标题色 | `#111827` | 章节标题、签名标题（近黑，硬朗） |
| 主题绿边框 | `#10B981` | 关于作者签名框边框（无底色） |
| 正文色 | `#374151` | 正文（冷灰） |
| 次要色 | `#6B7280` | 说明文字 |
| 弱化色 | `#9CA3AF` | 图注 |
| 行内代码底 | `rgba(17,24,39,0.06)` | 行内代码背景（中性，不用品牌色） |
| 行内代码字 | `#111827` | 行内代码文字 |
| 代码块底 | `#0D1117` | 代码块背景（GitHub Dark，深底不受夜间反色影响） |
| 代码块字 | `#C9D1D9` | 代码文字 |
| 分隔线 | `rgba(0,0,0,0.1)` | hr 发丝线（scale(1,0.5)） |

mono 字体栈：`Menlo,Consolas,monospace`。只用于西文与数字组成的元信息（编号、注释前缀、代码）；中文走系统字体，整段中文不套 mono。

字号阶梯（正文 15px 为唯一奇数例外）：章节标题 18px bold > 报头、小节标题、Builder Radar 标签 16px > 正文、要点列表 15px > 导语、话题标签、提示卡、签名、互动引导、推荐条目、图注 14px > TL;DR、提示卡标签、明文链接 12px mono；代码块 14px mono（深底，rule 5 的例外）。行高：正文与要点 1.9 + letter-spacing 0.3px，其余 1.75（代码块 1.6）。

间距节奏：品牌口号上 8px 下 16px，导语框下 24px（报头与正文拉开）；章节标题上 28px 下 12px；段落间距 12px；模块间距 20-24px；发丝线前后留 20px。

## 正文组件（完整片段）

### 章节标题（mono 注释式编号 + 标题 + 短色条）

```html
<section style="margin:28px 0 12px;">
  <p style="margin:0;font-size:18px;font-weight:bold;color:#111827;"><span style="font-family:Menlo,Consolas,monospace;color:#047857;">// 01</span>&nbsp;标题文字</p>
  <section style="margin-top:8px;width:40px;height:2px;background:#10B981;"><br></section>
</section>
```

短色条是纯色装饰 section，内部 `<br>` 不可省。

### 小节标题

```html
<p style="margin:20px 0 10px;font-size:16px;font-weight:bold;color:#111827;">小节标题文字</p>
```

### 提示卡（经验 / 坑 / 注意点，mono 标签独立成行）

```html
<section style="border-left:3px solid #10B981;background:rgba(16,185,129,0.07);padding:12px 14px;border-radius:0 8px 8px 0;margin:16px 0;">
  <p style="margin:0;font-family:Menlo,Consolas,monospace;font-size:12px;color:#047857;">// 坑 3</p>
  <p style="margin:6px 0 0;font-size:14px;line-height:1.75;color:#374151;">提示内容，1-2 句。</p>
</section>
```

标签前缀按内容取：`// 坑 N`、`// 经验`、`// 注意`、`// 对超级个体`；无合适标签时整段省略前缀。标签独立成行（12px mono，与 TL;DR 同档），不与正文同行。

容器语义分工，不得混用：

- **左竖线 + 浅底**：只用于提示卡（正文内的补充说明、坑、经验）。
- **无底色主题绿实线框**：只用于关于作者签名。
- **顶部品牌口号不用容器**。

### 代码块（GitHub Dark）

```html
<section style="background:#0D1117;padding:14px 16px;border-radius:8px;margin:16px 0;">
  <p style="margin:0;font-family:Menlo,Consolas,monospace;font-size:14px;line-height:1.6;color:#C9D1D9;white-space:pre-wrap;">const app = createApp()</p>
</section>
```

- 长代码手动按逻辑行拆分为多个 `white-space:pre-wrap` 段落，避免横向溢出。
- 代码内不要出现微信编辑器敏感的未闭合尖括号片段，展示 HTML 代码时把 `<` 写成 `&lt;`。

### 行内代码（中性，不用品牌色）

```html
<span style="background:rgba(17,24,39,0.06);color:#111827;padding:1px 5px;border-radius:4px;font-family:Menlo,Consolas,monospace;font-size:14px;">code</span>
```

### 强调（关键词 / 关键句）

词级（关键词、关键数据）：深绿加粗——每节 1-2 处：

```html
<span style="font-weight:bold;color:#047857;">79%</span>
```

句级（判断句、转折句）：整句深绿加粗，不加底——每节 ≤1 处，是词级与荧光底之间的中间档：

```html
<span style="font-weight:bold;color:#047857;">一个能被自动判定的结果，才可能被自动生产。</span>
```

句级（关键结论句）：亮绿荧光底 + 近黑加粗，重量高于句级加粗：

```html
<span style="background:rgba(16,185,129,0.18);font-weight:bold;color:#111827;padding:0 3px;border-radius:3px;">关键结论句</span>
```

克制规则（按篇幅给额度，不是固定上限）：

- 词级深绿加粗：每节不超过 2 处；句级深绿加粗：每节不超过 1 处
- 句级荧光底：**每 1000 字 1 处，整篇 2-5 处**（2000 字以内的短文即 2 处上限）——长文按密度给额度，短文保持克制
- 荧光底不用于普通词句，**只给可迁移的洞察（定律、判断、转变）**，不给标题数字的复述——已进标题或词级的数字不再进荧光句
- 同一句不叠加两档强调；对比关系的数据成对高亮（如“73% 的 token”与“近四分之三的钱”）
- 绿色语义分层：正文中的绿色只有词级深绿加粗、句级深绿加粗、句级荧光底三种形态；结构性的固定元素绿（报头、标签、编号）不进正文句子
- 强调梯度：荧光底 > 句级深绿加粗 > 词级深绿加粗 > 正文

### 要点列表（绿色标记 + 悬挂缩进）

```html
<p style="margin:0 0 8px;padding-left:16px;text-indent:-16px;font-size:15px;line-height:1.9;letter-spacing:0.3px;color:#374151;"><span style="color:#10B981;font-weight:bold;">·&nbsp;</span>要点一，一句话说完</p>
<p style="margin:0 0 8px;padding-left:16px;text-indent:-16px;font-size:15px;line-height:1.9;letter-spacing:0.3px;color:#374151;"><span style="color:#10B981;font-weight:bold;">·&nbsp;</span>要点二，一句话说完</p>
```

不用 `<ul>/<li>`（编辑器会重置列表样式），用 `·` + `padding-left` 模拟。**悬挂缩进必须保留**（`text-indent:-16px`）：要点折行后第二行与文字对齐，而不是顶到标记下方；标记 `·` 染亮绿加粗，作为扫读锚点。

### 图片位

```html
<section style="margin:16px 0;text-align:center;">
  <img src="图片地址" alt="图片说明" style="display:block;max-width:100%;width:100%;border-radius:8px;">
  <p style="margin:6px 0 0;font-size:14px;color:#9CA3AF;">图注：这张图说明了什么</p>
</section>
```

`src` 传占位地址即可，粘贴后在编辑器内重新上传替换。

## 推荐模块（可选，默认不加）

默认不输出；仅用户主动要求时出现在文章里，用户未指定条目时使用 SKILL.md 中的默认两条（WeaveFox、OPC 创业小工具）。完整片段见 SKILL.md「推荐模块」章节。规则：

- 位置固定：发丝线之前。
- 模块标签「Builder Radar · 资源雷达」为 16px 加粗深绿纯文字（高于推荐条目的 14px）；不用 mono、色条或章节标题样式。
- 每条三行：标题与描述同为 14px，标题仅靠加粗（近黑）与描述（灰、不加粗）区分，不另设字号层级；明文 URL 为 12px mono 深绿。
- 描述必须是用户提供的原文，不得自行编写推荐理由；默认两条的文案与 URL 逐字保留；多条推荐重复三行结构，条间 12px。

## 底部固定模块

完整片段见 SKILL.md「底部（每篇必有，固定文案不改写）」章节。规则：

- 签名固定文案逐字保留，不做每篇改写；最后一行固定写「更多内容见 wang1212.dev」（明文域名不带 `https://`），且全文只在此处出现一次（博客内已有 GitHub 等链接，不重复列）——正文结尾不放链接行。
- 签名采用平实口吻：身份一行 + 「在这里记录……的真实过程」一行；不喊关注口号，不逐字复述账号简介。
- 签名与全文固定文案**不得包含未经用户确认的事实断言**（仓库开源范围、更新频率、数据承诺等）：生成时只使用用户逐字提供的表述，不得自行编写、扩写或"合理想象"。
- 互动引导是全文唯一的号召性语句放行位置（文案固定为「觉得有用 | 点赞 · 在看 · 转发三连」），其余正文保持陈述句。

## 产出与自查

- 产出文件：`.tmp/wechat-article.html`（每次覆盖）。
- 自查清单以 SKILL.md「发布前自查」为准。
- 粘贴后公众号编辑器内二次确认：图片是否全部替换、代码块是否完整、标题层级视觉是否符合预期。
