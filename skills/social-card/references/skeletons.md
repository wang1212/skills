# Composition grammar

How a card is composed: the content decides the relation, the relation decides the visual encoding, the style pack decides the visual language. There is no per-ratio slot template — two cards of the same ratio with different content should not share a skeleton, and the same content in two style packs should not share a composition.

## 1. Generation model: relation → encoding → style

1. **Name the relation** — the one thing the card must make visible at a glance: difference (gap), comparison, sequence (steps / flow), proportion (share), hierarchy (rank / layers), cause → effect, trend (before → after), turn (thesis vs reality), list (parallel items), count.
2. **Pick the visual encoding** — the geometry that draws the relation. The encoding is the card's hero; text annotates it:

| Relation | Encoding options |
| --- | --- |
| Difference | size difference (two elements at true relative scale), opposing columns, split field |
| Comparison | two bars at true length ratio, side-by-side columns, before/after pair |
| Sequence | numbered path, staircase, chevrons, connected nodes |
| Proportion | filled field (dot grid / bar filled to the share), waffle, split block |
| Hierarchy | nested blocks, pyramid, ranked stack with size drop |
| Trend / turn | step path across the frame, big delta sign + two endpoints |
| List | parallel blocks with a size/color rhythm, numbered rows |
| Count | dot / icon grid where each cell is one unit |

3. **Let the style pack execute it** — palette, type stack, texture, border language, prohibited moves. Switching style changes the composition grammar, not just the colors.

If the relation is only stated in a sentence and not drawn in the geometry, the card is a text page — rebuild it.

## 2. Readability floor (hard, every style)

Measured against the card **width** — that is what scales when the card is fitted to a phone screen:

| Role | Minimum | 1500px card | 1920px card | At 375px phone width |
| --- | --- | --- | --- | --- |
| Body text | ≥ 3.2% | 48px | 61px | 12px |
| Note / label | ≥ 2.6% | 39px | 50px | 9.8px |
| Title | 6–10% | 90–150px | 115–192px | 22–37px |
| Hero number / mega type | ≥ 12% | 180px | 230px | 45px |

- Hierarchy is at most 3 levels: hero → body → note. There is no fourth micro-footnote layer.
- Body text is ink on light or white on dark; never light gray. Notes may be a tint of the ink but must keep contrast.
- Density comes from cutting content layers, never from shrinking type below the floor.

## 3. Fill the frame (hard, every style)

- Outer margin ≤ 5% of the card width.
- Gaps between blocks are separation, not section padding: ≤ 1.5 × the adjacent body line-height.
- A single empty band larger than 8% of the card area is a failure. Bounded whitespace is allowed only when it is the hero field around the anchor (e.g. giant type); an empty corner, a hollow panel or a bare band is unfinished. A card that deliberately uses hero-field whitespace declares `data-whitespace="hero-field"` on the `.card` element so the measurement script does not flag it.
- Content must reach the frame: blocks or bands close all four edges; there is no page-like margin around the composition.

## 4. Landing-page tells (banned)

- pill / ghost button rows that carry no data
- rounded card grids with soft shadows
- hero → features → CTA vertical flow
- a small gray caption under each item
- wide section padding and a centered narrow column

A card that reads like a web page section fails regardless of how clean it looks.

## 5. Anti-homogeneity

- One workbench (one request) never repeats a composition operation. For each card change at least one of: **focal position** (center / corner / edge / split), **primary encoding** (see §1), **block geometry** (full-bleed band / overlap / stepped / split / nested / scatter).
- The default web three-band skeleton — title on top, stats in the middle, list at the bottom, footer bar — is banned unless the content itself is a sequence.
- Before writing HTML, deal 3 candidate composition moves with `node scripts/deal.mjs` (16-move deck, rolling history in `.social-card/deal-history.json` so consecutive cards avoid the same operation); pick the move that fits the relation, or combine two — the deal is a starting point, not a substitute for content fit.
- `examples/` are finished references, not templates: never copy an example's layout 1:1.

## 6. Technique vocabulary (optional)

| Technique | CSS | Notes |
| --- | --- | --- |
| Tilted title | `transform: rotate(-8deg)` | Tilt ≤ 12°, beyond that it cannot be read |
| CJK vertical text | `writing-mode: vertical-rl; letter-spacing: 0.3em` | Short phrases only (≤ 12 characters); long sentences cannot be read vertically |
| Oversized bleed type | Font size > 50% of card height + `overflow: hidden` | The bleed direction must point at the visual anchor |
| Hollow outlined type | `-webkit-text-stroke: 2px <color>; color: transparent` | Texture layer only, never an information carrier (style packs may refine this rule — see bold-impact for the Latin-only refinement) |
| Overlap | absolute layering + `mix-blend-mode: screen/difference` | `screen` on dark bases, `multiply` on light bases |
| Slashed color band | A `transform: skewX(-10deg)` color block behind the keyword | Text on the band uses the base color's inverse |
| Staggered baselines | Adjacent lines with stepped `margin-left` | Each step ≥ 0.5em to read as deliberate |

## 7. General composition rules

- Reset all `margin` to zero inside the card, then assign explicitly per element (UA default `1em` scales with font size and blows layouts apart at giant sizes)
- Edge closure on all four sides: the layout must reach all four card edges (something closes top / bottom / left / right); large bare base-color areas at any ratio mean a failing layout
- One hero per card: the single visual anchor (giant number / large title / encoded field); every other element's font size ≤ 40% of the hero's
- Background texture layers: opacity ≤ 0.35, must not interfere with foreground readability
- **Content-only copy**: top meta rows, section markers, footers, status bars and page counters must carry real content, source or brand information. Never use them for process or template labels (`TEMPLATE`, `YOUR BRAND`, `PROPORTION`, `COMPARISON`, `SEQUENCE`, `01 / 03` beat counters, empty placeholders). Real step numbers, section numbers, rankings and content sequences are allowed when they come from the material
- **Examples are deliverables**: `examples/` must read as finished cards; keep any teaching notes about relation or style in the reference docs, not in the card copy
