# dither

Dither: a "halftone print workshop" on warm-white printing paper. The signatures are **dots and right angles** — halftone dot-texture blocks simulating shades, global zero radius, 1-2px thin ink printing frames, blue as the only accent. The temperament comes from "an indie magazine's print shop": spec sheets, work tickets, marquee bars — not a terminal (mono-geek), not a picture book (storybook).

## Palette

| Token | Value | Use |
| --- | --- | --- |
| paper | #F5F2EB | Warm-white printing-paper base (reference paper; overrides DESIGN surface white) |
| card | #FFFFFF | White card face (thin frame) |
| ink | #111827 | Borders, titles, body (DESIGN text) |
| blue | #3B82F6 | **The only accent**: buttons, link words, big numbers, status pills, section-marker squares (DESIGN primary) |
| purple | #8B5CF6 | Accent ≤5% (DESIGN secondary; nearly absent in the reference) |
| darkcard | #161616 + white dot texture | Dark ticket / hero / CTA card base |
| halftone | White dots 1.1px @ 7px pitch (on dark) / ink dots 1px @ 6px (lite) | Halftone texture |
| frame | #111827 1-2px | Every border — thin printing frames |

## Component language

- **Halftone dot texture** (first signature): a CSS `radial-gradient` tiled dot pattern — white dots on dark cards (`rgba(255,255,255,0.28) 1.1px / 7px`), gray dots on lite bases (`rgba(17,24,39,0.2) 1px / 6px`); for hero blocks, ticket cards, CTA blocks; **≤2 spots per card**
- **Hard right angles** (second signature): global `border-radius: 0` (small pills may use 2px) — every card, button, and block is square
- **Thin printing frame**: white cards with 1-2px `#111827` square borders, no shadow or extremely faint (flat printing)
- **Blue accent**: blue keyword in titles, blue big numbers (on white cards), blue solid square buttons, blue status pills
- **Black marquee bar**: black base, white mono caps (`DOT BY DOT · PIXEL BY PIXEL · SHADE BY SHADE` style) — the rhythm divider for wide and tall canvases
- **Dark halftone ticket card**: halftone-dark base + mono head (`REPORT #2026 · …`) + status pill + row list (mono white key + white main line + right-aligned blue value pill)
- **Spec two-column table**: key (mono) ↔ value (right-aligned, Space Grotesk 700) rows inside a thin-framed white card, 1px row rules
- **Stats white-card row**: white thin-frame cards ×N, blue big numbers + caps note below
- **Centered section marker**: `▪ LABEL — SUB` (blue small square + mono caps, centered) — the composition axis is centered (same axis as storybook but a different form: no pills, square + short dash)
- **Blue solid square buttons / white-base black-frame buttons**: carry only real information (data, action names)

## Forbidden

- Any radius > 2px (right angles are a hard signature; a rounded corner breaks the spell)
- Multi-color clashes — blue is the only accent, purple accent ≤5%; no handwriting, no marker highlights, no tape/stickers, no hand-drawn SVG (handcraft-family boundary)
- More than 2 dot-texture spots per card (halftone is a scarce signature; covering everything is noise); dot pitch <5px or >10px (halftone grain falsified)
- Large mono body text (mono only on caps / keys / value labels / statuses)
- Shadows, glow, gradients (printing is flat)
- Unbounded whitespace (same global single-frame dead-zone red line): ticket rows, spec rows, stat cells are the fill elements; every remaining metric gets listed — never fabricate

## Font stack

| Role | Fonts |
| --- | --- |
| display | Space Grotesk 500/700 (Latin titles/giant numbers) + Noto Sans SC 700 (Chinese titles) |
| body | Open Sans 400/600 + Noto Sans SC 400/500 |
| mono | IBM Plex Mono 400/500/700 (caps, keys, statuses, marquee) |
| In-card default chain | `"Space Grotesk", "Noto Sans SC", sans-serif`; body explicitly Open Sans / Noto Sans SC |

## Type-size reference (canvas level)

| Element | Range |
| --- | --- |
| Giant number | 180-260px (Space Grotesk 700; blue on white cards / white on dark cards) |
| Large title | 60-96px (CJK Noto 700) |
| Block number | 56-100px (blue) |
| Row main line | 24-30px |
| Note | 20-24px |
| Mono caps | 16-22px |

## Layout language (per ratio)

- Ultra-wide 2.35:1 (**halftone banner**): mono meta two-end row → left title cluster (blue-word title + subline + blue/white button row) / right halftone-dark hero block (white giant number) → black marquee bar closing the bottom
- Landscape 16:9 (**ticket page**): centered blue-square section marker + centered title (blue word) → dark halftone ticket card (mono head + status pill + 4 phase rows: mono key + main line + right blue value pill, 1fr splits) → stats white cards ×4 in a row
- Square 1:1 (**spec-sheet page**): centered section marker + title → large spec card (8 two-column rows with every metric, 1px row rules, 1fr splits) → black marquee bar → three-button row (three actions)
- Portrait 3:4 (**proofing duo page**): centered section marker + title → left white card (giant number + ☑ checklist) / right halftone-dark card (white giant number + small rows) → black marquee → stats white cards ×4 → mono footer line
- Portrait 9:16 (**closing ticket page**): centered section marker + title → halftone-dark hero block (1fr, white giant number) → white-card stats ×3 column → dark dot-texture CTA block (three actions + blue button) → mono footer line
- Ultra-wide 1.91:1 (2400×1260, **halftone banner · variant**): mono meta two-end row → left title cluster + subline + button row / right halftone-dark hero block (white giant number, +8% taller than 2.35) → black marquee closing the bottom
- Ultra-wide 2:1 (2400×1200, **ticket page · wide variant**): centered section marker + title → dark halftone ticket card (mono head + status pill + 4 phase rows in 1fr) → stats white cards ×4
- Portrait 5:6 (1440×1728, **proofing duo · squat**): centered marker + title → left white card (giant number + ☑ checklist) / right halftone-dark card (white giant number + small rows) → stats white cards ×4
- Portrait 4:5 (2160×2700, **spec-sheet page · variant**): centered marker + title → spec card (6 two-column rows, 1fr) → black marquee → three-button row
- Portrait 2:3 (2000×3000, **closing ticket · variant**): centered marker + title → halftone-dark hero block (1fr) → stats white cards ×3 → dark dot-texture CTA block → mono footer line

## Density tier

- All registers: **mid-high** — print spec-sheet density: spec rows, ticket rows, stat cells all carry real data; every remaining metric gets listed; row spacing is tight but never below line height
