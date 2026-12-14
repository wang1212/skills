# 风格包：重磅冲击（bold-impact）

字重即图像的冲击型海报：Archivo Black 900 超粗大字当主角，词句换色三连（蓝 / 空心描边 / 黑）+ 大面积实色块（黑 / 蓝）+ 绿色大数字 + 绿 chip，米白纸底，mono meta 排版。发布会海报体——过目难忘。

## 定位

- 关键词：bold / heavyweight type / type-as-image / high-contrast /loud
- 与其他风格包的边界：
  - **vs editorial-poster（骨架最接近，边界是硬约束）**：两者同源"编辑部官网"，但 editorial-poster **独占**：黑块反白词、白/橙/黑三联同构卡、黑白引语带、定价三联、stat 细框条（白底细框琥珀值）、双橙系统。重磅冲击**独占**：空心描边字、词句换色三连、manifesto 编号网格、黑底工作行列表（行号 + 状态 chips）、大引号引语卡、黑底数字带、蓝绿分工。 editorial 的骨架组件重磅一律禁用，反之亦然。
  - **vs dither（同冷蓝）**：dither 独占半调点阵纹理 + radius 0 细印刷框 + 黑 marquee + 工单/spec 表语言。重磅禁点阵、禁"细框卡片"当主语言——线只做**分隔线**（全宽横线、网格线），块语言是大面积实色块（黑/蓝）。
  - **vs neo-brutalism（同为高对比块面）**：拼贴独占叠贴/非对称/旋转/变宽块阵；重磅全部**网格对齐**，一个斜块都不许有。

## 色板

- `--paper: #F2F0EA`（米白纸底，页面与白块；覆盖设计 surface #111——#111 只做块底）
- `--ink: #111111`（暖黑：文字、黑块、黑带、mega 黑行）
- `--blue: #0077BC`（蓝：大色块、按钮、标题换色词、次级大数；蓝**只做块与按钮**，不做小字强调）
- `--green: #009866`（绿：大数字、勾、chip.g、kicker chip、statband 主数色；绿**只做数字/勾/chip**，永不整块铺底）
- 语义色（success/warning/danger）不进语法。橙紫一律禁用（editorial-poster / 其他包签名）。

## 组件语言

1. **词句换色三连 mega**（第一签名）：大字标题按行换色循环 蓝 → 空心 → 黑；空心 = 透明填充 + `-webkit-text-stroke: 2.5px var(--ink)`；**空心行必须是纯拉丁/数字行（Archivo Black）**——空心每卡 ≤2 处。
2. **全宽分隔线**：2px 暖黑横线结构化页面（meta 行、区块之间）；线是分隔不是装框。
3. **mono metaline**：2-4 列 meta（mono 灰 label + 粗值），列间竖线，顶部横线。
4. **kblock 黑块**：黑底大块——绿色巨数（Archivo）+ 白粗题 + mono 正文 + 双按钮（绿钮 + 白描边钮? 不，绿钮 + mono 注）+ mono 数据行。
5. **bblock 蓝块**：蓝底大块——白粗题 + **绿色勾清单**（mono 行，✓ 绿）+ mono attribution。
6. **statband 黑底数字带**：黑底 4 格，绿巨数（至多 1 格换蓝点缀）+ mono 白 label，竖细线分隔。与 editorial 的白底细框 stat 条是两个物种。
7. **manifesto 编号网格**（第二签名）：N 格网格（2px 黑网格线），格底白/蓝/黑交替；每格 mono 编号 `01 // CAPS` + 粗题 + mono 正文（+ 可选数据行）；蓝/黑格反白。
8. **黑底工作行列表**：黑带多行——mono 行号 + 白粗题 + mono 灰 sub（+ mono 数据行）+ 右侧状态 chip（绿底/蓝底/白描边），行间 1px 白分隔线。
9. **大引号引语卡**：白卡细线框，Archivo 巨引号（蓝或绿）+ 粗体引语 + mono attribution；禁做成 editorial 的全宽黑底引语带。
10. **绿 chip kicker**：节标 = 绿底 chip（mono 黑字 `01 · CAPS`）+ 侧注 mono 灰。
11. **蓝 CTA 块**：全宽蓝底，白 Archivo 大字（可空心 + 实心混排）+ mono 白 sub + 黑底白字按钮 `↗`。
12. **页脚 mono**：`● XXX · EST. 2026` 左，`MAKE IT BIG OR GO HOME` 右。

## 禁区

- 绿永不整块铺底；蓝不做小字强调；statband 绿数为主、蓝数至多 1 格。
- 空心字每卡 ≤2 处，且**只上拉丁与数字**；中文空心禁用——900 黑体的字形由大量粗笔画轮廓构成，透明填充后内部轮廓全部暴露重叠（"线框鬼画符"，不可读）；mega 三连的空心行承载英文短语或核心数字，中文行只用实色（蓝/黑）。
- mega 三连必须三色循环（蓝 → 空心 → 黑），禁全同色。
- 点阵/半调纹理禁入（dither）；焦橙/琥珀禁入（editorial-poster）；3px+ 粗轮廓、圆角 >4px 禁入。
- 黑块反白词禁用（editorial-poster 独占）——重磅的标题强调只有换色与空心。
- 三联同构卡、黑白引语带、定价三联、白底细框 stat 条禁用（editorial-poster 独占）。
- 旋转/倾斜/叠贴禁用（neo-brutalism 独占）——重磅全部网格对齐。
- 空白无界禁区：大块（kblock/bblock/ctab）内容必须铺满块内（巨数 + 题文 + 清单 + 按钮分级铺排、space-evenly），剩余素材全部入列；网格格与列表行的行距是节奏不是死区。

## 字体栈

- display（mega/巨数/粗题）：`"Archivo Black", "Noto Sans SC", sans-serif`（Archivo Black 单字重 400 即 900 观感；中文回落 Noto 900）
- body（正文短行）：`"JetBrains Mono", "Noto Sans SC", monospace`（mono 为主，行短、密排）
- mono（meta/label/chip/按钮/页脚）：`"JetBrains Mono", "Noto Sans SC", monospace`

## 字号参照

- mega 大字：96–130（2.35/9:16）；CTA 大字：72–96
- 巨数（kblock/statband/mgrid）：64–170
- 粗题（块内/行内）：34–46；网格题：28–32
- mono 正文：17–19；label/chip：15–17

## 版式语言（五比例各一种冲击组织）

- **2.35 大字宣言横幅**：顶栏（● 刊名 + 蓝钮）→ mega 三连（蓝 / 空心 / 黑，1fr）→ mono metaline（3 列 meta）。
- **16:9 对置双块页**：kicker chip + 大标题 → 黑蓝对置双块（kblock：绿巨数 + 题 + 文 + 按钮；bblock：白题 + 绿勾清单 + attribution，1fr）→ statband。
- **1:1 manifesto 网格页**：kicker chip + 大标题 → manifesto 网格（2×4，格内：label + 巨数 + 题 + 文 + 数据行，1fr）→ 大引号引语卡 ×2。
- **3:4 工作行列表页**：kicker chip + 大标题 → 黑底工作行列表（1fr，剩余判断全部入列，行内：行号 + 题 + sub + 数据行 + chip）→ statband。
- **9:16 收尾 CTA 页**：kicker chip + mega 两连（空心 + 蓝）→ kblock（1fr：绿巨数 + 题 + 文 + 绿勾清单 + 按钮行 + mono 引语行）→ statband → 蓝 CTA 块。

## 密度

中高。参考基调是"喊出来的编辑部"：大字占版、块面交替、mono 密排小字铺底；示例集必须把素材数字层与叙述层全部排进版式，块内不留无界空白。
