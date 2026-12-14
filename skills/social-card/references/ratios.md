# Ratios

## Canvas derivation

Canvas = platform official spec × 2 (retina clarity headroom). The table below is a **cache** of common platforms, not a capability ceiling: when adopting a new platform, look up its official recommended pixels, convert via the derivation rule, and add a row.

## Preset cache

| Ratio | Canvas (CSS px) | Platform / purpose | Safe-area notes |
| --- | --- | --- | --- |
| 2.35:1 | 2350×1000 | WeChat article headline cover (platform recommends 900×383) | Keep critical text 60px away from all edges; the WeChat crop preview trims edges |
| 1.91:1 | 2400×1260 | OG image / social preview card (official 1200×630) | Link-preview cards crop top/bottom slightly on some platforms; keep copy centered |
| 2:1 | 2400×1200 | X/Twitter large summary card (official 1200×600) | — |
| 1:1 | 1800×1800 | WeChat secondary cover / universal fallback | Cropped nowhere; keep information complete within the central 80% |
| 16:9 | 1920×1080 | In-article image / generic landscape; YouTube thumbnail scales from 2560×1440 | No crop risk |
| 4:5 | 2160×2700 | Instagram portrait post (official 1080×1350) | Feed crops to 1:1 at the center on some surfaces |
| 3:4 | 1500×2000 | Info card / Xiaohongshu photo-text card | Xiaohongshu feed shows this ratio; in multi-image sets the first image acts as the cover |
| 9:16 | 1080×1920 | Poster / Moments long image; Instagram story / Reels scales from 2160×3840 | Top and bottom 120px are Moments preview crop-risk zones |
| 2:3 | 2000×3000 | Pinterest pin (official 1000×1500) | — |

## Ratio families

Skeletons are organized by family, not by specific ratio — a family shares its composition logic; canvas size only scales font sizes:

| Family | Members | Composition logic |
| --- | --- | --- |
| Ultra-wide | 2.35:1, 2:1, 1.91:1 | Two or more horizontal information bands; few large blocks; vertical whitespace must be deliberate |
| Landscape | 16:9 | Left-right two columns |
| Square | 1:1 | Center-symmetric or four-quadrant; avoid four equal homogeneous quarters |
| Portrait | 3:4, 4:5, 9:16, 2:3 | Layered vertical reading path; avoid single-column equal-height stacking |

## Platform spec quick reference

- WeChat: headline 2.35:1, secondary 1:1
- Xiaohongshu: 3:4 (1080×1440), multi-image sets of 3-10
- WeChat Moments: single-image preview ≈ 1:1; long image / poster uses 9:16
- OG image / link preview: 1.91:1 (1200×630)
- X/Twitter: large summary 2:1
- Instagram: square 1:1, portrait 4:5, story/Reels 9:16
- YouTube: thumbnail 16:9 (1280×720)
- Pinterest: pin 2:3 (1000×1500)
- Uncached platform: look up the official doc for recommended pixels first, then ×2
