# mono-geek

Default style pack: monospace geek. Terminal skeuomorphism on a warm-gray paper base — highlighter-green underlays, dark terminal windows, cyan section markers, data rows. The temperament comes from "a developer's command-line documentation", not from a dark dashboard.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| surface | #E7E5E4 | Canvas base (warm-gray paper) |
| ink | #1C1917 | Titles, borders, terminal-window base, band text |
| body | #78716B | Explanatory text (warm gray) |
| green | #37F712 | Highlighter green: keyword/number underlays, CTA band, terminal command lines, dark-base giant-number backing blocks |
| cyan | #00A6F4 | Cyan section markers `// SECTION`, terminal output lines |
| panel | #FFFFFF | White info blocks / number cells / panels |
| status | #00A63D / #FE9900 / #FF2157 | Semantic accents (success/warning/danger), ≤5% share |

## Component language

- **Green highlight underlay** (first signature of this style): a `#37F712` block behind keywords or giant numbers (`box-decoration-break: clone` for multi-line), dark text on green — like a highlighter's selected state. **Large Space Mono underlay lines require `line-height ≥ 1.4`**: Space Mono's ascent+descent ≈ 1.4em; an explicit line box smaller than the drawn area makes the underlay overflow vertically and press onto adjacent lines — guaranteed when the container is content-sized (auto), masked by slack when stretch-sized; always write 1.4, never gamble on container conditions (`line-height: normal` also works — normal IS the font's metrics)
- **Terminal window** (second signature): dark `#1C1917`, radius 10, three top dots + window title + `$` green command line / `✓` cyan output lines / gray comment lines / white bold values; **at most one per card**
- **Cyan section marker**: JetBrains Mono 700, `// TOPIC`, cyan, 0.14em letter-spacing; bare text, no box
- **Data row**: key (dark bold) + dotted leader + value (bold / green underlay), 2px border lines between rows; this style's information-list form
- **White document block**: white base, 2px border + light shadow (`5px 5px 0 rgba(28,25,23,0.15)`, one notch lighter than neo-brutalism) — local containers like a diffstat inside the paper document; **never a full-card equal grid array**
- **Green CTA band**: a full-width `#37F712` bar + dark bold text closing the bottom edge
- **Border system**: 1-2px `ink`; dark thin borders on light-gray paper; never 4px thick borders (that is neo-brutalism's language)

## Forbidden

- Green text on light bases (insufficient contrast) — green only as underlay blocks or as text on dark bases
- Non-mono Latin type (Latin and numerals always Space Mono / JetBrains Mono; Chinese uses Noto Sans SC — CJK has no true monospace, a factual boundary)
- Gradients, glow, noise textures, serif faces
- Radius > 10px
- Multi-color clashes — green is the only primary accent; cyan only at section-marker level; the three status colors only as semantic accents
- More than one terminal window per card
- Unbounded stacking in row-based layouts — a 1fr gap or a row-end gap may not exceed one line-height group; fill gaps by converting existing narrative material into terminal syntax (`#` comment lines / `>` echo lines / typed commands); never fabricate rows

## Font stack

| Role | Fonts |
| --- | --- |
| display | Space Mono 700 (Latin titles/numbers) + Noto Sans SC 900 (Chinese titles) |
| body | Noto Sans SC 400/500/700 (Chinese body) |
| mono | JetBrains Mono 400/700 (small labels, meta, section markers) |
| In-card default chain | `"Space Mono", "Noto Sans SC", monospace` — Latin/numbers auto-mono, Chinese falls to Noto Sans SC |

## Type-size reference (canvas level)

| Element | Range |
| --- | --- |
| Giant number | 220-280px |
| Large title | 54-110px |
| In-cell number | 88-120px |
| Data row key/value | 26-34px |
| Note | 24-30px |
| Mono label / section marker | 20-26px |
| Terminal line | 18-24px |

## Layout language (per ratio)

- Ultra-wide 2.35:1 (**full-card terminal**): the card IS a terminal window — title bar (dots + path title) → `$ cat` command line → MOTD large title (green underlay on keywords) → 4 `✓` dashed output lines (cyan keys / white giant values) → bottom green status bar (three actions + total)
- Landscape 16:9 (**tmux dashboard**): the card IS a tmux window — top window-name bar → left main pane (MOTD title + 2 mini output lines at bottom) / right three panes stacked (giant numbers, primary pane green) → bottom green status bar (session list + three actions)
- Square 1:1 (**man page**): paper document — three-segment header line → NAME (definition line + green underlay) → SYNOPSIS (giant number green underlay + `#` comment line) → OPTIONS (3 dashed option rows, 1fr split) → SEE ALSO (three actions mapped to `xxx(1)` green-underlay references) → footer line
- Portrait 3:4 (**changelog**): paper document — `# CHANGELOG` head → `## v2026` + title → 4 release entries (`+` added / `~` changed, space-evenly) → diffstat block (green/red add/del bars + two totals) → footer note
- Portrait 9:16 (**interactive session**): the card IS a terminal — command line + ✓ summary → bordered hero pane (highlighter-green giant word + caption) → **5 groups of `$ query --metric` Q&A** (1fr space-evenly, every remaining metric listed — never just 2-3) → typed three actions + done + `$ ▊` cursor → bottom green status bar
- Light/dark split: terminal forms (2.35 / 16:9 / 9:16) take the dark base for the whole card; document forms (1:1 / 3:4) take the paper base — the same component primitives (tbar / cmdline / ✓ dashed rows / green status bar) reuse across both bases
- Ultra-wide 1.91:1 (2400×1260, **full-card terminal · variant**): the 2.35 full-card terminal at a taller relative height (type +6-8%) — title bar → `$ cat` cmdline → MOTD leading with the supply-chain fact (3.13Q, green underlay) → 4 `✓` output rows → green status bar
- Ultra-wide 2:1 (2400×1200, **full-card terminal · variant**): same terminal skeleton; MOTD leads with the price story ($0.88 → $0.14, -84% green underlay)
- Portrait 5:6 (1440×1728, **man page · squat variant**): NAME + SYNOPSIS + OPTIONS (3 dashed rows in 1fr); SEE ALSO merges into the footer line
- Portrait 4:5 (2160×2700, **changelog · variant**): `# CHANGELOG` head → `##` + title → 3 release entries (1fr space-evenly) → diffstat block → footer note
- Portrait 2:3 (2000×3000, **interactive session · variant**): cmdline + ✓ summary → hero pane → 4 `$ query` groups (1fr space-evenly) → typed actions + `$ ▊` cursor → status bar

## Density tier

- Information register: **high** — dashed output lines, man-page sections, changelog entries, tmux panes are all dense carriers; terminal lines are information carriers too (every line must carry content; no blank lines faking height)
