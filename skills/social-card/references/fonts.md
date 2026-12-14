# Fonts

## Three-layer stack

Every card has three font roles, none optional:

| Role | Duty | Default choice |
| --- | --- | --- |
| display | Large titles, giant numbers | Noto Sans SC Black 900 |
| body | Explanatory text, lists | Noto Sans SC 400/500 |
| mono | Labels, numbers, code-flavored elements | JetBrains Mono 400/700 |

Assembly discipline: each style pack uses ≤3 families and ≤6 weights; every `font-family` declaration carries a complete fallback chain.

## Google Fonts Simplified-Chinese list (nine families)

Available Simplified-Chinese fonts are few but the personality spectrum is complete; take them by family:

| Family | Fonts | Temperament / use |
| --- | --- | --- |
| Workhorse | Noto Sans SC (100-900, 9 weights) | The body & readability base; Black 900 is the default for large titles / giant numbers |
| Workhorse serif | Noto Serif SC (200-900) | Editorial / magazine-style titles, quotes |
| Rounded · kids | ZCOOL KuaiLe | First choice for child-friendly title scenarios |
| Rounded · poster | ZCOOL QingKe HuangYou | Round chunky title, big-character-poster temperament |
| Literary serif | ZCOOL XiaoWei | Songti-flavored literary titles |
| Calligraphy · kai | Ma Shan Zheng | First choice for handwritten accents (the steadiest of the four calligraphy faces) |
| Calligraphy · xing | Long Cang | Semi-cursive accents |
| Calligraphy · cao | Zhi Mang Xing / Liu Jian Mao Cao | Cursive; only for single high-emotion sentences |

## Latin display pool (paired with CJK)

Style differentiation freedom lives mostly in Latin and numerals:

| Font | Temperament |
| --- | --- |
| JetBrains Mono | Geek, terminal, code-flavored (mono default) |
| Space Mono | Monospace geek, retro terminal (can serve Latin body-level display) |
| Space Grotesk | Modern geometric, techy |
| Archivo Black / Anton | Ultra-black poster type, manifesto |
| Bebas Neue | Narrow tall cold caps, striking numerals |
| Inter | Neutral sans, editorial numerals |
| Fredoka / Baloo 2 | Rounded; pairs with ZCOOL KuaiLe for kids scenarios |

## Discipline

- Personality fonts (calligraphy / rounded / poster families) appear only at title level; body, notes, lists always use the workhorse
- Loading: `<link rel="preconnect">` + `display=swap`; CJK loads as unicode-range slices on demand — never pull the full weight set
- Fallback chains are mandatory, e.g. `"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`
- Offline degradation to system fonts is normal behavior; judge the layout by "usable under fallback" (QA has a matching check item)
- snapdom `embedFonts: 'auto'` embeds the webfonts used by the page at export time; PNG output is unaffected by the network state at open time
