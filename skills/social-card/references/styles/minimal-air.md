# minimal-air

Minimal air: Swiss minimalism on warm-white paper. Whitespace is the signature — the library's only low-density style; a sparsely populated card stands out most inside a dense feed. The temperament comes from "a quiet studio", not a magazine inner page.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| surface | #F4F4F1 | Card base (warm white) |
| ink | #0C0C09 | Titles, numbers, hairlines, black pills |
| body | #6F6C64 | Explanatory text (warm gray) |
| indigo | #312C85 | The only accent: individual words, source lines, micro-marks — **1-3 spots per card, small area; zero occurrences = missing signature** |
| status | #16A34A / #D97706 / #DC2626 | Semantic accents ≤5% |
| hairline | rgba(12,12,9,0.16) | Every divider |

## Component language

- **Light-black contrast title** (first signature): within one line, 300-weight light text + 900 black-heavy keywords (`<strong>`), isomorphic across CJK and Latin (Inter / Noto Sans SC 300 + 900) — one black-heavy word inside a light sentence
- **micro-caps meta** (optional): Inconsolata caps, 0.22-0.28em letter-spacing, 16-22px; numbered format `01 — LABEL`, em-dash meta lines at both ends (`— OPENROUTER · 2026 —`); only when it carries new information and never duplicated in a footer
- **Hairline dividers**: 1px `rgba(12,12,9,0.16)`; zones are separated by lines, not containers — **zero panels, zero bordered boxes, zero shadows**
- **Stat cells**: horizontal hairline column splits (adjacent cells `border-left`), Inter 900 big numbers + caps microlabel below; no cell background
- **Row lists**: hairline rows; numbered rows = Inconsolata gray number + 500 main line + gray subnote; number rows = Inter 900 number + main line + right-end caps note
- **Pull quote**: 300-weight large quotation + 900-weight emphasized phrase, mono source line below; optional small indigo mark
- **Black pill**: ink reversed pill (`border-radius: 999px`), ≤1 per card, action-pointing only
- **Four-edge closure**: the subject (giant title / giant number / hairline structure) reaches the edges; top meta row and bottom footer are optional chrome and never added just to close edges; **large central whitespace is the signature (bounded whitespace · hero field) — never stuff decorative elements into it**

## Forbidden

- Panels, bordered containers, shadows, rounded containers (except the black pill)
- Serif faces, large mono areas (mono only for micro-caps and source lines)
- Large color blocks, thick borders (>1px), glow, noise, stickers, corner badges
- Multi-color clashes — indigo is the only accent
- Dense list stacking: **≤3 information groups per card** (meta / footer excluded); material must be cut until it can "breathe"; if it cannot be cut further, switch styles
- **Single-frame dead zone**: a card is a single frame, not a webpage — web whitespace is scroll rhythm, card whitespace must serve the single frame's information; continuous empty space beyond half the card's short side, or an L-shaped dead zone (the no-man's-land boxed by title + bottom bar) means an unfinished composition. Fill priority: **giant-ize the typography (type as composition)** > add one real information component (quote / number row)
- Two 900-heavy accent words on one card (the accent must be unique to exist)
- Chrome rules: meta rows and footers are optional; never repeat masthead/source/section label across top and bottom; no decorative or slogan lines

## Font stack

| Role | Fonts |
| --- | --- |
| display | Inter 300 + 900 (Latin) + Noto Sans SC 300 + 900 (isomorphic CJK) |
| body | Noto Sans SC 400/500 + Inter 400 |
| num | Inter 900 |
| micro | Inconsolata 400/700 caps |

## Type scale

Follow the global readability floor (`references/composition-grammar.md` §2): body ≥ 3.2% of card width, note/label ≥ 2.6%, title 6–10%, hero number ≥ 12%. On this style:

- Hero number: 14–20% of card width (Inter 900)
- Large title: 7–12% (300-weight base, 900 accent words)
- Cell number: 6–9%
- Row main line: ≥ 3.2%; note: ≥ 2.6%; micro-caps: ≥ 2.6%
- Whitespace does not exempt this style: type is large enough to carry the frame

## Composition grammar

- **No containers** — hierarchy is built by type scale, hairline rules and spacing; panels, boxes and shadows are banned
- **The hero is a giant title or giant number** that owns most of the frame; the encoded relation (proportion bar, comparison pair, sequence path) is drawn with hairlines and type scale, not with filled blocks
- **Hairline rules are the structure**: horizontal cell splits, vertical split columns, numbered row stacks; indigo marks 1–3 words or the key number
- **Whitespace is allowed only as the hero field** around the giant type (bounded); empty corners and page margins are still failures
- **Variation axes**: axis (left-aligned / centered / split two-column / vertical rail), focal element (giant title / giant number / pull quote), rule structure (horizontal cells / vertical split / row list)

## Density tier

- All registers: **low** — ≤3 information groups per card; cutting is this style's first action; if the material cannot be cut further, switch styles — never cram
