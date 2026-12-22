# mono-geek

Mono-geek: monospace geek. Terminal skeuomorphism on a warm-gray paper base — highlighter-green underlays, dark terminal windows, cyan section markers, data rows. The temperament comes from "a developer's command-line documentation", not from a dark dashboard.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| surface | #E7E5E4 | Card base (warm-gray paper) |
| ink | #1C1917 | Titles, borders, terminal-window base, band text |
| body | #78716B | Explanatory text (warm gray) |
| green | #37F712 | Highlighter green: keyword/number underlays, CTA band, terminal command lines, dark-base giant-number backing blocks |
| cyan | #00A6F4 | Cyan section markers `// SECTION`, terminal output lines |
| panel | #FFFFFF | White info blocks / number cells / panels |
| status | #00A63D / #FE9900 / #FF2157 | Semantic accents (success/warning/danger), ≤5% share |

## Component language

- **Green highlight underlay** (first signature of this style): a `#37F712` block behind keywords or giant numbers (`box-decoration-break: clone` for multi-line), dark text on green — like a highlighter's selected state. **Large Space Mono underlay lines require `line-height ≥ 1.4`**: Space Mono's ascent+descent ≈ 1.4em; an explicit line box smaller than the drawn area makes the underlay overflow vertically and press onto adjacent lines — guaranteed when the container is content-sized (auto), masked by slack when stretch-sized; always write 1.4, never gamble on container conditions (`line-height: normal` also works — normal IS the font's metrics)
- **Terminal window** (second signature): dark `#1C1917`, radius 10, three top dots + window title + `$` green command line / `✓` cyan output lines / gray comment lines / white bold values; **at most one per card**
- **Cyan section marker** (optional): JetBrains Mono 700, `// TOPIC`, cyan, 0.14em letter-spacing; bare text, no box; only when it adds information not already in the title/status bar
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
- Chrome rules: window title bars, status bars and section markers are optional; they carry new content/source only — never repeat the title, kicker, hero number or source across rows

## Font stack

| Role | Fonts |
| --- | --- |
| display | Space Mono 700 (Latin titles/numbers) + Noto Sans SC 900 (Chinese titles) |
| body | Noto Sans SC 400/500/700 (Chinese body) |
| mono | JetBrains Mono 400/700 (small labels, meta, section markers) |
| In-card default chain | `"Space Mono", "Noto Sans SC", monospace` — Latin/numbers auto-mono, Chinese falls to Noto Sans SC |

## Type scale

Follow the global readability floor (`references/composition-grammar.md` §2): body ≥ 3.2% of card width, note/label ≥ 2.6%, title 6–10%, hero number ≥ 12%. On this style:

- Giant number: 13–18% of card width (Space Mono 700)
- Large title: 6–10%
- In-cell number: 7–12%
- Data row key/value: ≥ 3.2%
- Note: ≥ 2.6%; mono label / section marker: ≥ 2.6%; terminal line: ≥ 3.2%

## Composition grammar

- **Two surfaces**: terminal (dark base — title bar / command line / ✓ output rows / green status bar) or paper document (paper base — section headers / dashed rows / diffstat blocks); one surface per card
- **The encoded relation is a typed object**: proportion = bar / filled block, comparison = diff before/after, sequence = numbered command steps or release entries
- **One terminal window per card at most**; green is an underlay block (never green text on light); cyan only at section-marker level
- **Variation axes**: surface (terminal / paper), focal element (giant number / bar / row group), arrangement (full-bleed terminal, split panes, left rail + rows, centered)
- Do not repeat the same surface or focal element in consecutive cards of one workbench

## Density tier

- Information register: **high** — dashed output lines, man-page sections, changelog entries, tmux panes are all dense carriers; terminal lines are information carriers too (every line must carry content; no blank lines faking height)
