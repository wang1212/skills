# dither

Dither: a "halftone print workshop" on warm-white printing paper. The signatures are **dots and right angles** — halftone dot-texture blocks simulating shades, global zero radius, 1-2px thin ink printing frames, blue as the only accent. The temperament comes from "an indie magazine's print shop": spec sheets, work tickets, marquee bars — not a terminal (mono-geek), not a picture book (storybook).

## Palette

| Token | Value | Use |
| --- | --- | --- |
| paper | #F5F2EB | Warm-white printing-paper base (overrides the default white surface) |
| card | #FFFFFF | White card face (thin frame) |
| ink | #111827 | Borders, titles, body |
| blue | #3B82F6 | **The only accent**: buttons, link words, big numbers, status pills, section-marker squares |
| purple | #8B5CF6 | Accent ≤5%; rarely used |
| darkcard | #161616 + white dot texture | Dark ticket / hero / CTA card base |
| halftone | White dots 1.1px @ 7px pitch (on dark) / ink dots 1px @ 6px (lite) | Halftone texture |
| frame | #111827 1-2px | Every border — thin printing frames |

## Component language

- **Halftone dot texture** (first signature): a CSS `radial-gradient` tiled dot pattern — white dots on dark cards (`rgba(255,255,255,0.28) 1.1px / 7px`), gray dots on lite bases (`rgba(17,24,39,0.2) 1px / 6px`); for hero blocks, ticket cards, CTA blocks; **≤2 spots per card**
- **Hard right angles** (second signature): global `border-radius: 0` (small pills may use 2px) — every card, button, and block is square
- **Thin printing frame**: white cards with 1-2px `#111827` square borders, no shadow or extremely faint (flat printing)
- **Blue accent**: blue keyword in titles, blue big numbers (on white cards), blue solid square buttons, blue status pills
- **Black marquee bar** (optional): black base, white mono caps — the rhythm divider for wide and tall cards; it must carry real content, source or section information, never a decorative slogan (`DOT BY DOT · PIXEL BY PIXEL · SHADE BY SHADE` style is forbidden)
- **Dark halftone ticket card**: halftone-dark base + mono head (`REPORT #2026 · …`) + status pill + row list (mono white key + white main line + right-aligned blue value pill)
- **Spec two-column table**: key (mono) ↔ value (right-aligned, Space Grotesk 700) rows inside a thin-framed white card, 1px row rules
- **Stats white-card row**: white thin-frame cards ×N, blue big numbers + caps note below
- **Centered section marker**: `▪ LABEL — SUB` (blue small square + mono caps, centered) — the composition axis is centered (same axis as storybook but a different form: no pills, square + short dash)
- **Blue solid square buttons / white-base black-frame buttons**: carry only real information (data, action names)

## Forbidden

- Any radius > 2px (right angles are a hard signature; a rounded corner breaks the signature)
- Multi-color clashes — blue is the only accent, purple accent ≤5%; no handwriting, no marker highlights, no tape/stickers, no hand-drawn SVG (handcraft-family boundary)
- More than 2 dot-texture spots per card (halftone is a scarce signature; covering everything is noise); dot pitch <5px or >10px (halftone grain falsified)
- Large mono body text (mono only on caps / keys / value labels / statuses)
- Shadows, glow, gradients (printing is flat)
- Unbounded whitespace (same global single-frame dead-zone red line): ticket rows, spec rows, stat cells are the fill elements; every remaining metric gets listed — never fabricate
- Chrome rules: section markers and marquee bars are optional; never repeat masthead/source/section label across top and bottom; no decorative slogans or style labels in chrome

## Font stack

| Role | Fonts |
| --- | --- |
| display | Space Grotesk 500/700 (Latin titles/giant numbers) + Noto Sans SC 700 (Chinese titles) |
| body | Open Sans 400/600 + Noto Sans SC 400/500 |
| mono | IBM Plex Mono 400/500/700 (caps, keys, statuses, marquee) |
| In-card default chain | `"Space Grotesk", "Noto Sans SC", sans-serif`; body explicitly Open Sans / Noto Sans SC |

## Type scale

Follow the global readability floor (`references/composition-grammar.md` §2): body ≥ 3.2% of card width, note/label ≥ 2.6%, title 6–10%, hero number ≥ 12%. On this style:

- Giant number: 12–18% of card width (Space Grotesk 700)
- Large title: 6–10% (Noto 700)
- Block number: 7–12% (blue)
- Row main line: ≥ 3.2%
- Note: ≥ 2.6%; mono caps: ≥ 2.6%

## Composition grammar

- **Print-workshop grammar**: thin 1–2px ink frames on white cards, radius 0, blue as the only accent, flat printing (no shadows / glow / gradients)
- **Halftone dot texture** on the hero block, ticket card or CTA block — ≤ 2 spots per card; an optional black marquee bar (carrying real content/source) may close wide and tall cards
- **The encoded relation is drawn with print components**: proportion = filled dot/halftone field or bar, comparison = two-bar length pair or spec-table values, sequence = ticket rows with keys + value pills
- **Centered section marker** (`▪ LABEL — SUB`) opens the card; the axis is centered or left-aligned, chosen per card
- **Variation axes**: focal element (dark halftone ticket block / spec table / giant blue number), axis (centered / left), marquee placement, dot-texture spot

## Density tier

- All registers: **mid-high** — print spec-sheet density: spec rows, ticket rows, stat cells all carry real data; every remaining metric gets listed; row spacing is tight but never below line height
