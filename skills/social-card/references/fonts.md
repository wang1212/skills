# 字体

## 三层栈

每张图三个字体角色，缺一不可：

| 角色 | 职责 | 默认选择 |
| --- | --- | --- |
| display | 大标题、大数字 | Noto Sans SC Black 900 |
| body | 说明文字、列表 | Noto Sans SC 400/500 |
| mono | 标签、数字、代码感元素 | JetBrains Mono 400/700 |

组装纪律：每个风格包 ≤3 family、≤6 weight；所有 `font-family` 声明带完整 fallback 链。

## Google Fonts 简中清单（九族）

简中可用字体数量少，但个性谱系完整，按族取用：

| 族 | 字体 | 个性 / 用途 |
| --- | --- | --- |
| 工作马 | Noto Sans SC（100-900，9 weight） | 正文与可读性底座；Black 900 是大标题/大数字默认 |
| 工作马·衬线 | Noto Serif SC（200-900） | 编辑/杂志风标题、引文 |
| 圆润·亲子 | ZCOOL KuaiLe | 儿童友好场景的标题首选 |
| 圆润·海报 | ZCOOL QingKe HuangYou | 圆胖厚标题，大字报气质 |
| 文艺衬线 | ZCOOL XiaoWei | 宋体气质的文艺标题 |
| 书法·楷 | Ma Shan Zheng | 手写点缀首选（四件书法里最稳） |
| 书法·行 | Long Cang | 行书点缀 |
| 书法·草 | Zhi Mang Xing / Liu Jian Mao Cao | 草书，仅限情绪强烈的单句 |

## 西文 display 池（配中文使用）

风格差异化的自由度主要在西文与数字上：

| 字体 | 气质 |
| --- | --- |
| JetBrains Mono | 极客、终端、代码感（mono 默认） |
| Space Mono | 等宽极客，复古终端气质（可作西文正文级 display） |
| Space Grotesk | 现代几何，科技感 |
| Archivo Black / Anton | 极粗海报字，宣言式 |
| Bebas Neue | 窄身高冷大写，数字醒目 |
| Inter | 中性无衬线，editorial 数字 |
| Fredoka / Baloo 2 | 圆体，亲子/儿童场景配 ZCOOL KuaiLe |

## 纪律

- 个性字体（书法/圆润/海报族）只允许出现在标题层级；正文、说明、列表永远用工作马
- 加载：`<link rel="preconnect">` + `display=swap`；CJK 按 unicode-range 切片按需加载，不要引入全量字重
- fallback 链强制，例：`"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`
- 离线打开时降级到系统字体是正常行为，布局按 fallback 也可用为准（QA 有对应检查项）
- snapdom `embedFonts: 'auto'` 会在导出时内嵌页面用到的 webfont，PNG 不受打开时网络状态影响
