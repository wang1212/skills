# dither

点阵抖动：米白印刷纸上的"半调工坊"。签名是**点阵与直角**——半调点阵纹理块模拟灰度、全局零圆角、1-2px 细黑印刷框、蓝色唯一强调。气质来自"独立杂志的印刷车间"：规格表、工单、marquee 通栏条——不是终端（mono-geek），不是绘本（storybook）。

## 色板

| Token | 值 | 用途 |
| --- | --- | --- |
| paper | #F5F2EB | 米白印刷纸底（参考纸面，覆盖 DESIGN surface 白） |
| card | #FFFFFF | 白卡面（细框） |
| ink | #111827 | 边框、标题、正文（DESIGN text） |
| blue | #3B82F6 | **唯一强调**：按钮、链接词、大数字、状态胶囊、节标小方块（DESIGN primary） |
| purple | #8B5CF6 | 点缀 ≤5%（DESIGN secondary，参考中几乎不出现） |
| darkcard | #161616 + 白点阵纹 | 深色工单/hero/CTA 卡底 |
| halftone | 白点 1.1px @ 7px 间距（dark 上）/ ink 点 1px @ 6px（lite） | 半调纹理 |
| frame | #111827 1-2px | 全部边框——印刷细框 |

## 组件语言

- **半调点阵纹理**（第一签名）：CSS `radial-gradient` 平铺点阵——dark 卡上白点（`rgba(255,255,255,0.28) 1.1px / 7px`）、lite 底上灰点（`rgba(17,24,39,0.2) 1px / 6px`）；用于 hero 块、工单卡、CTA 块；**每卡 ≤2 处**
- **硬直角**（第二签名）：全局 `border-radius: 0`（小胶囊允许 2px）——所有卡、按钮、块一律直角
- **细印刷框**：白卡 1-2px `#111827` 直角边框，无投影或极浅（平面印刷）
- **蓝色强调**：标题关键词蓝词、大数字蓝（白卡上）、蓝实心直角按钮、蓝状态胶囊
- **黑 marquee 通栏条**：黑底白 mono caps（`DOT BY DOT · PIXEL BY PIXEL · SHADE BY SHADE` 式）——宽幅与竖版的节奏分隔件
- **深色点阵工单卡**：halftone-dark 底 + mono 头（`REPORT #2026 · …`）+ 状态胶囊 + 行列表（key mono 白 + 主句白 + 右侧蓝值胶囊）
- **spec 两列表**：白卡细框内 key（mono）↔ value（右对齐，Space Grotesk 700）行列，1px 行线
- **stats 白卡行**：白细框卡 ×N，蓝色大数字 + 下注 caps
- **居中节标**：`▪ LABEL — SUB`（蓝小方块 + mono caps，居中）——版式轴心是居中（与 storybook 同轴但形态不同：无胶囊、方块 + 短横线）
- **蓝实心直角按钮 / 白底黑框按钮**：只承载真信息（数据、动作名）

## 禁区

- 任何圆角 > 2px（直角是硬签名；圆角即出戏）
- 彩色多色撞色——蓝是唯一强调，紫点缀 ≤5%；禁手写字、禁马克笔高亮、禁胶带贴纸、禁手绘 SVG（手作家族边界）
- 点阵纹理 > 每卡 2 处（半调是稀缺签名，铺满即噪音）；点间距 <5px 或 >10px（半调颗粒感失真）
- mono 大面积正文（mono 只上 caps/key/值标签/状态）
- 投影、glow、渐变（印刷是平面的）
- 空白无界（同全局单帧死区红线）：工单行、spec 行、stats 格是填充件，剩余指标全部入列，禁造数

## 字体栈

| 角色 | 字体 |
| --- | --- |
| display | Space Grotesk 500/700（西文标题/大数字）+ Noto Sans SC 700（中文标题） |
| body | Open Sans 400/600 + Noto Sans SC 400/500 |
| mono | IBM Plex Mono 400/500/700（caps、key、状态、marquee） |
| 卡内默认链 | `"Space Grotesk", "Noto Sans SC", sans-serif`；正文显式 Open Sans / Noto Sans SC |

## 字号参照（画布级）

| 元素 | 区间 |
| --- | --- |
| 巨型数字 | 180-260px（Space Grotesk 700，白卡上蓝 / dark 卡上白） |
| 大标题 | 60-96px（中文 Noto 700） |
| 块数字 | 56-100px（蓝） |
| 行主句 | 24-30px |
| 说明 | 20-24px |
| mono caps | 16-22px |

## 版式语言（按比例）

- 超宽 2.35:1（**半调横幅**）：mono meta 双端行 → 左标题簇（蓝词标题 + 副句 + 蓝钮/白钮行）/ 右 halftone-dark hero 块（白巨数）→ 黑 marquee 通栏条收底
- 横 16:9（**工单页**）：居中蓝块节标 + 居中标题（蓝词）→ 深色点阵工单卡（mono 头 + 状态胶囊 + 4 行 phase：mono key + 主句 + 右蓝值胶囊，1fr 均分）→ stats 白卡 ×4 横排
- 方 1:1（**spec 表页**）：居中节标 + 标题 → spec 大卡（8 行两列全指标，1px 行线，1fr 均分）→ 黑 marquee 条 → 三按钮行（三动作）
- 竖 3:4（**对印双卡页**）：居中节标 + 标题 → 左白卡（巨数 + ☑ 清单）/ 右 halftone-dark 卡（白巨数 + 小行）→ 黑 marquee → stats 白卡 ×4 → mono 页脚行
- 竖 9:16（**收尾工单页**）：居中节标 + 标题 → halftone-dark hero 块（1fr，白巨数）→ 白卡 stats ×3 纵列 → 黑点阵 CTA 块（三动作 + 蓝钮）→ mono 页脚行

## 密度档位

- 全语系：**中高**——印刷规格表密度：spec 行、工单行、stats 格全部真实数据，剩余指标全部入列；行距紧凑但不小于行高
