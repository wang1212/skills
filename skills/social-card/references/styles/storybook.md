# storybook

Storybook: "a printed picture-book page" on cream paper. The signature is **storybook grid panels** — color-cap cards (solid-color upper cap + white lower zone), chunky ink outlines, black-base white-text highlight chips, centered section markers. The temperament comes from "the picture book you open every night before sleep": orderly, warm, printed — **not a journal** (tilts, tape, handwritten annotations are hand-doodle's language; all forbidden here).

## Palette

| Token | Value | Use |
| --- | --- | --- |
| surface | #FFE9CE | Cream canvas base (DESIGN secondary) |
| card | #FFFFFF | White card face |
| ink | #222222 | Chunky outlines, titles, chips, numbers (DESIGN primary) |
| teal | #2FA47C | Candy primary: color caps, section-marker pills, buttons |
| orange | #F4643C | Candy: color cap, CTA button |
| pink | #F585A8 | Candy: color cap |
| purple | #7C5CC4 | Candy accent: round numbers, color cap (sparse) |
| softshadow | rgba(34,34,34,0.15) | Card offset solid shadow (a printed floating feel, lighter and smaller than neo-brutalism) |
| note | rgba(34,34,34,0.68) | Note-text gray |

## Component language

- **Color-cap card** (first signature): white card, 3px ink outline + 18px radius + light solid offset shadow; upper half is a solid color cap (teal/orange/pink/purple, containing a white-ring number badge + caps label), lower half is a white zone (big number + note)
- **Black-base white-text chip** (second signature): title keywords as black-base white-text rounded chips (`border-radius: 12px`) — picture-book book-title emphasis; **1-2 spots per card**
- **Teal section-marker pill**: section labels (teal/orange solid pills, white caps) — one "chapter name" per ratio
- **Ring number badge**: white-base badge with 3px ink ring, Cossette digits — inside color caps; itinerary rows use solid colored round numbers
- **Dashed dividers**: 3px dashed rgba(34,34,34,0.25) — chapter dividers inside itinerary cards
- **Cream CTA block**: cream-base block with 3px ink outline and 24px radius, the picture-book "tonight's story" closing slot — quote / three actions + pill buttons
- **White wcard**: white-base block with 3px ink outline, 16px radius — itinerary rows, stat blocks
- **Stat strip**: white cards ×4 (big number + caps microlabel below)
- **Italic wave footer**: `~ OPENROUTER · STATE OF AI 2026 ~` in teal, the closing signature line
- **Centered section marker + centered title**: the composition axis of a picture-book chapter page (distinct from other styles' left-aligned axis)

## Forbidden

- Confusing with hand-doodle: **no** grid-paper base, handwriting fonts (Long Cang/Delius), marker diagonal-sweep highlights, annotation arrows, tape, push pins, asymmetric radii, tilted elements — this style is "a printed picture book", everything is orderly
- Outlines < 3px or outline-less cards (picture-book cards always carry the chunky ink outline)
- More than 3 candy cap colors per screen (teal/orange/pink primary, purple accent only)
- More than 2 highlight chips per card; chips carry keywords, never whole sentences
- Fake UI buttons (a button must carry real information: an action name, data — or just leave it out)
- Unbounded whitespace (same global single-frame dead-zone red line): color-cap cards, CTA blocks, itinerary rows are the fill elements; never fabricate data

## Font stack

| Role | Fonts |
| --- | --- |
| display CJK titles | ZCOOL KuaiLe 400 (rounded picture-book face, title level only) |
| display Latin/numbers | Cossette Texte 400 |
| body | Noto Sans SC 400/500/700 |
| mono | JetBrains Mono 400/700 (caps labels, itinerary numbers, footer) |
| In-card default chain | `"Cossette Texte", "Noto Sans SC", sans-serif`; Chinese titles explicitly declare ZCOOL KuaiLe |

## Type-size reference (canvas level)

| Element | Range |
| --- | --- |
| Giant number | 160-240px (Cossette) |
| Large title | 56-96px (ZCOOL KuaiLe) |
| Block number | 72-110px |
| Row main line | 26-32px (Noto 700) |
| Note | 20-24px |
| Caps label | 16-20px (JetBrains Mono) |
| CTA line | 26-32px (ZCOOL KuaiLe) |

## Layout language (per ratio)

- Ultra-wide 2.35:1 (**cover banner page**): left: teal section marker + large title (black chip highlight) + lead line + three-action pill row; right: two color-cap cards stacked (teal 79% / pink -84%, white-ring numbers) → italic wave footer
- Landscape 16:9 (**three-panel story page**): centered section marker + centered title (chip) + subline → three color-cap cards in a row (teal/pink/orange, ring number badges) → cream CTA block (tonight's story = quote + total)
- Square 1:1 (**collection page**): centered section marker + title + subline → color-cap cards 2×2 (79 / 3.13Q / -84% / 82%, four colors) → cream CTA block
- Portrait 3:4 (**itinerary page**): centered section marker + title → large itinerary white card (`STORY #001` head + dashed chapters + 4 colored-round-number entries) → stat strip ×4 → cream CTA
- Portrait 9:16 (**bedtime story page**): centered section marker + title → color-cap giant-number card (teal cap hero, 1fr) → three white-card itinerary rows (colored round numbers) → cream CTA (three actions) → wave footer
- Ultra-wide 1.91:1 (2400×1260, **cover banner · variant**): left: teal section marker + large title (black chip highlight) + lead line + pill row; right: two color-cap cards stacked (type +6-8% vs 2.35) → wave footer
- Ultra-wide 2:1 (2400×1200, **three-panel story · variant**): centered marker + title + subline → three color-cap cards in a row → cream CTA block
- Portrait 5:6 (1440×1728, **collection page · squat**): centered marker + title → color-cap cards 2×2 (four colors, cap zones compress) → cream CTA block
- Portrait 4:5 (2160×2700, **itinerary page · variant**): centered marker + title → large itinerary white card (4 colored-round-number entries, 1fr) → stat strip ×4 → cream CTA
- Portrait 2:3 (2000×3000, **bedtime story · variant**): centered marker + title → color-cap giant-number hero (1fr) → three white-card itinerary rows → cream CTA → wave footer

## Density tier

- All registers: **mid** — color-cap cards, itinerary rows, stat strips, CTA blocks are all information elements; organize content in the picture-book's "grid panel" rhythm; when panels run short, fill with real data — never fabricate
