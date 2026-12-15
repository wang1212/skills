# Provenance contract

The skill's deliverable is a **material list**: structured facts, each fully sourced, ready for a downstream task to consume (cards, articles, reports, analysis). This file defines the format and the honesty rules.

## Fact format

Every fact carries six fields:

```
- value: 287 GB
  unit: bytes written (cumulative)
  endpoint: github-issue (via api.github.com)
  source: https://github.com/google-antigravity/antigravity-cli/issues/1641
  fetched_at: 2026-12-15T14:02Z
  freshness: stable (issue body, edit-dated by author)
```

Markdown is the default presentation; when the consumer is another agent or a script, emit the same structure as JSON.

## Failure reporting

Failures are findings and go into the list, never around it:

```
- value: UNAVAILABLE
  reason: HTTP 429 after 2 backoff retries (Retry-After absent)
  endpoint: pypistats-overall
  attempted_at: 2026-12-15T14:05Z
```

- `UNAVAILABLE` entries never carry a guessed number alongside them
- A restricted-egress timeout is reported as `unreachable from current network (endpoint verified YYYY-MM-DD)` — cite the cached verification date so the consumer can distinguish "endpoint down" from "this network is blocked"

## Freshness tiers

Every fact is stamped with the staleness the consumer should assume:

| Tier | Expected staleness | Examples |
| --- | --- | --- |
| `live` | minutes | trending story ranks, crypto spot, story scores |
| `daily` | 1 day | download counts, weather forecasts |
| `weekly` | up to a week | package release metadata, repo stars |
| `stable` | months/years or edit-dated | holidays (per year), GDP (per year), article/issue bodies |

Downstream rule: a `live` fact consumed an hour later must be re-fetched, not reused silently.

## Multi-source conflicts

When two endpoints disagree on the same fact (e.g. two fx sources), **report both values with both sources** and mark the conflict — never pick silently. If one source is clearly more authoritative (ECB rates vs a mirror), say which and why in one sentence.

## Derivation

Arithmetic on fetched facts (a ratio, a per-hour rate, a sum) is allowed and must be labeled as derived:

```
- value: ~11,000×
  derived: 287 GB ÷ 25 MB (both fetched, sources above)
  fetched_at: inherited from inputs
```

Anything that cannot be computed from fetched facts does not exist. Estimated, remembered, or "surely around" numbers violate the zero-fabrication rule — leave them out.

## Result digest (the human-facing shape)

The material list feeds machines. When the consumer is a person, the answer is wrapped in a **digest** with this fixed shape:

1. **Answer first**: one line stating the takeaway — the "so what" of the data. Never start with process narration
2. **Grouped, ranked items**: group by sub-question; within a group sort by the strength metric (points / comments / score). Every item = title + one strength number + one sentence of why it matters + source URL
3. **Coverage statement**: which sources succeeded and which failed, placed where the reader decides how much to trust the answer — near the items, not buried at the end
4. **Failures visible**: every `UNAVAILABLE` source appears in the digest as one line, not only in the machine list
5. **Freshness stamp**: `fetched_at` and the dominant freshness tier, once, top or bottom

Hard rule: **the digest carries results only**. Fetch methods, retries, endpoint choices, and cache updates belong to the transcript and the cache — they never appear in the digest. A reader who wants methodology asks for it; a reader who asked a question gets the answer.
