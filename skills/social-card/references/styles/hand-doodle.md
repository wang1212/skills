# hand-doodle

Hand-doodle: "notebook annotations" on grid paper. The signature is **highlighting** — marker-yellow highlights, handwritten annotation arrows, sticky notes. The temperament comes from "a person who takes study notes seriously", not children's doodling: body text and data notes still use the workhorse upright face; handwriting appears only at the title and annotation layers.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| surface | #FFFFFF | Paper base (with blue grid lines underneath) |
| ink | #263D5B | Deep navy: titles, borders, numbers, dark pills — the only "hard" color |
| blue | #49B6E5 | Primary accent: section-marker pills, colored round numbers, hand-drawn circles, solid pills |
| marker | #FFE066 | Marker-yellow highlight (**first signature**, 1-3 spots per card) |
| note | #FFF6BF | Sticky-note base |
| paste | rgba(255,224,102,0.75) | Tape color (diagonal tape strips on notes/white cards) |
| red | #DC2626 | Handwritten annotations, push pins (danger reused) |
| green | #16A34A | Checkbox ✓, round numbers (success reused) |
| pastel | #FFF6BF / #DCFCE7 / #DBEAFE / #FFE4E6 | Four pastel data-block colors (yellow/green/blue/pink) |
| grid | rgba(73,182,229,0.13) | Blue grid lines (≤0.14; overpowering the page ruins it) |
| shadow | rgba(38,61,91,0.12) | Light shadow (far lighter than neo-brutalism — "paper floating on a desk", not "blocks hitting a wall") |

## Component language

- **Marker highlight** (first signature): a `#FFE066` diagonal-gradient underlay behind keywords (`linear-gradient(104deg, transparent 3%, #FFE066 7%, #FFE066 93%, transparent 97%)`, `box-decoration-break: clone`), **1-3 spots per card** — a highlight IS the primary information level
- **Handwritten annotation** (second signature): Long Cang small text in red/blue + hand-drawn SVG arrows/circles, only for wayfinding, commentary, supplementary judgments — **never carries standalone data**
- **Sticky note**: a `#FFF6BF` rounded block + top tape strip + red push-pin dot, carrying a quote or a giant number; may tilt slightly
- **White card**: white base, 2px `#263D5B`, **asymmetric radii** (`14px 10px 16px 8px / 10px 16px 8px 14px`) + light shadow — data blocks, index cards, review cards
- **Corner tag pill**: a small pill overlapping a white card's corner (yellow base / white base)
- **Checkbox row**: hand-drawn box + green ✓ — the standard form for the three actions
- **Dashed dividers**: 2px dashed rgba(38,61,91,0.35) — dividers between note rows
- **Colored round number**: solid colored circle (blue/red/green) with white number — review-card / step numbering
- **Pastel data block**: four-color rounded block + big number + small note — stat strips
- **Pill**: solid blue or dark ink reversed pill, ≤1 group per card, action-pointing only
- **Grid-paper base**: underlays the whole card — the card IS a notebook page

## Forbidden

- Personality handwriting fonts (Delius Swash Caps / Long Cang) on body text and data notes — body and subnote are always Noto Sans SC; handwriting goes only on titles, annotations, quotes
- Perfect geometric skeletons: right-angle rectangles + evenly-spaced grid arrays — asymmetric radii, ±2° tilts (only for sticky notes / white cards / annotations / index cards; title zones stay upright for readability), hand-drawn SVG instead of geometric lines
- More than 3 highlights per card, more than 2 hand-drawn arrows per card (beyond that the "highlighting" hierarchy collapses)
- Grid opacity > 0.14; never swap the grid paper for another texture
- Downgrading hand-drawn into "random doodling": annotations must be real judgments, sticky notes must carry real information — **every decorative element is an information element**
- Unbounded whitespace (same global single-frame dead-zone red line): fill gaps first with annotations, sticky notes, real data rows; never fabricate rows
- Chrome rules: no decorative header/footer rows; source pills and key caps are optional and carry new information only — never repeat the masthead/source or use them as pure decoration

## Font stack

| Role | Fonts |
| --- | --- |
| display | Delius Swash Caps 400 (Latin titles/giant numbers) + Long Cang 400 (Chinese titles/quotes) |
| annotate | Long Cang (Chinese handwritten annotations) |
| body | Noto Sans SC 400/500/700 (body and notes) |
| mono | JetBrains Mono 400/700 (key labels, date lines, caps) |
| In-card default chain | `"Delius Swash Caps", "Long Cang", cursive` — Latin and numbers auto-handwritten, Chinese falls to Long Cang; body explicitly declares Noto Sans SC |

## Type scale

Follow the global readability floor (`references/composition-grammar.md` §2): body ≥ 3.2% of card width, note/label ≥ 2.6%, title 6–10%, hero number ≥ 12%. On this style:

- Giant number: 12–18% of card width (Delius)
- Large title: 7–11% (Long Cang)
- Block number: 8–13%
- Quote: ≥ 4% (Long Cang)
- Row main line: ≥ 3.2% (Noto 700); note: ≥ 2.6%
- Annotation: ≥ 2.6% (Long Cang); key caps: ≥ 2.6% (JetBrains Mono)

## Composition grammar

- **Grid-paper page**: the card is a notebook page; information lives on white cards, sticky notes, highlighted rows and pastel data blocks
- **The anchor is a sticky note or a circled giant number**; the marker highlight marks the key word/number; hand-drawn arrows only point at real content (annotation never carries standalone data)
- **Cards and notes may tilt** within ±2° and use asymmetric radii; title zones stay upright
- **Variation axes**: focal element (sticky note / circled giant number / card stack), layout (single column / two-column card wall / left binding rail), annotation direction
- Every element is an information element — no decorative doodling

## Density tier

- All registers: **mid** — sticky notes, white cards, annotations are both decorative and informational; row-based zones keep no 1fr gaps; fill gaps with annotations and real data (see the "every remaining metric listed" discipline)
