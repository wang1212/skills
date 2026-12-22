# Output specs

## Size derivation

Size = platform official spec × 2 (retina clarity headroom). The table below is a **cache** of common platforms, not a capability ceiling: when adopting a new platform, look up its official recommended pixels, convert via the derivation rule, and add a row.

## Preset cache

| Ratio | Size (CSS px) | Platform / purpose | Safe-area notes |
| --- | --- | --- | --- |
| 2.35:1 | 2350×1000 | WeChat article headline cover (official 900×383) | Keep critical text 60px away from all edges; the WeChat crop preview trims edges |
| 1.91:1 | 2400×1260 | OG image / link preview (Meta official: ≥1200×630, design ≈1.91:1); LinkedIn link cards (official 1200×627) | Link previews crop top/bottom slightly on some platforms; keep copy centered |
| 2:1 | 2400×1200 | X/Twitter large summary card (documented spec 2:1, min 300×157; a 1200×630 OG image also works, slight crop) | — |
| 5:6 | 1440×1728 | WeChat Moments article share card (official 720×864) | Bottom ~1/3 is occluded by the title + account overlay — keep key content in the upper 2/3 |
| 1:1 | 1800×1800 | WeChat secondary cover (official 200×200 thumbnail) / Instagram square (1080×1080) / universal fallback | Cropped nowhere; keep information complete within the central 80% |
| 16:9 | 1920×1080 | In-article image / generic landscape; YouTube thumbnail (official 1280×720, min width 640, ≤2MB) | No crop risk |
| 4:5 | 2160×2700 | Instagram portrait post (official 1080×1350; feed accepts 1.91:1 – 3:4) | — |
| 3:4 | 1500×2000 | Info card / Xiaohongshu photo-text card (product-enforced ratios 1:1/3:4/4:3 — 3:4 has the largest feed area; common 1080×1440) | In multi-image sets the first image acts as the cover |
| 9:16 | 1080×1920 | Poster / IG Story + Reels / TikTok & Shorts covers (official 1080×1920) | Top and bottom 120px are Moments preview crop-risk zones |
| 2:3 | 2000×3000 | Pinterest pin (official 2:3 recommended, 1000×1500; pins taller than 1:2.1 get cropped in the feed) | — |

## Ratio families

Families only group ratios by display and crop behavior — **composition is never chosen by ratio family**: it comes from the content's relation plus the style pack's composition grammar (`references/composition-grammar.md`), and the readability floor is a percentage of card width, so the same type scale holds at every ratio.

| Family | Members | Display note |
| --- | --- | --- |
| Ultra-wide | 2.35:1, 2:1, 1.91:1 | Feed / header banners; check the safe-area notes above |
| Landscape | 16:9 | In-article / thumbnail; no crop risk |
| Square | 1:1 | Thumbnail / fallback; keep information inside the central 80% |
| Portrait | 3:4, 4:5, 5:6, 9:16, 2:3 | Feed cards / stories / pins; check per-ratio crop zones |

## Platform spec quick reference

- WeChat: headline 2.35:1, secondary 1:1, Moments share card 5:6
- Xiaohongshu: 3:4 (common 1080×1440), multi-image sets of 3-10
- OG image / link preview: 1.91:1 (1200×630); LinkedIn cards same ratio (1200×627)
- X/Twitter: large summary 2:1
- Instagram: square 1:1, portrait 4:5, story/Reels 9:16
- YouTube: thumbnail 16:9 (1280×720); Shorts 9:16
- Pinterest: pin 2:3 (1000×1500)
- Uncached platform: look up the official doc for recommended pixels first, then ×2

## Spec sources & verification

Verified 2026-12-14. Platform specs drift — re-check the official pages when adopting a platform for production use.

| Preset | Source | Level |
| --- | --- | --- |
| OG 1.91:1, ≥1200×630, min 200×200 | Meta Developers — "Images in Link Shares" (developers.facebook.com/documentation/sharing/webmasters/images) | Official doc |
| LinkedIn 1.91:1, 1200×627 | LinkedIn Help — "Image specifications for your LinkedIn Pages" (linkedin.com/help/linkedin/answer/a563309) | Official help center |
| X large summary 2:1, min 300×157 | Twitter Card docs (developer.x.com; validator retired — spec is the documented historical standard, community-confirmed) | Official doc (historical) |
| Instagram 1:1 / 4:5 / 9:16; feed range 1.91:1–3:4 | Instagram Help + accepted-ratio summaries | Official (ranges) |
| YouTube thumbnail 1280×720, min 640w, ≤2MB; Shorts 1080×1920 | YouTube Help — thumbnail guidelines | Official help |
| Pinterest 2:3, 1000×1500, crop >1:2.1 | Pinterest Business Help — pin specs | Official help |
| WeChat headline 900×383, secondary 200×200, Moments share card 720×864 | WeChat MP Help Center figures (multi-source operator cross-check; WeChat does not host a public web spec page) | Help-center figures (cross-checked) |
| Xiaohongshu 1:1 / 3:4 / 4:3, vertical recommended | Product-enforced ratios (no published pixel spec); 3:4 has the largest feed area | Product constraint |
