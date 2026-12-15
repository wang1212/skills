---
name: social-card
description: >-
  Generate social media graphics (covers, posters, info cards, photo-text
  cards) as pixel-precise HTML: zero typos, exact numbers, brand-consistent
  styles — preview in any browser and export PNG with one click via SnapDOM.
  Use this skill instead of image-generation models whenever the graphic is
  text/number-dominant, needs brand consistency, or requires exact platform
  ratios (WeChat article covers, OG images, X/Twitter cards, LinkedIn,
  Instagram, Xiaohongshu, Moments, and similar).
  Triggers: social card, cover image, info card, poster, social graphic,
  HTML to image, og image.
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
└── snapdom.js     # copied from this skill's assets/, same directory as the page
```

Vocabulary, one term one meaning (top-down: one request → one workbench → one infinite canvas → N card slots → N cards):

- **Workbench**: the deliverable page for one request; file name = `<request-slug>.html` (e.g. `hn-antigravity.html`)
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
- Example workbenches under `examples/` demo the material with the OpenRouter "State of AI 2026" annual report; the layout grammar is language-agnostic — always generate card copy in the user's language

## Workflow

**Phase 1 · Plan first (confirmation gate, always required)**

1. **Read intent, propose a plan**: on receiving a request, present a plan before doing anything. The plan includes —
   - Ratio list: derived from purpose (WeChat headline → 2.35:1, WeChat secondary → 1:1, Moments poster → 9:16, info card → 3:4, OG image → 1.91:1, IG square → 1:1, IG story → 9:16); for uncached platforms, look up the official spec and scale ×2. See `references/ratios.md`
   - Style recommendation: 1-2 candidates + reasons, based on content temperament and each pack's positioning in the library (cite the one-line positioning in `references/styles/<pack>.md`); **never default silently** — ask when the user has not specified; do not decide on the user's behalf
   - Asset allocation: what content goes on each ratio, which layout-language entry of the chosen pack, the density tier
   - Material inventory: number layer + narrative layer, with gaps marked (gaps = the list to request from the user). **Classify every number at plan time**: *thesis numbers* (the source's transferable claims, formulas, thresholds — the card's hero material) vs *case-study numbers* (true only inside one worked example — they may appear only inside a block that names the case on the card, never as a hero or a naked stat). A number a viewer cannot understand without reading the source is not a card fact
2. **Generate only after confirmation**: when the user has already specified everything (ratios, style, complete material), still restate intent and key judgments first — problems found, better alternatives, risks — give feedback, and generate only after confirmation. **Before confirmation: read-only, produce no files**
   - **The confirmed scope is binding, literally**: the plan presents N options and the user's answer authorizes exactly what those options described. If the reply reaches beyond the listed options — an aggregate like "都要 / all", a custom phrase, an ambiguous shorthand — restate your interpretation of the scope and get an explicit yes before generating. Never silently widen it: more ratios, more styles, more cards than confirmed is a violation, even when the extra work is high quality

**Phase 2 · Generation**

3. **Material inventory**: list titles, points, numbers. Every number must come from user content — zero fabrication
4. **Pick the style pack**: a style pack = a complete design system (palette + font stack + **layout language** + density tier + forbidden rules); switching style = switching the whole visual and layout. When style comes from a user reference (DESIGN.md, a style directory, screenshots), fetch the reference visuals first and match against them — signature elements (clash colors, texture, density) must not be watered down by inference
5. **Take the layout**: take the composition and density tier for the target ratio from the pack's layout language; `references/skeletons.md` provides only two global things — the ratio-family slot list (information architecture) and a CSS vocabulary of techniques — never concrete recipes
6. **Write the font stack**: load Google Fonts per the pack's stack; discipline in `references/fonts.md`
7. **Write HTML**: start from `assets/template-workbench.html`, name the page after the request slug, duplicate card slots and fill content; body text always uses workhorse fonts, personality fonts only at title level
8. **Visual QA**: open in a browser → run through `references/qa-checklist.md` item by item → failing items are fixed at the skeleton level first → re-check → hand to the user for confirmation and download

## Hard rules

- **Content must match the fixed card size**: insufficient content → add content layers (main line + subnote, more signal items); never stretch containers, never fake fullness with alignment tricks. If neither works, ask the user for material
- **Density permission**: every style pack declares its density tier (high/mid/low). When content exceeds the tier, cut content layers — never cram; the same material carries very different information volume across styles — this is a permission, not a preference
- **One hero per card**: exactly one visual anchor (giant number or large title); every other element is demoted
- **Fix order**: visual fixes go skeleton → font size → spacing, in that order; reversing it is a violation
- **Zero fabricated numbers**: every number and factual claim on the card must come from user content
- **Methodology over illustration**: the card carries the source's transferable argument — thesis, framework, formulas, actions. Worked-example numbers are illustrations, not facts: hero slots and stat rows take thesis numbers or self-explanatory comparisons only; a case number appears solely inside a block that names the case (e.g. 「案例：AI 简历诊断，首单 99 元」), and a naked number whose meaning dies outside the article is a composition failure
- **Material is not an excuse for dead space**: material = number layer + narrative layer (quotes, judgments, actions, notes, sources); both are legitimate content. A finished card uses the full information layers of the material — a card that looks empty is a composition failure, never "not enough material"; example workbenches must be in a perfect state, no "limited by material" half-finishes
- **Workhorse body**: workhorse fonts like Noto Sans SC carry body text and readability; personality fonts (e.g. ZCOOL KuaiLe) appear only at title level

## Reference files

| File | Content |
| --- | --- |
| `references/ratios.md` | Ratio preset cache, size derivation, ratio families (global axis) |
| `references/skeletons.md` | Ratio-family slot list (information architecture) + technique-to-CSS vocabulary (global layer, no recipes); layouts are defined by style packs |
| `references/qa-checklist.md` | Visual QA checklist: general + per register |
| `references/fonts.md` | Google Fonts list (incl. CJK families), three-layer stack rules, loading discipline |
| `references/styles/mono-geek.md` | Default style pack: mono-geek — highlighter-green underlays, dark terminal windows, cyan section markers, data rows |
| `references/styles/neo-brutalism.md` | Style pack: neo-brutalism — thick borders, hard offset shadows, yellow/purple clash colors, block-fill density (high) |
| `references/styles/minimal-air.md` | Style pack: minimal air — light-black contrast titles, micro-caps, hairlines, whitespace as signature (the only low-density style) |
| `references/styles/hand-doodle.md` | Style pack: hand-doodle — marker-yellow highlights, handwritten annotation arrows, sticky notes (asymmetric radii + slight tilt), grid-paper base (mid density) |
| `references/styles/storybook.md` | Style pack: storybook — cream base, color-cap cards (color cap + ring number + white zone big number), 3px ink outlines, black highlight chips, centered section markers, candy palette (mid density) |
| `references/styles/dither.md` | Style pack: dither — halftone dot texture, hard right angles (radius 0), warm-white paper + 1-2px ink frames, blue as the only accent, black marquee bars, ticket cards + spec tables (mid-high density) |
| `references/styles/editorial-poster.md` | Style pack: editorial poster — warm cream base, burnt-orange blocks + amber accent words, black-box reversed keywords, mono editorial typography (kicker + side notes), white/orange/black triptych cards, black quote bands, black CTA (mid-high density) |
| `references/styles/bold-impact.md` | Style pack: bold impact — Archivo Black type-as-image, color-cycling mega lines (blue/hollow/black), black/blue slabs, green giant numbers and checks, green chip kickers, manifesto grid, black work-row lists, blue CTA (mid-high density; skeleton components are mutually exclusive with editorial-poster — exclusivity list in the spec) |
| `examples/` | **One example workbench per style pack**: `examples/<style>/<content-slug>/<slug>.html`, covering all ten preset ratios (2.35 / 1.91 / 2:1 / 5:6 / 1:1 / 16:9 / 4:5 / 3:4 / 9:16 / 2:3) and demonstrating the pack's font stack. Existing: `mono-geek/openrouter` (terminal-native: full-card terminal / tmux / man page / changelog / session), `neo-brutalism/openrouter` (collage poster: stacking / hero slab / diagonal / variable-width blocks / stepped bands), `minimal-air/openrouter` (typography-native: giant type / two-column claim / vertical rail), `hand-doodle/openrouter` (notebook annotations: note-page banner / index-card wall / notebook page / review deck / journal page), `storybook/openrouter` (picture-book grid: cover banner / three-panel story / collection page / itinerary page / bedtime page), `dither/openrouter` (print workshop: halftone banner / ticket page / spec-sheet page / proofing duo page / closing ticket page), `editorial-poster/openrouter` (editorial poster: cover banner / triptych selection / steps page / pricing triptych / closing CTA), `bold-impact/openrouter` (type-as-image: mega manifesto / opposed slabs / manifesto grid / work-row list / closing CTA). Example copy uses the OpenRouter "State of AI 2026" report as demo material |
| `assets/snapdom.js` | SnapDOM v3.10.1 (MIT © Zumerlab), export library |
| `assets/template-workbench.html` | Infinite-canvas workbench template (one card slot per card) |
