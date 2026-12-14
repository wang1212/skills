# minimal-air

Minimal air: Swiss minimalism on warm-white paper. Whitespace is the signature — the library's only low-density style; a sparsely populated card stands out most inside a dense feed. The temperament comes from "a quiet studio", not a magazine inner page.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| surface | #F4F4F1 | Canvas base (warm white) |
| ink | #0C0C09 | Titles, numbers, hairlines, black pills |
| body | #6F6C64 | Explanatory text (warm gray) |
| indigo | #312C85 | The only accent: individual words, source lines, micro-marks — **1-3 spots per card, small area; zero occurrences = missing signature** |
| status | #16A34A / #D97706 / #DC2626 | Semantic accents ≤5% |
| hairline | rgba(12,12,9,0.16) | Every divider |

## Component language

- **Light-black contrast title** (first signature): within one line, 300-weight light text + 900 black-heavy keywords (`<strong>`), isomorphic across CJK and Latin (Inter / Noto Sans SC 300 + 900) — one black-heavy word inside a light sentence
- **micro-caps meta**: Inconsolata caps, 0.22-0.28em letter-spacing, 16-22px; numbered format `01 — LABEL`, em-dash meta lines at both ends (`— OPENROUTER · 2026 —`)
- **Hairline dividers**: 1px `rgba(12,12,9,0.16)`; zones are separated by lines, not containers — **zero panels, zero bordered boxes, zero shadows**
- **Stat cells**: horizontal hairline column splits (adjacent cells `border-left`), Inter 900 big numbers + caps microlabel below; no cell background
- **Row lists**: hairline rows; numbered rows = Inconsolata gray number + 500 main line + gray subnote; number rows = Inter 900 number + main line + right-end caps note
- **Pull quote**: 300-weight large quotation + 900-weight emphasized phrase, mono source line below; optional small indigo mark
- **Black pill**: ink reversed pill (`border-radius: 999px`), ≤1 per card, action-pointing only
- **Four-edge closure**: top meta row + bottom footer row close the edges; **large central whitespace is the signature (bounded whitespace · hero field) — never stuff decorative elements into it**

## Forbidden

- Panels, bordered containers, shadows, rounded containers (except the black pill)
- Serif faces, large mono areas (mono only for micro-caps and source lines)
- Large color blocks, thick borders (>1px), glow, noise, stickers, corner badges
- Multi-color clashes — indigo is the only accent
- Dense list stacking: **≤3 information groups per card** (meta / footer excluded); material must be cut until it can "breathe"; if it cannot be cut further, switch styles
- **Single-frame dead zone**: a card is a single frame, not a webpage — web whitespace is scroll rhythm, card whitespace must serve the single frame's information; continuous empty space beyond half the canvas's short side, or an L-shaped dead zone (the no-man's-land boxed by title + bottom bar) means an unfinished composition. Fill priority: **giant-ize the typography (type as composition)** > add one real information component (quote / number row)
- Two 900-heavy accent words on one card (the accent must be unique to exist)

## Font stack

| Role | Fonts |
| --- | --- |
| display | Inter 300 + 900 (Latin) + Noto Sans SC 300 + 900 (isomorphic CJK) |
| body | Noto Sans SC 400/500 + Inter 400 |
| num | Inter 900 |
| micro | Inconsolata 400/700 caps |

## Type-size reference (canvas level)

| Element | Range |
| --- | --- |
| Giant number | 200-320px |
| Large title | 72-180px (300-weight base, 900 accent words; landscape covers use 160-180 so type fills the stage) |
| Cell number | 64-110px |
| Quote | 38-48px |
| Row main line | 28-36px |
| Note | 24-30px |
| micro-caps | 16-22px |

## Layout language (per ratio)

- Ultra-wide 2.35:1: meta row → left **giant title** (type as composition) / hairline vertical rule separating a quote on the right → full-width four-cell stat strip → footer row
- Landscape 16:9: meta row → left title zone / right 2×2 stat cells (hairline cross split) → footer row
- Square 1:1 (**two-column claim**): meta → two columns — left (title + centered pull quote 54px+) / right hairline vertical rule separating a numbered-row stack (3 rows in 1fr splits) → three-column footer
- Portrait 3:4 (**vertical rail**): left-edge vertical rail (Inconsolata caps in two segments + indigo tick + vertical hairline) runs the full height → main column: title → three numbered rows (full-width 1fr splits, strong black-heavy on key numbers) → quote row → two-cell stat (vertical hairline split) → three-column footer
- Portrait 9:16: giant-number hero centered (Inter 900 280px+) → 1-2 number rows → footer row
- Ultra-wide 1.91:1 (2400×1260, **2.35 variant**): meta row → giant title + right hairline-separated quote → full-width four-cell stat strip → footer row (2.35 composition, type +6-8%)
- Ultra-wide 2:1 (2400×1200, **2.35 variant**): meta row → giant title → full-width three-cell stat strip → footer row
- Portrait 5:6 (1440×1728, **two-column claim · squat**): meta → left title + pull quote / right hairline-separated 2 numbered rows → footer
- Portrait 4:5 (2160×2700, **vertical rail · variant**): rail runs the full height → title → 3 numbered rows (1fr splits) → two-cell stat → footer
- Portrait 2:3 (2000×3000, **giant-number hero · variant**): meta row → giant-number hero (Inter 900 300px+) → 2 number rows → footer row

## Density tier

- All registers: **low** — ≤3 information groups per card; cutting is this style's first action; if the material cannot be cut further, switch styles — never cram
