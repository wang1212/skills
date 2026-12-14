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
3. **Kicker marker**: `– CAPS LABEL –` (mono, dashes on both ends) opens a section, followed by the large title (with orange word / black-box word), with a mono side note at the line's right end (e.g. `FEATURED · 03`, `24 STEPS`).
4. **Isomorphic triptych cards** (second signature): three isomorphic cards, three bases — white card (thin frame) / burnt-orange card reversed / black card reversed; mono numbering in the card head (`POSTER 01`), large card name, mono small body; all-white card groups are forbidden.
5. **Stat strip**: one row of 4 cells, separated by thin black frames (adjacent-cell borders), each cell a gray mono label + large value (amber or warm black).
6. **Step card**: 01-04 large amber numbers (Chakra) + warm-black title + mono body, white base with thin frame.
7. **Black-white quote band**: full-width black-base reversed quote, quote keywords in burnt orange, mono attribution at the bottom (`— XXX · YYYY`).
8. **Pricing triptych**: three columns — white card / burnt-orange card reversed (middle protrudes, slightly taller) / black card reversed; mono tier name + mono unit note in the card head, large price tag (amber or reversed), ☑ checklist, black/orange solid buttons.
9. **FAQ**: mono numbering `Q/01` (amber) + warm-black bold question + gray mono answer, thin dividers between rows.
10. **Black CTA slab**: black-base reversed large title (amber word) + mono sub + burnt-orange solid button (mono copy).
11. **Solid buttons**: square, burnt-orange or warm-black base, reversed mono copy; no ghost buttons (poster grammar has no outlined buttons).
12. **Mono footer**: `© 2026 XXX · YYY` left, `WARM CREAM · BURNT ORANGE` right.

## Forbidden

- Blue/purple/green cool colors (dither signature); halftone/dot textures (dither signature).
- Outlines ≥3px (storybook signature); radius > 4px (posters are print square).
- Amber never fills a whole block (full-block bases are burnt orange and warm black only); burnt orange is never a small-text accent color (small-text accents use amber).
- Triptych cards must be isomorphic with three colors; making the triptych all-white or all-black is forbidden.
- ≤2 black-box reversed words per title; pressing the entire title into a black block is forbidden.
- Unbounded whitespace: any 1fr-tall large block (slabs, cards, quote bands) must fill its interior (space-evenly / tiered content spread); all remaining material gets listed — faking composition with whitespace is forbidden.

## Font stack

- display (large titles / card names / big numbers): `Chakra Petch, "Noto Sans SC", sans-serif` (700/900) — geometric editorial face
- body (narrative): `"JetBrains Mono", "Noto Sans SC", monospace` (mono-led, as in the reference) + Noto 400 for Chinese narrative
- mono (kicker/label/numbering/buttons/footer): `"JetBrains Mono", "Noto Sans SC", monospace` (400/500/700, caps + letter-spacing)

## Type-size reference

- Giant word/number (reversed core number inside a color block): 180-280
- Large title: 60-96 (2.35); 52-64 (1:1/3:4); 44-52 (9:16)
- Card name / step title: 36-46
- Mono body: 18-21; kicker/label: 16-19
- Stat value / price tag: 44-64

## Layout language (one editorial organization per ratio)

- **2.35 cover banner**: top mono meta band (`– STUDIO – EST. 20XX –` left, masthead right) → left title cluster (black-box word + amber word two-color accent + mono sub + two solid buttons) / right burnt-orange slab (**reversed core giant number** + bottom mono strip — slab content must carry information; meaningless decorative letters are forbidden) → 4-cell stat strip.
- **16:9 triptych selection**: kicker (`– SELECTION –` + side note `FEATURED · 03`) + large title → isomorphic triptych (three judgments, white/orange/black) → black-white quote band.
- **1:1 steps page**: kicker (`– PROCESS –` + side note) + large title → 01-04 step cards ×4 (1fr, every remaining judgment listed) → stat strip → black-white quote band.
- **3:4 pricing triptych**: kicker (`– PRICING –`) + large title → pricing triptych (white/orange/black, middle orange protrudes, 1fr) → FAQ ×3 (real Q&A) → mono footer.
- **9:16 closing CTA**: kicker + large title → black CTA slab (1fr: reversed large title with amber word + mono sub + orange button + mono data row) → triptych mini-cards stacked (white/orange/black isomorphic closing) → mono footer.
- **1.91:1 cover banner** (2400×1260, **2.35 variant**): meta band → left title cluster (black-box word + amber word + mono sub + two solid buttons) / right burnt-orange slab (reversed core giant number, +8% taller) → 4-cell stat strip.
- **2:1 triptych selection** (2400×1200, **16:9 variant**): kicker + side note + large title → isomorphic triptych (three judgments, white/orange/black) → black-white quote band.
- **5:6 steps page** (1440×1728, **squat**): kicker + large title → 01-04 step cards in a 2×2 grid (1fr) → stat strip.
- **4:5 pricing triptych** (2160×2700, **3:4 variant**): kicker + large title → pricing trio (1fr, middle orange protrudes) → FAQ ×2 → mono footer.
- **2:3 steps + stats** (2000×3000, **3:4 variant**): kicker + large title → 01-04 step cards 2×2 (1fr, taller cards) → stat strip → black-white quote band.

## Density

Mid-high. The reference's keynote is a "magazine website": dense but orderly information, mono small text as substrate, large type blocks as emphasis; example workbenches must place the material's full number layer and narrative layer into the layout, leaving no unbounded whitespace.
