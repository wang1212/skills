# storybook

Storybook: "a printed picture-book page" on cream paper. The signature is **storybook grid panels** — color-cap cards (solid-color upper cap + white lower zone), chunky ink outlines, black-base white-text highlight chips, centered section markers. The temperament comes from "the picture book you open every night before sleep": orderly, warm, printed — **not a journal** (tilts, tape, handwritten annotations are hand-doodle's language; all forbidden here).

## Palette

| Token | Value | Use |
| --- | --- | --- |
| surface | #FFE9CE | Cream card base |
| card | #FFFFFF | White card face |
| ink | #222222 | Chunky outlines, titles, chips, numbers |
| teal | #2FA47C | Candy primary: color caps, section-marker pills, buttons |
| orange | #F4643C | Candy: color cap, CTA button |
| pink | #F585A8 | Candy: color cap |
| purple | #7C5CC4 | Candy accent: round numbers, color cap (sparse) |
| softshadow | rgba(34,34,34,0.15) | Card offset solid shadow (a printed floating feel, lighter and smaller than neo-brutalism) |
| note | rgba(34,34,34,0.68) | Note-text gray |

## Component language

- **Color-cap card** (first signature): white card, 3px ink outline + 18px radius + light solid offset shadow; upper half is a solid color cap (teal/orange/pink/purple, containing a white-ring number badge + caps label), lower half is a white zone (big number + note)
- **Black-base white-text chip** (second signature): title keywords as black-base white-text rounded chips (`border-radius: 12px`) — picture-book book-title emphasis; **1-2 spots per card**
- **Teal section-marker pill**: section labels (teal/orange solid pills, white caps) — one "chapter name" per card
- **Ring number badge**: white-base badge with 3px ink ring, Cossette digits — inside color caps; itinerary rows use solid colored round numbers
- **Dashed dividers**: 3px dashed rgba(34,34,34,0.25) — chapter dividers inside itinerary cards
- **Cream CTA block**: cream-base block with 3px ink outline and 24px radius, the picture-book "tonight's story" closing slot — quote / three actions + pill buttons
- **White wcard**: white-base block with 3px ink outline, 16px radius — itinerary rows, stat blocks
- **Stat strip**: white cards ×4 (big number + caps microlabel below)
- **Italic wave footer** (optional): `~ OPENROUTER · STATE OF AI 2026 ~` in teal, only as a source/attribution line when the source appears nowhere else on the card; never a decorative signature line, never repeating the top marker. Omit on covers by default
- **Centered section marker + centered title**: the composition axis of a picture-book chapter page (distinct from other styles' left-aligned axis)

## Forbidden

- Confusing with hand-doodle: **no** grid-paper base, handwriting fonts (Long Cang/Delius), marker diagonal-sweep highlights, annotation arrows, tape, push pins, asymmetric radii, tilted elements — this style is "a printed picture book", everything is orderly
- Outlines < 3px or outline-less cards (picture-book cards always carry the chunky ink outline)
- More than 3 candy cap colors per screen (teal/orange/pink primary, purple accent only)
- More than 2 highlight chips per card; chips carry keywords, never whole sentences
- Fake UI buttons (a button must carry real information: an action name, data — or just leave it out)
- Unbounded whitespace (same global single-frame dead-zone red line): color-cap cards, CTA blocks, itinerary rows are the fill elements; never fabricate data
- Chrome rules: section markers and wave footers are optional; never repeat masthead/source/section label across top and bottom; no decorative signature lines

## Font stack

| Role | Fonts |
| --- | --- |
| display CJK titles | ZCOOL KuaiLe 400 (rounded picture-book face, title level only) |
| display Latin/numbers | Cossette Texte 400 |
| body | Noto Sans SC 400/500/700 |
| mono | JetBrains Mono 400/700 (caps labels, itinerary numbers, footer) |
| In-card default chain | `"Cossette Texte", "Noto Sans SC", sans-serif`; Chinese titles explicitly declare ZCOOL KuaiLe |

## Type scale

Follow the global readability floor (`references/composition-grammar.md` §2): body ≥ 3.2% of card width, note/label ≥ 2.6%, title 6–10%, hero number ≥ 12%. On this style:

- Giant number: 12–18% of card width (Cossette)
- Large title: 6–10% (ZCOOL KuaiLe)
- Block number: 7–12%
- Row main line: ≥ 3.2% (Noto 700); note: ≥ 2.6%
- Caps label: ≥ 2.6% (JetBrains Mono); CTA line: ≥ 3.2% (ZCOOL KuaiLe)

## Composition grammar

- **Picture-book panels**: color-cap cards (solid color cap + white zone) are the unit; a centered section marker + centered title open the card; a cream CTA block closes it
- **The cap carries the label / number badge, the white zone carries the big number + note**; the panel that holds the encoded relation (proportion / comparison / sequence) is the largest
- Chunky 3px outlines, 18px radius, 3px dashed dividers, black-base white-text chips (1–2 per card) — orderly, no tilts, no tape
- Candy cap colors rotate teal / orange / pink (purple accent only), at most 3 per card
- **Variation axes**: panel count and arrangement (row / 2×2 / stacked / one hero panel + rows), which cap color leads, focal panel size

## Density tier

- All registers: **mid** — color-cap cards, itinerary rows, stat strips, CTA blocks are all information elements; organize content in the picture-book's "grid panel" rhythm; when panels run short, fill with real data — never fabricate
