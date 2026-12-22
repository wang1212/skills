# neo-brutalism

Neo-brutalism: thick borders, vivid clash colors, hard offset shadows with zero blur. Density comes from blocks — borders carry boundaries, blocks stretch to fill their zone, all four card edges are closed by elements; whitespace exists only inside block padding. Bare base-color voids are a violation in this style.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| bg | #FBFBF9 | Card base (warm white) |
| ink | #1C293C | Borders, primary text, hard shadows, bottom bars |
| primary | #FDC800 | Yellow: chips, title underlays, data-block bases (with ink text) |
| secondary | #432DD7 | Purple: data-block bases (white text), keyword highlights |
| surface | #FFFFFF | Neutral info block (one notch brighter than the warm-white base) |
| teal | #2DD4BF | Teal: clash color no.3 — secondary data blocks (ink text), new signals |
| pink | #F43F5E | Pink: clash color no.4 — decline/warning semantic blocks (white text) |

## Component language

- **Thick-border blocks**: 3-4px solid `ink` border + 4-8px radius + **hard shadow with zero blur** (`box-shadow: Npx Npx 0 ink`, N ≈ border width × 2.5, thicker on bigger cards); all content lives inside blocks
- **Clash-color system**: the yellow/purple/teal/pink four-color clash is this style's signature — block bases rotate through four colors, adjacent blocks differ, at least three colors per card; semantic mapping: yellow = primary accent + title underlay, purple = primary data block (white text), teal = secondary data / new signals (ink text), pink = decline/warning (white text); white blocks are neutral info blocks. Adjacent clash blocks are this style's signature density unit
- **Mono labels**: JetBrains Mono caps + 0.14em letter-spacing, as in-block labels or yellow chips (chips may rotate ±1-2deg)
- **Keyword highlight**: `em` inline purple-base white text inside titles (padding 0 0.2em, radius 6)
- **Full-bleed bars** (optional): top/bottom full-width bars (yellow-base mono or ink-base white text) carry real content or source information; never repeat the same source/label across top and bottom rows, and never add a bar just to close an edge
- **Stickers**: chips and small label blocks may rotate slightly (±1-3deg); large blocks never rotate

## Forbidden

- Blurred shadows (non-zero third box-shadow value), gradients, glow, noise
- Radius > 8px, hairline dividers (<2px) — this style uses borders only
- Mid-gray text on warm-white base (body is always ink; in-block notes may use rgba(28,41,60,0.72))
- Large-block rotation > 3deg
- Only two clash colors on a card — the clash is the signature; a card with two colors is incomplete
- Bare text areas larger than one block's area (everything must be in blocks)
- Chrome rules: full-bleed bars are optional; never repeat masthead/source/section label across top and bottom bars; no slogan or decorative bars

## Font stack

| Role | Fonts |
| --- | --- |
| display CJK | Noto Sans SC 900 (titles) / 700 (notes) |
| display Latin/numbers | Inter 800/900 (numbers, English accents) |
| mono | JetBrains Mono 400/700 (labels, meta, footbar) |

## Type scale

Follow the global readability floor (`references/composition-grammar.md` §2): body ≥ 3.2% of card width, note/label ≥ 2.6%, title 6–10%, hero number ≥ 12%. On this style:

- Hero number: 12–18% of card width (Inter 900)
- Title: 6–10% (Noto Sans SC 900)
- In-block number: 8–14%
- Note: ≥ 2.6%; mono label: ≥ 2.6% — labels are information, not decoration

## Composition grammar

- **Blocks are the unit**: every piece of content lives inside a thick-border clash-color block with a hard offset shadow; bare text outside blocks is banned
- **The largest block carries the visual anchor** — the encoded relation (proportion field, comparison pair, sequence steps, count grid) — and is sized by content weight, never by an equal grid
- **Collage moves**: blocks may overlap with negative margins and tilt within ±2° (stickers ±3°); optional full-bleed bars close the top and/or bottom edge only when they carry real content/source
- **Color rotates** through yellow / purple / teal / pink with the semantic mapping fixed (yellow = accent, purple = primary data, teal = secondary, pink = decline/warning); adjacent blocks differ, at least three colors per card
- **Variation axes**: block count (2–5), focal block position (corner / edge / center), overlap direction, tilt sign, band placement
- Equal grids are banned as the whole-card skeleton — a grid is allowed only when the relation itself is a count or a set of equal parallel items

## Density tier

- All registers: **high** — bordered blocks absorb density; information-heavy material (report explainers, lists, comparisons) is this style's home field. When in-block content is thin, add mono note lines; empty blocks are not allowed
