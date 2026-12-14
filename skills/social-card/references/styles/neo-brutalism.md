# neo-brutalism

Neo-brutalism: thick borders, vivid clash colors, hard offset shadows with zero blur. Density comes from blocks — borders carry boundaries, blocks stretch to fill their zone, all four canvas edges are closed by elements; whitespace exists only inside block padding. Bare base-color voids are a violation in this style.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| bg | #FBFBF9 | Canvas base (warm white) |
| ink | #1C293C | Borders, primary text, hard shadows, bottom bars |
| primary | #FDC800 | Yellow: chips, title underlays, data-block bases (with ink text) |
| secondary | #432DD7 | Purple: data-block bases (white text), keyword highlights |
| surface | #FFFFFF | Neutral info block (one notch brighter than the warm-white base) |
| teal | #2DD4BF | Teal: clash color no.3 — secondary data blocks (ink text), new signals |
| pink | #F43F5E | Pink: clash color no.4 — decline/warning semantic blocks (white text) |

## Component language

- **Thick-border blocks**: 3-4px solid `ink` border + 4-8px radius + **hard shadow with zero blur** (`box-shadow: Npx Npx 0 ink`, N ≈ border width × 2.5, thicker on bigger canvases); all content lives inside blocks
- **Clash-color system**: the yellow/purple/teal/pink four-color clash is this style's signature — block bases rotate through four colors, adjacent blocks differ, at least three colors per card; semantic mapping: yellow = primary accent + title underlay, purple = primary data block (white text), teal = secondary data / new signals (ink text), pink = decline/warning (white text); white blocks are neutral info blocks. Adjacent clash blocks are this style's signature density unit
- **Mono labels**: JetBrains Mono caps + 0.14em letter-spacing, as in-block labels or yellow chips (chips may rotate ±1-2deg)
- **Keyword highlight**: `em` inline purple-base white text inside titles (padding 0 0.2em, radius 6)
- **Full-bleed bars**: top/bottom full-width bars (yellow-base mono or ink-base white text) close both edges
- **Stickers**: chips and small label blocks may rotate slightly (±1-3deg); large blocks never rotate

## Forbidden

- Blurred shadows (non-zero third box-shadow value), gradients, glow, noise
- Radius > 8px, hairline dividers (<2px) — this style uses borders only
- Mid-gray text on warm-white base (body is always ink; in-block notes may use rgba(28,41,60,0.72))
- Large-block rotation > 3deg
- Only two clash colors on a card — the clash is the signature; two colors means it wasn't done
- Bare text areas larger than one block's area (everything must be in blocks)

## Font stack

| Role | Fonts |
| --- | --- |
| display CJK | Noto Sans SC 900 (titles) / 700 (notes) |
| display Latin/numbers | Inter 800/900 (numbers, English accents) |
| mono | JetBrains Mono 400/700 (labels, meta, footbar) |

## Type-size reference (canvas level)

| Element | Range |
| --- | --- |
| Giant number | 170-260px |
| Large title | 56-120px (scales with canvas width) |
| In-block number | 72-160px |
| Note | 24-30px |
| Mono label | 22-26px |

## Layout language (per ratio)

- Ultra-wide 2.35:1 (**collage manifesto**): top yellow marquee bar + left title cluster (chip + purple-highlighted title + scattered white chips, each slightly tilted) / right stacked block group: purple block at -1.5° + yellow sticker overlapping at 2° + pink block (indented + 1.2°) with negative-margin overlap → bottom ink bar
- Landscape 16:9 (**asymmetric hero slab**): left full-height giant yellow block (hero number 235px, tilted -1°) / right column space-between: title cluster + purple block (right-indented, 1.2°) + overlapping yellow sticker + white block (-0.8°) → bottom ink bar; reject equal horizontal rows
- Square 1:1 (**diagonal clash**): head zone (chip + title / yellow sticker right) → diagonal block group: giant purple block (78% wide, -1.2°, sticker inside) → pink block (74% wide, negative margin overlapping the purple block's lower right, -1.6°) → three white chips right-aligned scattered → bottom ink bar
- Portrait 3:4 (**variable-width block array**): head zone → full-width yellow block → two unequal-width blocks (purple 1.08fr / pink 0.92fr) → full-width ink action-list block (1fr, yellow numbers + white items, row rules, space-evenly) → bottom ink bar (items already live on blocks; the bar keeps only the moat line)
- Portrait 9:16 (**stepped color bands**): head zone → giant purple number block (sticker with negative-margin overlap at its base) → three right-stepped bars (pink 100% / teal -56px at 0.8° / white -116px) → bottom ink bar
- Collage discipline: the block organization must differ per ratio (stacking / hero slab / diagonal / variable-width / stepped); equal grids are banned as the whole-card skeleton; slight tilt goes only to stickers and a few blocks (within ±2°), title zones stay upright for readability
- Ultra-wide 1.91:1 (2400×1260, **collage manifesto · variant**): top yellow marquee → left title cluster (chip + purple-highlighted title) / right stacked purple + pink blocks (each +8% taller than 2.35) → bottom ink bar
- Ultra-wide 2:1 (2400×1200, **asymmetric hero · variant**): left giant yellow slab (hero number) / right stack: purple block + white block → bottom ink bar
- Portrait 5:6 (1440×1728, **diagonal clash · squat**): head zone → giant purple block → pink block with negative-margin overlap → white chips row → bottom ink bar
- Portrait 4:5 (2160×2700, **variable-width array · variant**): head zone → full-width yellow block → purple/pink unequal pair → ink action-list block (1fr) → bottom ink bar
- Portrait 2:3 (2000×3000, **stepped bands · variant**): head zone → giant purple block (sticker overlap at base) → 3 right-stepped bars → bottom ink bar

## Density tier

- All registers: **high** — bordered blocks absorb density; information-heavy material (report explainers, lists, comparisons) is this style's home field. When in-block content is thin, add mono note lines; empty blocks are not allowed
