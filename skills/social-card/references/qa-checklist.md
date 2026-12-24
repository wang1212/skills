# Visual QA checklist

The Agent opens the workbench page (`<slug>.html`) in a browser and checks item by item; failing items are fixed in the order composition → font size → spacing — never start from style micro-tuning. Re-check after fixes; all items pass before delivery.

## General (both registers)

- [ ] All elements inside the card: `margin` reset to zero then assigned explicitly (UA default `1em` scales with font size and pushes elements into adjacent layers at giant sizes)
- [ ] No brand elements inside the card, unless it is a user-requested brand slot (account name / logo); article tags / community hashtags are not cover content
- [ ] **Subject dominance**: the subject (title / claim / encoded field) owns the frame; deleting every top meta row, kicker, footer and status bar loses no information — if it does, remove them
- [ ] **No chrome repetition**: masthead, source, section label or number appears at most once per card; a footer never restates the kicker, title or hero
- [ ] **No decorative chrome**: no slogans, style labels or signature lines (`MAKE IT BIG`, `WARM CREAM · BURNT ORANGE`, `~ REPORT ~`)
- [ ] **Edge closure by subject**: edges are closed by the subject/blocks, not by meta rows or footer bars added to fill a band
- [ ] Every number and factual claim on the card has a source in the user's content
- [ ] Every visible text is content, source or brand: no template names, placeholders, empty footers, beat/page counters, or composition-relation labels (`PROPORTION`, `COMPARISON`, `SEQUENCE`); real content step numbers and section numbers are allowed
- [ ] **Punctuation**: no visible text ends with a full stop (`。`); keep `?`/`!`/`…`; `measure.mjs` fails trailing `。`
- [ ] Every number is understandable **without reading the source**: thesis numbers and labeled comparisons stand alone; worked-example numbers sit inside a block that names the case — no naked case arithmetic in hero or stat slots
- [ ] **Encoding validity**: every visual unit has a named referent; you can explain what one cell / dot / bar / block represents without reading the source; changing the data would change the geometry
- [ ] **Remove-the-visual test**: removing the visual and keeping its number/title loses information; no unlabeled repeated block grid used as filler or total badge
- [ ] **Count field discipline**: if a count field is used, count/proportion is the thesis and cells are labeled, grouped, or covered by a legend; the container declares `data-encoding`
- [ ] **Designer test**: a designer would ship this visual, not call it a placeholder pattern; each element earns its area
- [ ] **Texture layer**: the card carries at least one texture or processing layer (style pack signature material or `references/visual-treatments.md`: grain, halftone, duotone, gradient mesh, generative SVG); a flat-color card with stacked text fails; texture stays behind text and does not lower contrast
- [ ] **Boring test**: with all decoration removed the card still has a designed composition (not stacked text or default cards); each card has one visual memory point (encoding, treatment, or composition move); consecutive workbenches differ in at least 2 of style pack / composition move / texture / primary encoding
- [ ] No text is clipped (check every block's edges)
- [ ] Foreground text has enough contrast against its background (light-on-dark / dark-on-light; never mid-gray on mid-gray)
- [ ] **Readability floor**: body ≥ 3.2% of card width, note/label ≥ 2.6%, title 6–10%, hero number ≥ 12% (table in `references/composition-grammar.md` §2); at 375px wide the body text is still ≥ 11px; hierarchy ≤ 3 levels; body text is never light gray
- [ ] **Fill**: outer margin ≤ 5% of card width; gaps between blocks ≤ 1.5 × body line-height; no single empty band > 8% of card area
- [ ] **Not a landing page**: no pill button rows, rounded card grids, hero → features → CTA flow, gray captions, wide section padding
- [ ] **Composition varies**: differs from the other cards in the workbench in at least one of focal position / primary encoding / block geometry
- [ ] **Multi-card sequence**: first card carries the core claim or hook, last card carries the conclusion or action; the order reads as a sequence; no two cards repeat the same hero copy or composition operation
- [ ] **Squint test**: at 25% scale the hero and the main number/title still read
- [ ] Exactly one visual anchor: no two competing focal elements
- [ ] Style signatures present: check against the chosen style pack's component language item by item; missing or watered-down signature elements (e.g. the clash palette of clash styles, the single accent of poster styles) fail the card
- [ ] Lines with background underlays (highlight blocks, color-backed words): the line box ≥ the font's drawn area — display fonts' ascent+descent can reach 1.4em; an explicit line-height smaller than the drawn area makes the underlay overflow and press onto adjacent lines — guaranteed when the container is content-sized (auto), masked by slack when stretch-sized; verify every instance, never sample
- [ ] Under fallback fonts (simulate offline) the layout does not break and nothing overflows

## Information register

- [ ] No content area ≤ 20% of the card
- [ ] No cavities inside panels: panel height matches content volume; an empty panel is an unfinished module
- [ ] List last lines ≥ 3 characters (orphans fail)
- [ ] Stretched containers must be filled by content; never stretch an empty panel for placeholder
- [ ] When content volume mismatches card area: add content layers (main line + subnote) or add signal items; never fix it with styling alone, and never shrink type below the readability floor to fit

## Expressive register

- [ ] The hero element (giant number / large title) owns the visual anchor; the impact holds (still recognizable at 25% preview size)
- [ ] All bleeds/crops are deliberate: bleed direction points at the visual anchor; no accidental text cropping
- [ ] Tilt angles ≤ 12°; vertical phrases ≤ 12 characters
- [ ] Background texture layers at opacity ≤ 0.35 and not pressing on foreground readability
- [ ] Layers ≤ 3 (background texture / midground / foreground accent); no infinite stacking
- [ ] `mix-blend-mode: screen` on dark bases, `multiply` on light bases; text stays readable after blending

## Automated pass (run before the visual pass)

`node scripts/measure.mjs <workbench.html>` opens the page in headless Chrome and measures every `.card`. Fix every FAIL and justify every WARN before handing off; exit code is 1 when any FAIL exists (`--json` prints the raw measurements).

- Checks: card content overflow, boxes narrower/shorter than their content, text outside the card, font below the 2.6% note floor, outer margin > 5% of width, largest empty band > 8% of card area, cards with no text
- A card that deliberately uses hero-field whitespace declares `data-whitespace="hero-field"` on its `.card` element (exempts the empty-band warning only)
- The script checks geometry, font floor, contrast, text overlap, generic font fallback, duplicate source labels, banned copy, unlabeled repeated block grids, and trailing full stops; style signatures, composition, encoding validity and hierarchy still need the screenshot/designer pass below

## Screenshot discipline

- **Automated pass cadence**: run the measure pass once per workbench, and again only after structural changes (card slots added/removed, template change, export-size change). Content and in-block CSS fixes need only screenshot verification
- **First QA round is one parallel batch**: run the automated pass, full-workbench screenshot, and targeted close-ups together; read all images, fix every finding in one pass, then re-shoot only the cards that changed
- **One full-workbench screenshot at reduced scale** (device-scale ~0.5) is the primary pass — it catches overflow, overlap, dead zones and missing renders in one read
- **Phone-width check**: render the card at 375px wide (or the equivalent `device-scale` on the full-size card) and confirm body text is readable — the percentage floor in `composition-grammar.md` §2 is the measurable form of this check
- **Close-ups only for the 2-3 densest or darkest cards** (spec sheets, dark tickets, tall closing pages); a full-workbench pass plus targeted close-ups is complete QA
- **Close-ups use the built-in `#qa=<card-id>` URL mode**: the workbench renders that one card alone, statically (other slots hidden, no pan/zoom transform); never build temporary QA scripts per run
- **Persistent Chrome profile for headless runs**: pass a fixed `--user-data-dir=<qa-cache-dir>` so Google Fonts stay cached across runs

## Delivery

- [ ] Click "Download PNG" in the browser; confirm the export size = card size × scale
- [ ] Exported PNG has no missing glyphs (snapdom falls back when personality fonts have not loaded; after export, zoom in and spot-check 3 text locations)
- [ ] Cards containing image assets (brand logos, photos): verify the **exported** PNG actually contains them — a pixel-sample check on the export (colored pixels inside the asset's box) catches the `file://` silent drop; assets must be inlined as `data:` URIs, never referenced by path
- [ ] If the first export shows layout drift isolated to font-metric-sensitive regions (inline-block highlight blocks, giant Latin text in CJK lines) while the page render is correct, re-export once before debugging — the second run reuses the warmed resource cache; investigate only if the drift reproduces across exports
