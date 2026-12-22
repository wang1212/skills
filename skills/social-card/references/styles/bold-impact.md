# Style pack: bold-impact

Type-as-image impact posters: Archivo Black ultra-black giant type as the protagonist — color-cycling mega lines (blue / hollow outline / black) + large solid slabs (black / blue) + green giant numbers + green chips, warm-white paper base, mono meta typography. Keynote-launcher poster body — unforgettable at a glance.

## Positioning

- Keywords: bold / heavyweight type / type-as-image / high-contrast / loud
- Boundaries against other packs:
  - **vs editorial-poster (closest skeleton; the boundary is a hard constraint)**: the two share the "editorial website" lineage, but editorial-poster **exclusively owns**: black-box reversed words, white/orange/black isomorphic triptych cards, black-white quote bands, pricing triptych, white-base thin-frame stat strip (white base, thin frame, amber values), the double-orange system. Bold-impact **exclusively owns**: hollow outlined type, color-cycling mega lines, the manifesto numbered grid, black-base work-row lists (row numbers + status chips), large-quote-mark quote cards, black-base number bands, the blue/green division of labor. editorial's skeleton components are all forbidden in bold-impact, and vice versa.
  - **vs dither (same cold blue)**: dither exclusively owns halftone dot textures + radius-0 thin printing frames + black marquees + ticket/spec-sheet grammar. Bold-impact forbids dots and forbids "thin-framed cards" as the primary language — lines exist only as **dividers** (full-width horizontal rules, grid rules); the block language is large solid slabs (black / blue).
  - **vs neo-brutalism (both high-contrast blocky)**: collage exclusively owns stacking / asymmetry / rotation / variable-width arrays; bold-impact is entirely **grid-aligned** — not one tilted block allowed.

## Palette

- `--paper: #F2F0EA` (warm-white paper base, page and white blocks; overrides the design surface #111 — #111 is block-base only)
- `--ink: #111111` (warm black: text, black blocks, black bands, mega black lines)
- `--blue: #0077BC` (blue: large slabs, buttons, title cycling words, secondary giant numbers; blue **only fills blocks and buttons**, never small-text accents)
- `--green: #009866` (green: giant numbers, checks, chip.g, kicker chip, statband's primary number color; green **only for numbers/checks/chips**, never a full-block base)
- Semantic colors (success/warning/danger) do not enter the grammar. Orange/purple are forbidden (editorial-poster / other packs' signatures).

## Component language

1. **Color-cycling mega lines** (first signature): giant title lines cycle through colors blue → hollow → black; hollow = transparent fill + `-webkit-text-stroke: 2.5px var(--ink)`; **hollow lines must be pure Latin/digit lines (Archivo Black)** — hollow ≤2 spots per card.
2. **Full-width dividers**: 2px warm-black horizontal rules structure the page (meta rows, between sections); lines divide, they never frame.
3. **Mono metaline**: 2-4 columns of meta (gray mono labels + bold values), vertical rules between columns, horizontal rule on top.
4. **kblock black slab**: black-base large block — green giant number (Archivo) + white bold title + mono body + button row (green button + mono note) + mono data line.
5. **bblock blue slab**: blue-base large block — white bold title + **green-check checklist** (mono rows, ✓ green) + mono attribution.
6. **statband black number band**: black base, 4 cells, green giant numbers (at most 1 cell swapped to blue as accent) + white mono labels, thin vertical dividers. A different species from editorial's white-base thin-frame stat strip.
7. **Manifesto numbered grid** (second signature): an N-cell grid (2px black grid rules), cell bases alternating white/blue/black; each cell: mono numbering `01 // CAPS` + bold title + mono body (+ optional data line); blue/black cells reversed.
8. **Black-base work-row list**: black band, multiple rows — mono row number + white bold title + gray mono sub (+ mono data line) + status chip right (green base / blue base / white outline), 1px white dividers between rows.
9. **Large-quote-mark quote card**: white card, thin rule frame, giant Archivo quote mark (blue or green) + bold quote + mono attribution; never editorial's full-width black-base quote band.
10. **Green chip kicker** (optional): section marker = green-base chip (mono black text `01 · CAPS`) + gray mono side note; only when it carries new information, never duplicated in a footer.
11. **Blue CTA block**: full-width blue base, white Archivo giant type (hollow + solid may mix) + white mono sub + black-base white-text button `↗`.
12. **Mono footer** (optional): a single source/attribution line (`● XXX · EST. 2026`), only when that source appears nowhere else on the card; no slogan right-hand copy (`MAKE IT BIG OR GO HOME` is forbidden). Omit on covers by default.

## Forbidden

- Green never fills a whole block; blue is never a small-text accent; statband numbers are green-led with at most 1 blue cell.
- Hollow type ≤2 spots per card, and **only on Latin and digits**; Chinese hollow type is forbidden — a 900-weight CJK glyph is built from many thick stroke contours; once the fill is transparent, all inner contours show and overlap (a "wireframe scrawl", unreadable); mega hollow lines carry English phrases or core numbers, Chinese lines use solid color only (blue/black).
- Mega lines must cycle three colors (blue → hollow → black); all-same-color is forbidden.
- Halftone/dot textures (dither); burnt orange/amber (editorial-poster); outlines ≥3px and radius > 4px are forbidden.
- Black-box reversed words are forbidden (editorial-poster exclusive) — bold-impact's title emphasis is only color cycling and hollow.
- Isomorphic triptych cards, black-white quote bands, pricing triptych, white-base thin-frame stat strips are forbidden (editorial-poster exclusive).
- Rotation/tilt/stacking are forbidden (neo-brutalism exclusive) — bold-impact is entirely grid-aligned.
- Unbounded whitespace: large blocks (kblock/bblock/ctab) must fill their interiors (giant number + title/body + checklist + buttons tiered and spread, space-evenly); all remaining material gets listed; grid-cell and list-row spacing is rhythm, not dead zone.
- Chrome rules: kicker and footer are optional; never repeat masthead/source/section label across top and bottom rows; never use slogans or style labels as footer copy.

## Font stack

- display (mega / giant numbers / bold titles): `"Archivo Black", "Noto Sans SC", sans-serif` (Archivo Black is a single 400 weight with a 900 look; Chinese falls back to Noto 900)
- body (short body lines): `"JetBrains Mono", "Noto Sans SC", monospace` (mono-led, short lines, tightly set)
- mono (meta/label/chip/buttons/footer): `"JetBrains Mono", "Noto Sans SC", monospace`

## Type scale

Follow the global readability floor (`references/composition-grammar.md` §2): body ≥ 3.2% of card width, note/label ≥ 2.6%, title 6–10%, hero number ≥ 12%. On this style:

- Mega type: 8–14% of card width (Archivo Black); CTA mega type: 7–10%
- Giant numbers: 8–18%
- Bold titles (in-block / in-row): 4–6%; grid titles: 4–5%
- Mono body: ≥ 3.2%; label/chip: ≥ 2.6%

## Composition grammar

- **Type-as-image, grid-aligned only** (no tilt, no stacking): mega lines cycle blue → hollow → black; 2px full-width dividers structure the card
- **Large solid slabs (black / blue) carry the encoded relation**: proportion = filled bar/field, comparison = opposed pair, sequence = work-row list or numbered grid cells
- **Green giant numbers + green chips** are the data layer; blue fills blocks only, green never fills a block
- **One dominant carrier per card** — mega-type banner, opposed slabs, manifesto grid, work-row list or CTA slab — not a mix of all
- **Variation axes**: carrier (mega lines / slab pair / grid / work rows), focal element (mega type / giant number / quote), divider rhythm, line color order

## Density

Mid-high. The keynote is "an editorial desk that shouts": giant type owns the page, block faces alternate, dense mono small text as substrate; example workbenches must place the material's full number and narrative layers into the layout, leaving no unbounded whitespace inside blocks.
