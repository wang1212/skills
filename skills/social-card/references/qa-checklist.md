# Visual QA checklist

The Agent opens the workbench page (`<slug>.html`) in a browser and checks item by item; failing items are fixed in the order skeleton → font size → spacing — never start from style micro-tuning. Re-check after fixes; all items pass before delivery.

## General (both registers)

- [ ] All elements inside the card: `margin` reset to zero then assigned explicitly (UA default `1em` scales with font size and pushes elements into adjacent layers at giant sizes)
- [ ] No brand elements inside the card, unless it is a user-requested brand slot (account name / logo)
- [ ] Every number and factual claim on the card has a source in the user's content
- [ ] Every number is understandable **without reading the source**: thesis numbers and labeled comparisons stand alone; worked-example numbers sit inside a block that names the case — no naked case arithmetic in hero or stat slots
- [ ] No text is clipped (check every block's edges)
- [ ] Foreground text has enough contrast against its background (light-on-dark / dark-on-light; never mid-gray on mid-gray)
- [ ] The bottom-most content reaches near the card's lower edge; deliberate whitespace compositions state so explicitly
- [ ] Exactly one visual anchor: no two competing focal elements
- [ ] Style signatures present: check against the chosen style pack's component language item by item; missing or watered-down signature elements (e.g. the clash palette of clash styles, the single accent of poster styles) fail the card
- [ ] Lines with background underlays (highlight blocks, color-backed words): the line box ≥ the font's drawn area — display fonts' ascent+descent can reach 1.4em; an explicit line-height smaller than the drawn area makes the underlay overflow and press onto adjacent lines — guaranteed when the container is content-sized (auto), masked by slack when stretch-sized; verify every instance, never sample
- [ ] Under fallback fonts (simulate offline) the layout does not break and nothing overflows

## Information register

- [ ] No content area ≤ 20% of the card
- [ ] No cavities inside panels: panel height matches content volume; an empty panel is an unfinished module
- [ ] List last lines ≥ 3 characters (orphans fail)
- [ ] Stretched containers must be filled by content; never stretch an empty panel for placeholder
- [ ] When content volume mismatches card area: add content layers (main line + subnote) or add signal items; never fix it with styling alone

## Expressive register

- [ ] The hero element (giant number / large title) owns the visual anchor; the impact holds (still recognizable at 25% preview size)
- [ ] All bleeds/crops are deliberate: bleed direction points at the visual anchor; no accidental text cropping
- [ ] Tilt angles ≤ 12°; vertical phrases ≤ 12 characters
- [ ] Background texture layers at opacity ≤ 0.35 and not pressing on foreground readability
- [ ] Layers ≤ 3 (background texture / midground / foreground accent); no infinite stacking
- [ ] `mix-blend-mode: screen` on dark bases, `multiply` on light bases; text stays readable after blending

## Screenshot discipline (agent-side verification order)

- **Selftest runs once per build, and again only after structural changes** (card slots added/removed, template change, export-size change). Content fixes and in-block CSS fixes never need a selftest re-run — the export size is inline-fixed and cannot move; screenshots verify those fixes. A redundant selftest is pure wall time
- **First QA round is one parallel batch**: selftest + full-workbench screenshot + all targeted close-ups launch together in a single command; then read all images, fix everything found in one pass, and re-shoot only the cards that changed. Four serial Chrome rounds collapse into two
- **One full-workbench screenshot at reduced scale** (device-scale ~0.5) catches most failures (overflow, overlap, dead zones, missing renders) in a single read — this is the primary pass
- **Close-ups only for the 2-3 densest or darkest cards** (spec sheets, dark tickets, tall closing pages) — never a per-card sweep; a full-workbench pass plus targeted close-ups is a complete QA
- **Close-ups use the built-in `#qa=<card-id>` URL mode**: the workbench renders that one card alone, statically (other slots hidden, no pan/zoom transform) — deterministic; never build temporary QA scripts per run
- **Persistent Chrome profile for headless runs**: pass a fixed `--user-data-dir=<qa-cache-dir>` so Google Fonts are disk-cached across runs — each headless launch otherwise re-fetches fonts over the network, and the `virtual-time-budget` wait (15-20s per run) is mostly that font fetch

## Delivery

- [ ] Click "Download PNG" in the browser; confirm the export size = card size × scale
- [ ] Exported PNG has no missing glyphs (snapdom falls back when personality fonts have not loaded; after export, zoom in and spot-check 3 text locations)
- [ ] Cards containing image assets (brand logos, photos): verify the **exported** PNG actually contains them — a pixel-sample check on the export (colored pixels inside the asset's box) catches the `file://` silent drop; assets must be inlined as `data:` URIs, never referenced by path
- [ ] First export after opening can race snapdom's font-embedding pipeline: layout drift isolated to font-metric-sensitive regions (inline-block highlight blocks, giant Latin text in CJK lines) with the page render being correct is the signature. **Re-export once before debugging** — the second run reuses the warmed resource cache and is the trustworthy result; only investigate if the drift reproduces across exports
