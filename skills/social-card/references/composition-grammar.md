# Composition grammar

How a card is composed: the content decides the relation, the relation decides the visual encoding, the style pack decides the visual language. There is no per-ratio slot template — two cards of the same ratio with different content should not share a composition, and the same content in two style packs should not share a composition.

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
| Count | dot / icon grid where each cell is one named unit; label or group the cells and keep the number as the annotation |

3. **Let the style pack execute it** — palette, type stack, texture, border language, prohibited moves. Switching style changes the composition grammar, not just the colors.

If the relation is only stated in a sentence and not drawn in the geometry, the card is a text page — rebuild it.

### Encoding validity (semantic gate)

Before layout, write the encoding contract in one sentence: what the viewer should remember, which visual encoding carries it, what each visual unit represents, and how the geometry changes when the data changes. A visual that cannot answer these is decoration, not an encoding.

- **Every mark has a referent**: each cell, dot, bar or block maps to a named data unit. Identical, unlabeled, interchangeable units are wallpaper; label them, group them, or remove them.
- **Remove-the-visual test**: if deleting the visual and keeping its number/title loses no information, delete the visual. Do not use geometry to fake fullness.
- **Count field is not a total badge**: use it only when the count or proportion itself is the thesis; cells need labels, grouping, or a legend. A grid of identical blocks repeating a total is not an encoding.
- **Change test**: if every data point changes but the visual stays the same, the visual is not encoding the data.
- **Prefer content over filler**: when the frame feels empty, add a real content layer (subclaim, comparison, evidence, source) or change the composition; never fill space with unlabeled repeated shapes.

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
- Edge closure is the subject's job: the title, encoded field or content blocks reach the edges. Never add a top meta row or footer bar just to close an edge or fill an empty band.

## 4. Landing-page tells (banned)

- pill / ghost button rows that carry no data
- rounded card grids with soft shadows
- hero → features → CTA vertical flow
- a small gray caption under each item
- wide section padding and a centered narrow column

A card that reads like a web page section fails regardless of how clean it looks.

## 5. Anti-homogeneity

- One workbench (one request) never repeats a composition operation. For each card change at least one of: **focal position** (center / corner / edge / split), **primary encoding** (see §1), **block geometry** (full-bleed band / overlap / stepped / split / nested / scatter).
- The default web three-band layout — title on top, stats in the middle, list at the bottom, footer bar — is banned unless the content itself is a sequence. A card wrapped in top meta row + bottom footer chrome is the same failure.
- Before writing HTML, pick 3 candidate composition moves with `node scripts/pick-composition.mjs` (16-move set, rolling history in `.social-card/composition-history.json` so consecutive cards avoid the same operation); pick the move that fits the relation, or combine two — the pick is a starting point, not a substitute for content fit.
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
- **Subject first; chrome is optional**: the subject (title / claim / encoded field) owns the visual anchor and the frame's area. Top meta rows, kickers, footers and status bars are optional chrome, not default card components — a cover or any card without them is complete. Edge closure comes from the subject, not from chrome
- **No decorative tally**: an unlabeled grid of identical blocks is a filler pattern, not a visual encoding. If a count field is genuinely the thesis, label or group its cells and declare the encoding with `data-encoding` on the container; otherwise remove it.
- **Designer test**: before shipping, ask whether a designer would deliver this visual, what one unit means, and what the viewer loses if it is removed. A script pass is not an answer to this question.
- **Chrome must earn its place**: a meta row or footer exists only when it carries non-redundant information (source, attribution, date) that appears nowhere else on the card. If deleting it loses no information, delete it
- **No chrome repetition**: a masthead, source name, section label or number appears at most once per card — never in both a top row and a footer, and never restating the title or hero
- **No slogan or style labels in chrome**: decorative signature lines (`MAKE IT BIG`, `WARM CREAM · BURNT ORANGE`, `~ REPORT ~`) are banned; chrome is not a place for voice
- **Content-only copy**: top meta rows, section markers, footers, status bars and page counters must carry real content, source or brand information, and only under the chrome rules above. Never use them for process or template labels (`TEMPLATE`, `YOUR BRAND`, `PROPORTION`, `COMPARISON`, `SEQUENCE`, `01 / 03` beat counters, empty placeholders). Real step numbers, section numbers, rankings and content sequences are allowed when they come from the material
- **Examples are deliverables**: `examples/` must read as finished cards; keep any teaching notes about relation or style in the reference docs, not in the card copy
