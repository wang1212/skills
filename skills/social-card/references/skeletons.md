# Information architecture & techniques

This file contains only two global layers: the **ratio-family slot list** (a style-agnostic content placement architecture) and a **CSS vocabulary of techniques**. Concrete layouts are defined by the style packs (see `references/styles/`) — the same slot composes differently under different styles, and that is exactly where style identity comes from.

## 1. Ratio families × slots

| Ratio family | Slots | Constraints |
| --- | --- | --- |
| Ultra-wide (2.35 / 2:1 / 1.91:1) | Title slot · subtitle slot · hero-number slot (0-1) · tag row · footer slot | Few large blocks; no orphan line in the subtitle (last line ≥ 3 characters) |
| Landscape (16:9) | Title slot · subtitle slot · number-slot group (2-3) · footer slot | — |
| Square (1:1) | Title slot · number-slot group (≤3) · list slot (main line + subnote) · footer slot | Avoid four equal homogeneous quarters |
| Portrait (3:4 / 4:5 / 5:6 / 2:3) | Title slot · subtitle slot · number-slot group · list slot · footer slot | Two columns allowed in the lower half |
| Portrait (9:16) | Title slot · giant hero-number slot · point-slot group (0-3) | Poster density may cut down to title slot + hero-number slot |

**Family scaling rule**: within a family, reuse the nearest demonstrated ratio's composition and scale it — font sizes scale roughly with the canvas's shorter edge; taller canvases (e.g. 2:3 vs 3:4) absorb the extra height by adding one band or stretching the 1fr section; squatter canvases (e.g. 5:6 vs 3:4) drop one band; other ultra-wide members (2:1 / 1.91:1 vs 2.35:1) keep the band structure and breathe +6-8% on type. The example sets demonstrate every preset ratio — treat them as the per-ratio baseline.

- Content volume mismatching canvas area: add content layers (main line + subnote) or cut content layers (bounded by the style pack's density tier); never stretch containers, never fake it with alignment tricks
- Stretching a container requires that the content fills it; an empty stretched container is an incident

## 2. Registers (the graphic's purpose)

| Register | Purpose | Density |
| --- | --- | --- |
| Information register | Data cards, knowledge cards, checklists, explainers | High |
| Expressive register | Covers, posters, manifestos, mood graphics | Low, impact first |

One style may span both registers; each style pack declares the layouts and density tiers per register in its own md. High information density → information register; the goal is attracting clicks or conveying emotion → expressive register.

## 3. Technique → CSS mapping

| Technique | CSS | Notes |
| --- | --- | --- |
| Tilted title | `transform: rotate(-8deg)` | Tilt ≤ 12°, beyond that it cannot be read |
| CJK vertical text | `writing-mode: vertical-rl; letter-spacing: 0.3em` | Short phrases only (≤ 12 characters); long sentences cannot be read vertically |
| Oversized bleed type | Font size > 50% of canvas height + `overflow: hidden` | The bleed direction must point at the visual anchor |
| Hollow outlined type | `-webkit-text-stroke: 2px <color>; color: transparent` | Texture layer only, never an information carrier (style packs may refine this rule — see bold-impact for the Latin-only refinement) |
| Overlap | absolute layering + `mix-blend-mode: screen/difference` | `screen` on dark bases, `multiply` on light bases |
| Slashed color band | A `transform: skewX(-10deg)` color block behind the keyword | Text on the band uses the base color's inverse |
| Staggered baselines | Adjacent lines with stepped `margin-left` | Each step ≥ 0.5em to read as deliberate |

## 4. General composition rules

- Reset all `margin` to zero inside the canvas, then assign explicitly per element (UA default `1em` scales with font size and blows layouts apart at giant sizes)
- Edge closure on all four sides: the layout must reach all four canvas edges (something closes top / bottom / left / right); large bare base-color areas at any ratio mean a failing layout
- Whitespace splits in two, motive decides the action: **unbounded dead white must be fixed** (bare edges, hollow info blocks — content failing to catch the canvas); **bounded whitespace must be kept** (hero field, block padding, list rhythm) — the hero field is what makes a giant element impactful, while a large cavity in an info block is an unfinished module; distinguish by "does this emptiness have a compositional role"; never stuff elements into bounded whitespace to "look full"
- One hero per card: the single visual anchor (giant number / large title / hero block); every other element's font size ≤ 40% of the hero's
- Band spacing ≥ 2 × intra-band line spacing
- Background texture layers: opacity ≤ 0.35, must not interfere with foreground readability
