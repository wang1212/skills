# Style pack: editorial-poster

Graphic editorial-poster aesthetics: like the website of an independent poster magazine — warm cream paper base, burnt-orange slabs + amber accent words, black-box reversed keywords, mono editorial typography (kicker markers + side notes + mono body), white/orange/black isomorphic triptych cards.

## Positioning

- Keywords: editorial poster / print magazine / warm cream / burnt orange / mono editorial
- One-line boundary against other packs: warm cream + double orange (burnt slabs, amber words) + black-box reversed words + mono editorial typography — not cold printing (dither: blue + halftone dots, forbidden), not a picture book (storybook: chunky outlines, rounded candy colors, forbidden), not a terminal (mono-geek: full-card terminal grammar, forbidden).

## Palette

- `--paper: #EFE9DC` (warm cream paper base, page and card bases; overrides the design surface white — white only as one triptych member and the step-card base)
- `--ink: #1C1714` (warm black: text / black blocks / black cards / quote bands / CTA slab)
- `--burnt: #C55221` (burnt orange, the only "full-block base" color: large slabs, reversed cards, solid buttons, reversed card faces)
- `--amber: #CC8800` (amber, the only "accent" color: title accent words, big numbers, stat values, numbering)
- Semantic colors (success/warning/danger) do not enter the poster grammar; express state semantics through burnt/amber instead.
- Blue/purple/green cool colors are forbidden (cold signatures belong to dither).

## Component language

1. **Black-box reversed word** (first signature): a title keyword pressed onto a black block, white text (`background:var(--ink); color:var(--paper); padding:0 .2em`); ≤2 per title.
2. **Amber accent word**: another keyword in the title set directly in amber; sharing a title with the black-box word creates the "two-color accent" rhythm.
3. **Kicker marker** (optional): `– CAPS LABEL –` (mono, dashes on both ends) opens a section when it adds section context not already in the title; the mono side note at the line's right end must carry new information (e.g. `FEATURED · 03`, `24 STEPS`), never repeat the source shown elsewhere. Skip the kicker on covers unless the masthead/series name is essential.
4. **Isomorphic triptych cards** (second signature): three isomorphic cards, three bases — white card (thin frame) / burnt-orange card reversed / black card reversed; mono numbering in the card head (`POSTER 01`), large card name, mono small body; all-white card groups are forbidden.
5. **Stat strip**: one row of 4 cells, separated by thin black frames (adjacent-cell borders), each cell a gray mono label + large value (amber or warm black).
6. **Step card**: 01-04 large amber numbers (Chakra) + warm-black title + mono body, white base with thin frame.
7. **Black-white quote band**: full-width black-base reversed quote, quote keywords in burnt orange, mono attribution at the bottom (`— XXX · YYYY`).
8. **Pricing triptych**: three columns — white card / burnt-orange card reversed (middle protrudes, slightly taller) / black card reversed; mono tier name + mono unit note in the card head, large price tag (amber or reversed), ☑ checklist, black/orange solid buttons.
9. **FAQ**: mono numbering `Q/01` (amber) + warm-black bold question + gray mono answer, thin dividers between rows.
10. **Black CTA slab**: black-base reversed large title (amber word) + mono sub + burnt-orange solid button (mono copy).
11. **Solid buttons**: square, burnt-orange or warm-black base, reversed mono copy; no ghost buttons (poster grammar has no outlined buttons).
12. **Mono footer** (optional): a single source/attribution line (`© 2026 XXX · YYY`), only when that source appears nowhere else on the card; never repeat the kicker/masthead, never add style labels (`WARM CREAM · BURNT ORANGE` is forbidden). Omit on covers by default.

## Forbidden

- Blue/purple/green cool colors (dither signature); halftone/dot textures (dither signature).
- Outlines ≥3px (storybook signature); radius > 4px (posters are print square).
- Amber never fills a whole block (full-block bases are burnt orange and warm black only); burnt orange is never a small-text accent color (small-text accents use amber).
- Triptych cards must be isomorphic with three colors; making the triptych all-white or all-black is forbidden.
- ≤2 black-box reversed words per title; pressing the entire title into a black block is forbidden.
- Unbounded whitespace: any 1fr-tall large block (slabs, cards, quote bands) must fill its interior (space-evenly / tiered content spread); all remaining material gets listed — faking composition with whitespace is forbidden.
- Unlabeled repeated block grids used as filler or total badges; a count field is allowed only when count/proportion is the thesis and its cells are labeled, grouped, or covered by a legend (declare `data-encoding` on the container).
- Chrome rules: kicker and footer are optional; never repeat masthead/source/section label across top and bottom rows; never use style labels or slogans as footer copy.

## Font stack

- display (large titles / card names / big numbers): `Chakra Petch, "Noto Sans SC", sans-serif` (700/900) — geometric editorial face
- body (narrative): `"JetBrains Mono", "Noto Sans SC", monospace` (mono-led) + Noto 400 for Chinese narrative
- mono (kicker/label/numbering/buttons/footer): `"JetBrains Mono", "Noto Sans SC", monospace` (400/500/700, caps + letter-spacing)

## Type scale

Follow the global readability floor (`references/composition-grammar.md` §2): body ≥ 3.2% of card width, note/label ≥ 2.6%, title 6–10%, hero number ≥ 12%. On this style:

- Giant word/number: 12–19% of card width (Chakra Petch)
- Large title: 6–10%
- Card name / step title: 5–7%
- Mono body: ≥ 3.2%; kicker/label: ≥ 2.6%
- Stat value / price tag: 5–8%

## Composition grammar

- **Warm cream paper**; burnt-orange slabs and black blocks are the heavy carriers; amber is the only accent color (never a full-block base)
- **Title rhythm**: black-box reversed keyword + amber accent word (≤ 2 black-box words per title); a kicker marker with a mono side note may open the card only when it carries new information (see component 3)
- **Isomorphic triptych cards** (white / orange / black) only when the content is genuinely three parallel items; a stat strip, black quote band, step cards or a black CTA slab carry other relations
- **The encoded relation** (proportion field, comparison pair, sequence steps) is drawn in the largest block — a burnt-orange slab or black band — and fills its interior (space-evenly / tiered spread)
- **Variation axes**: focal element (reversed giant number slab / triptych / quote band / step cards), title position (left cluster / full-width), column structure (two-column / full-width stack), band placement

## Density

Mid-high. The keynote is a "magazine website": dense but orderly information, mono small text as substrate, large type blocks as emphasis; example workbenches must place the material's full number layer and narrative layer into the layout, leaving no unbounded whitespace.
