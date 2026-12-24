---
name: social-card
description: >-
  Generate social media graphics (covers, posters, info cards, photo-text cards) as
  pixel-precise HTML: zero typos, exact numbers, brand-consistent styles; preview in any
  browser and export PNG with one click via SnapDOM. Use instead of image-generation
  models when the graphic is text/number-dominant or needs exact platform ratios
  (WeChat covers, OG images, X/Twitter cards, LinkedIn, Instagram, Xiaohongshu, Moments).
  Triggers: social card, cover image, info card, poster, social graphic, HTML to image,
  og image, 社交卡片、信息图卡片、封面图、海报、图文卡片、做张卡片.
  Not for: photo-realistic imagery or freeform illustration.
metadata:
  version: 0.1.0
---

# social-card

## When to use / not to use

Use: the graphic's content is dominated by text, numbers, or structured information (covers, info cards, posters, photo-text cards).
Do not use: photorealistic imagery or illustrations that need brush-stroke texture — that is image-generation model territory. The two can combine: HTML layout + user-provided photo slots.

## Delivery mechanism

The deliverable = one output directory with two files; the page name is the request slug:

```
output/
├── <slug>.html    # the workbench page: an infinite canvas holding every card of one request (one card slot per card), per-card download
└── snapdom.js     # copied from this skill's assets/vendor/, same directory as the page
```

Vocabulary, one term one meaning (top-down: one request → one workbench → one infinite canvas → N card slots → N cards):

- **Workbench**: the deliverable page for one request; file name = `<request-slug>.html` (e.g. `launch-card.html`)
- **Canvas**: only the infinite pan/zoom surface (Figma semantics) — never used for a card's export area
- **Card**: the only exportable unit (one finished graphic at one ratio); its geometry is the export size, not a "canvas"
- **Card slot**: the wrapper on the canvas that hosts one card (slot label + download button + card)

- Cards are fixed-size (CSS px = the export size for the target ratio), `overflow: hidden`
- The workbench is built from `assets/template-workbench.html`: **infinite-canvas interaction** (Figma-style) — cards sit in card slots on a light neutral desktop; drag to pan, wheel to pan, Ctrl/⌘+wheel and buttons to zoom (including 1:1 and "fit"), per-slot labels + individual download buttons. Pan/zoom transforms apply only to the canvas world container (an ancestor of card elements), **never to card elements themselves** — snapdom captures element-level transforms, and the export shrinks with them
- **The shell uses a neutral light color** (design-tool convention: a neutral desktop flatters any style); the shell's palette is decoupled from style packs — the shell is the work environment, not part of the work
- **Brand slots are absent by default**: no account name / logo / watermark inside cards; add them only as explicit components when the user asks
- **One workbench holds only cards from one request**: same content source, same style pack, same generation run; it is not a favorites folder of past cards
- Run `references/qa-checklist.md` per card independently; one failing card sends the whole page back — never pass on "looks fine overall"
- When cards must be isomorphic (e.g. a headline cover + a sub-article cover sharing the title type hierarchy), reuse the confirmed card implementation and change only content + export size; never rewrite from scratch
- **External image assets are inlined, never referenced**: brand logos, photos, and every other raster asset embed as `data:` URIs in the deliverable HTML. snapdom fetches images through the Fetch API, which fails under `file://` (double-clicked files) and **silently drops the image from the export** while the page still renders it — the defect only shows up in the exported PNG
- Download buttons live outside the card element, so they never enter the image. Call:

```js
const result = await snapdom(cardEl, { scale: 2 });
await result.download({ format: 'png', filename: 'social-card-{ratio}-{slug}' });
```

- Export = the user confirms each card in the browser and clicks its button. Agent-side self-check: open the page in a browser tool and inspect screenshots; never rely on CLI screenshots
- Fonts load from Google Fonts (`display=swap` + forced fallback chains); when opened offline they degrade to system fonts — the layout must survive fallback
- Template starting point: `assets/template-workbench.html`, with the canvas shell, slot labels, per-card download buttons, and adaptive preview
- Scripts under `scripts/` need Node 22+ and Chrome / Edge / Chromium: `pick-composition.mjs` picks 3 candidate composition moves with history; `measure.mjs` is the automated QA pass
- Example workbenches under `examples/` are finished deliverable cases using the OpenRouter "State of AI 2026" annual report — 3 representative cards per style (3:4 proportion / 1:1 comparison / 16:9 sequence); `examples/procedural-treatments/` shows the same material with procedural grain, halftone, duotone and generative SVG backgrounds. They are quality references, never templates to copy. The composition grammar is language-agnostic — always generate card copy in the user's language. Pedagogical mapping (which style or relation an example demonstrates) belongs in these docs, never as visible labels on the card

## Workflow

**Phase 1 · Plan first (confirmation gate, always required)**

1. **Read intent, propose a plan**: on receiving a request, present a plan before doing anything. The plan includes —
   - Ratio list: derived from purpose (WeChat headline → 2.35:1, WeChat secondary → 1:1, Moments poster → 9:16, info card → 3:4, OG image → 1.91:1, IG square → 1:1, IG story → 9:16); for uncached platforms, look up the official spec and scale ×2. See `references/output-specs.md`
   - Style recommendation: 1-2 candidates + reasons, based on **content temperament / expression purpose** (opinion, data, methodology, narrative, emotion) and each pack's positioning in the library (cite the one-line positioning in `references/styles/<pack>.md`). Never default silently and never auto-pick mono-geek from topic domain alone — domain is only a tiebreaker; ask when the user has not specified
   - Asset allocation: what content goes on each ratio, the relation and visual encoding of each card, the density tier; state the encoding contract — what each visual unit represents and how the geometry changes when the data changes. A visual unit with no named referent is not allowed
   - Material inventory: number layer + narrative layer, with gaps marked (gaps = the list to request from the user). **Classify every number at plan time**: *thesis numbers* (the source's transferable claims, formulas, thresholds — the card's hero material) vs *case-study numbers* (true only inside one worked example — they may appear only inside a block that names the case on the card, never as a hero or a naked stat). A number a viewer cannot understand without reading the source is not a card fact
   - Core message: if the user provides a creative brief (core message, audience, conclusion), treat it as the source of truth; without one, define a one-sentence core message before composing
2. **Generate only after confirmation**: when the user has already specified everything (ratios, style, complete material), still restate intent and key judgments first — problems found, better alternatives, risks — give feedback, and generate only after confirmation. **Before confirmation: read-only, produce no files**
   - **The confirmed scope is binding**: the user's answer authorizes exactly the options the plan described. If the reply is ambiguous or wider than the listed options (e.g. 「都要」/「all」), restate the interpretation and get explicit confirmation before generating. Never silently widen scope: extra ratios, styles, or cards are a violation, even when the extra work is high quality

**Phase 2 · Generation**

3. **Material inventory**: list titles, points, numbers. Every number must come from user content — zero fabrication
4. **Pick the style pack**: a style pack = a complete design system (palette + font stack + **composition grammar** + density tier + forbidden rules); switching style = switching the whole visual and composition grammar. When style comes from a user reference (DESIGN.md, a style directory, screenshots), fetch the reference visuals first and match against them — signature elements (clash colors, texture, density) must not be watered down by inference
5. **Compose**: write the encoding contract first — audience takeaway, visual encoding, what each mark means, what changes when the data changes. Then name the relation → pick the visual encoding → pick 3 candidate composition moves with `node scripts/pick-composition.mjs` (add `--relation`, `--ratio`, `--words`, `--points`, `--density` or `--data content.json` for content-aware ranking) and choose the one that fits the relation and is least like the previous card; the style pack supplies the visual language; `references/composition-grammar.md` defines the generation model, encoding validity, the readability floor, the fill rules and the anti-homogeneity rules. If removing the visual and keeping its number/title loses no information, remove the visual
6. **Write the font stack**: load Google Fonts per the pack's stack; discipline in `references/fonts.md`
7. **Write HTML**: start from `assets/template-workbench.html`, name the page after the request slug, duplicate card slots and fill content; body text always uses workhorse fonts, personality fonts only at title level; add kicker/footer chrome only when it carries non-redundant information (default: none). When the card needs image texture or depth, apply at least one texture layer from `references/visual-treatments.md` (procedural grain, halftone, duotone, gradient mesh, generative SVG) or the style pack's signature material — keep text contrast intact. When brand assets are provided, turn them into CSS variables with `references/brand-tokens.md` and `scripts/tokens.mjs`; match a reference image with `scripts/extract-palette.mjs`
8. **Visual QA**: run `node scripts/measure.mjs <slug>.html` (automated geometry + copy + unlabeled repeated-block pass — must report 0 FAIL) → open in a browser → run through `references/qa-checklist.md` item by item, including the encoding-validity and designer tests (a script PASS is a floor, not a quality verdict) → failing items are fixed at the composition level first → re-check → hand to the user for confirmation and download. Batch export with `node scripts/export-cards.mjs <slug>.html --out-dir output/<slug> --scale 2` (add `--pdf` / `--zip` for print PDFs or a packaged zip); batch data-driven variants with `scripts/batch-cards.mjs`; process user photos with `scripts/process-images.mjs <images> --out-dir output --effects duotone,halftone,grain --ratio 1:1`; match a reference palette with `scripts/extract-palette.mjs <image>`; inject brand tokens with `scripts/tokens.mjs brand.json -o tokens.css`

## Hard rules

- **Content must match the fixed card size**: insufficient content → add content layers (main line + subnote, more signal items); never stretch containers, never fake fullness with alignment tricks. If neither works, ask the user for material
- **Density permission**: every style pack declares its density tier (high/mid/low). When content exceeds the tier, cut content layers — never cram, and never shrink type below the readability floor; the same material carries very different information volume across styles — this is a permission, not a preference
- **Readability floor**: body ≥ 3.2% of card width, note/label ≥ 2.6%, title 6–10%, hero number ≥ 12% (table in `references/composition-grammar.md` §2); hierarchy ≤ 3 levels; body text is never light gray
- **Fill the frame**: outer margin ≤ 5% of card width; gaps between blocks ≤ 1.5 × body line-height; no single empty band > 8% of card area; whitespace is separation or the hero field, never page margin
- **Infographic, not landing page**: the relation is drawn by a visual encoding (proportion, comparison, sequence, count, path…), not by stacked text blocks; pill button rows, rounded card grids, hero → features → CTA flow and gray captions are banned
- **Encoding validity**: every visual unit must have a named referent; identical unlabeled units are wallpaper, not an encoding. A count field is allowed only when count/proportion is the thesis and cells are labeled, grouped, or covered by a legend (`data-encoding` on the container). If removing the visual and keeping its number/title loses no information, remove the visual
- **No decorative tally**: never fill space with unlabeled repeated blocks; when content is insufficient, add a real content layer or change the composition. Passing `measure.mjs` is a floor, not a quality verdict — apply the designer test before shipping
- **Composition varies**: within one workbench no repeated composition operation (focal position / primary encoding / block geometry); never default to the web three-band layout; `examples/` are finished references, not templates
- **Texture layer**: every card carries at least one texture or processing layer matched to the style pack and content temperament — the pack's signature material or a recipe from `references/visual-treatments.md` (procedural grain, halftone, duotone, gradient mesh, generative SVG). A flat-color card with stacked text is unfinished. Texture stays behind foreground text and never lowers contrast below the readability floor
- **Anti-homogeneity across runs**: consecutive workbenches or a card series differ in at least two of style pack / composition move / texture layer / primary encoding; never reuse the previous set's full layout and treatment
- **Multi-card sequence**: when one workbench holds several cards, the first card carries the core claim or hook, the last card carries the conclusion or action; cards never repeat the same hero copy or composition operation; the order must read as a sequence, not a pile
- **One hero per card**: exactly one visual anchor (giant number, large title or encoded field); every other element is demoted
- **Subject first, chrome optional**: the subject owns the frame; top meta rows, kickers, footers and status bars are optional and earn their place only with non-redundant source/attribution information. A masthead, source name, section label or number appears at most once per card — never in both a top row and a footer, never restating the title/hero. Decorative footers, slogans and style labels are banned (see `references/composition-grammar.md` §7)
- **Fix order**: visual fixes go composition → font size → spacing, in that order; reversing it is a violation
- **Zero fabricated numbers**: every number and factual claim on the card must come from user content
- **Every visible text is content**: each label, meta row, section marker, footer and status bar must carry user content, a real source, or brand information. Never ship template names, placeholders (`YOUR BRAND`, `TEMPLATE`), empty placeholder footers, beat/page counters (`01 / 03`), or composition-relation labels (`PROPORTION`, `COMPARISON`, `SEQUENCE`). Real tutorial steps, section numbers, rankings and content sequences are allowed when they come from the material
- **Methodology over illustration**: the card carries the source's transferable argument — thesis, framework, formulas, actions. Worked-example numbers are illustrations, not facts: hero slots and stat rows take thesis numbers or self-explanatory comparisons only; a case number appears solely inside a block that names the case (e.g. 「案例：AI 简历诊断，首单 99 元」), and a naked number whose meaning dies outside the article is a composition failure
- **Material is not an excuse for dead space**: material = number layer + narrative layer (quotes, judgments, actions, notes, sources); both are legitimate content. A finished card uses the full information layers of the material — a card that looks empty is a composition failure, never "not enough material"; example workbenches must be in a perfect state, no "limited by material" half-finishes
- **Workhorse body**: workhorse fonts like Noto Sans SC carry body text and readability; personality fonts (e.g. ZCOOL KuaiLe) appear only at title level

## Reference files

| File | Content |
| --- | --- |
| `references/output-specs.md` | Output specs: ratio preset cache, size derivation, ratio families (display/crop notes only) |
| `references/composition-grammar.md` | Composition grammar: generation model (relation → visual encoding → style), readability floor, fill rules, banned landing-page tells, anti-homogeneity rules, technique-to-CSS vocabulary |
| `references/qa-checklist.md` | Visual QA checklist: general + per register |
| `references/fonts.md` | Google Fonts list (incl. CJK families), three-layer stack rules, loading discipline |
| `references/visual-treatments.md` | Visual treatments: procedural grain/paper texture, halftone, duotone, gradient mesh, generative SVG, chart/diagram recipes |
| `references/brand-tokens.md` | Brand tokens: JSON schema → CSS variables, reference-image palette extraction, role naming and usage rules |
| `references/styles/mono-geek.md` | Style pack: mono-geek — highlighter-green underlays, dark terminal windows, cyan section markers, data rows |
| `references/styles/neo-brutalism.md` | Style pack: neo-brutalism — thick borders, hard offset shadows, yellow/purple clash colors, block-fill density (high) |
| `references/styles/minimal-air.md` | Style pack: minimal air — light-black contrast titles, micro-caps, hairlines, giant type with bounded hero whitespace (the only low-density style) |
| `references/styles/hand-doodle.md` | Style pack: hand-doodle — marker-yellow highlights, handwritten annotation arrows, sticky notes (asymmetric radii + slight tilt), grid-paper base (mid density) |
| `references/styles/storybook.md` | Style pack: storybook — cream base, color-cap cards (color cap + ring number + white zone big number), 3px ink outlines, black highlight chips, centered section markers, candy palette (mid density) |
| `references/styles/dither.md` | Style pack: dither — halftone dot texture, hard right angles (radius 0), warm-white paper + 1-2px ink frames, blue as the only accent, black marquee bars, ticket cards + spec tables (mid-high density) |
| `references/styles/editorial-poster.md` | Style pack: editorial poster — warm cream base, burnt-orange blocks + amber accent words, black-box reversed keywords, mono editorial typography (kicker + side notes), white/orange/black triptych cards, black quote bands, black CTA (mid-high density) |
| `references/styles/bold-impact.md` | Style pack: bold impact — Archivo Black type-as-image, color-cycling mega lines (blue/hollow/black), black/blue slabs, green giant numbers and checks, green chip kickers, manifesto grid, black work-row lists, blue CTA (mid-high density; skeleton components are mutually exclusive with editorial-poster — exclusivity list in the spec) |
| `examples/` | **Finished deliverable examples per style pack**: `examples/<style>/openrouter-state-of-ai-2026.html`, 3 representative cards per style (3:4 proportion / 1:1 comparison / 16:9 sequence) composed in the pack's font stack and composition grammar — the same OpenRouter "State of AI 2026" material, composed differently in every pack. `examples/procedural-treatments/` applies procedural grain, halftone, duotone and generative SVG to the same material. They are quality references, never templates to copy; no visible teaching/process labels. Existing: `mono-geek`, `neo-brutalism`, `minimal-air`, `hand-doodle`, `storybook`, `dither`, `editorial-poster`, `bold-impact`, `procedural-treatments` (each with `openrouter-state-of-ai-2026.html`) |
| `scripts/measure.mjs` | Automated QA pass: opens the workbench in headless Chrome and measures every card (overflow / clipping, font floor, outer margin, empty band, banned placeholder/process copy, contrast, text overlap, generic font fallback, duplicate source labels, duplicate hero copy across cards, unlabeled repeated block grids, trailing full stop `。`). Node 22+ and Chrome / Edge / Chromium |
| `scripts/export-cards.mjs` | Batch-export every `.card` in a workbench to PNG via headless Chrome (`--out-dir`, `--scale`, `--selector`, `--pdf`, `--zip`) |
| `scripts/extract-palette.mjs` | Extract a deterministic dominant-color palette from a local image (`--colors`, `--json`) for reference matching |
| `scripts/process-images.mjs` | Batch image effects via headless Chrome Canvas: duotone, halftone, grain, crop (`--ratio`) and resize (`--width`) |
| `scripts/batch-cards.mjs` | Fill an HTML template with rows from JSON (`{{key}}` escaped, `{{{key}}}` raw) into one file per card |
| `scripts/tokens.mjs` | Convert a brand token JSON (`colors/fonts/space/radius/shadows`) into CSS custom properties |
| `scripts/pick-composition.mjs` | Picks 3 composition moves with rolling history; content-aware flags `--data`, `--relation`, `--ratio`, `--words`, `--points`, `--density` |
| `assets/vendor/snapdom.js` | SnapDOM v3.10.1 (MIT © Zumerlab), third-party export library |
| `assets/template-workbench.html` | Infinite-canvas workbench template (one card slot per card) |
