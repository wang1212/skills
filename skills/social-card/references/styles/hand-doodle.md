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

## Font stack

| Role | Fonts |
| --- | --- |
| display | Delius Swash Caps 400 (Latin titles/giant numbers) + Long Cang 400 (Chinese titles/quotes) |
| annotate | Long Cang (Chinese handwritten annotations) |
| body | Noto Sans SC 400/500/700 (body and notes) |
| mono | JetBrains Mono 400/700 (key labels, date lines, caps) |
| In-card default chain | `"Delius Swash Caps", "Long Cang", cursive` — Latin and numbers auto-handwritten, Chinese falls to Long Cang; body explicitly declares Noto Sans SC |

## Type-size reference (canvas level)

| Element | Range |
| --- | --- |
| Giant number | 180-260px (Delius, deep navy or blue) |
| Large title | 72-110px (Long Cang) |
| Block number | 80-140px |
| Quote | 40-52px (Long Cang) |
| Row main line | 28-34px (Noto 700) |
| Note | 22-26px |
| Annotation | 24-32px (Long Cang) |
| Key caps | 16-22px (JetBrains Mono) |

## Layout language (per ratio)

- Ultra-wide 2.35:1 (**note-page banner**): left column: tag pill → Long Cang large title (highlighted keyword) + handwritten annotation (arrow pointing at the title) → 3 highlighted data rows (mono key + highlighted value + note); right column: sticky note (tape + pin + giant number) overlapping a white card (slightly tilted) → bottom dark pill band (three actions + total)
- Landscape 16:9 (**index-card wall**): header left title cluster (tag + highlighted title + handwritten arrow) → three index cards in a row (white card + tape + colored round number + big number + note, alternating slight tilts) → bottom yellow sticky strip (`#` title + three actions ☑×3 in a row + total)
- Square 1:1 (**notebook page**): left-edge dashed binding rail (vertical caps + small handwriting) runs the full height → main column: date row → highlighted title → 3 note rows (key + big value + note, dashed dividers, 1fr splits) → large sticky note (quote + tape + pin, annotation arrow alongside) → pill action band
- Portrait 3:4 (**review deck**): head (tag + highlighted title + handwritten annotation) → 3 review cards stacked (white card + tape + colored round number + main + sub, space-evenly, alternating tilts) → highlighted quote row → pill band
- Portrait 9:16 (**journal page**): date row (pill right) → highlighted title + annotation → hand-drawn double-line big circle around the giant number (hero, 1fr) → 3 white-card data rows (alternating tilts) → sticky-note quote → pill three actions → handwritten footer line
- Ultra-wide 1.91:1 (2400×1260, **note-page banner · variant**): left column: tag pill → Long Cang large title (highlighted keyword) + annotation → 3 highlighted data rows; right column: sticky note (tape + pin + giant number) overlapping a white card → bottom pill band (type +6-8% vs 2.35)
- Ultra-wide 2:1 (2400×1200, **index-card wall · variant**): header title cluster → 3 index cards in a row (tape + colored round number + big number + note) → bottom yellow sticky strip (three actions ☑×3 + total)
- Portrait 5:6 (1440×1728, **notebook page · squat**): binding rail → date row → highlighted title → 2 note rows (1fr splits) → sticky-note quote → pill band
- Portrait 4:5 (2160×2700, **review deck · variant**): head (tag + highlighted title + annotation) → 3 review cards stacked (1fr, alternating tilts) → highlighted quote row → pill band
- Portrait 2:3 (2000×3000, **journal page · variant**): date row → highlighted title + annotation → circled giant hero (1fr) → 3 white-card data rows → sticky-note quote → pill actions → handwritten footer

## Density tier

- All registers: **mid** — sticky notes, white cards, annotations are both decorative and informational; row-based zones keep no 1fr gaps; fill gaps with annotations and real data (see the "every remaining metric listed" discipline)
