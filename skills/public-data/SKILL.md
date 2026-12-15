---
name: public-data
description: >-
  Fetch live data from free, no-auth public APIs and hand back a provenance-
  backed material list (every number carries value, unit, source URL, and
  fetch timestamp). Use whenever a task needs real live facts — trending
  stories, repo and package stats, paper metadata, exchange rates, crypto
  prices, holidays, weather, country indicators — for cards, posts,
  reports, or any zero-fabrication output. Covers endpoint choice, parallel
  fetching, rate-limit discipline, and provenance reporting. Do not use for
  data behind logins or API keys, for scraping protected sites, or for
  static file downloads.
  Triggers: fetch data, public api, live data, hacker news, github stats,
  download counts, trending, exchange rate, crypto price, holidays,
  weather, world bank, package stats.
metadata:
  version: 0.1.0
---

# public-data

## When to use / not to use

Use: the task needs **live facts from the open web** — trending lists, project/package statistics, paper metadata, market rates, calendar or weather data — and those facts will feed a downstream artifact (cards, articles, reports) or an analysis.

Do not use:
- Data behind logins, API keys, or paid tiers — a 401/403 that means "needs credentials" is a hard stop: tell the user, never hunt for or guess keys
- Scraping pages that actively defend themselves (bot walls, 403-on-bare-fetch) — the endpoint cache records tested-and-rejected cases so nobody retries dead ends
- Large static dataset downloads — see the file-based collections in the expansion map

## Output contract

The deliverable is a **material list**: every fact = value + unit + endpoint + source URL + `fetched_at` (UTC). The full format and the failure reporting rules live in `references/provenance.md` — including the **result-digest shape** required when the consumer is a person (answer first, grouped ranked items, coverage statement, visible failures, freshness stamp). Two absolute rules:

- **Zero fabrication** — a failed or unreachable fetch is reported as a failure with its reason; numbers are never estimated from stale memory or plausible guesses
- **Provenance or nothing** — a number without a source URL and timestamp is not a fact, it is noise; drop it

## Workflow

**Phase 1 · Plan first (confirmation gate, always required)**

1. **Read intent, propose a fetch plan**: on receiving a request, present the plan before any network call. The plan includes —
   - Endpoint list: which cached endpoints and why (cite the row in `references/endpoints.md`); anything outside the cache is named as a pre-verification step using the recipe below, never fetched inside the task
   - Fields to extract: the concrete fields/facts the material list will carry
   - Call budget: how many requests, against which scarce limits (e.g. GitHub search 10 req/min) — bulk fetches state their cost up front
   - Output shape: the material-list format and the freshness tiers to expect
   - A single-fact lookup may state all of this in one sentence — the gate is about confirmation, not ceremony
2. **Fetch only after confirmation**: the confirmed scope is binding, literally — the plan presents the endpoints and fields, and the user's answer authorizes exactly that. If the reply reaches beyond the plan (an aggregate like "都要 / all", a custom phrase, an ambiguous shorthand), restate the interpretation and get an explicit yes. Never silently widen it: more endpoints, more fields, more calls than confirmed is a violation. **Before confirmation: no network calls** — reading the cache and reference files is free; rate budget is not

**Phase 2 · Fetch**

3. **Fetch** per `references/patterns.md`: parallel item batching, mandatory descriptive `User-Agent`, timeouts, retry-on-429 with backoff, read the rate-limit headers
4. **Parse and emit** the material list per `references/provenance.md`; feed it directly to the requesting task (e.g. `social-card` consumes it as the number layer)
5. **Report failures as findings**: endpoint down, rate-limited, or unreachable from the current network are all legitimate outcomes — name them, cite the attempt

## Verification recipe (adopting a new endpoint)

1. Real request with the exact call a task would make; record HTTP status, response shape (one concrete example), rate-limit headers as sent
2. Read the official API docs page; record the URL and the documented limits if any
3. Add a row to `references/endpoints.md` with the verified date; move any contradicting old claims out — the cache states what was tested, not what should be true
4. Re-verify on drift: schema change, new 4xx/5xx pattern, or a limit different from the cached one invalidates the row until re-tested

## Hard rules

- **Zero-auth only**: the cache holds free, key-less, publicly documented APIs. If a task needs keyed data, say so and stop — do not route around auth
- **Be a polite client**: descriptive `User-Agent` on every request (GitHub and crates.io enforce this, Reddit needs it); honor `Retry-After`; never hammer a 429/503
- **Budget the scarce limits**: GitHub search = 10 req/min anonymous, core = 60 req/h — batch reads, never speculatively burn calls
- **Timeout ≠ dead**: `UND_ERR_CONNECT_TIMEOUT` / `ECONNRESET` on a documented-good endpoint usually means the current network egress is restricted, not that the endpoint died; retry via another network path or report it as unreachable-from-here — do not conclude the endpoint is broken and do not fabricate
- **Freshness is part of the fact**: trending lists and prices go stale in minutes, download counts daily, holidays and GDP yearly — the material list marks the expected staleness per fact

## Reference files

| File | Content |
| --- | --- |
| `references/endpoints.md` | Verified endpoint cache (15 entries + tested-and-rejected table + expansion map), per-endpoint URL templates, limits, gotchas, docs links |
| `references/patterns.md` | Fetch discipline: parallel batching, pagination shapes, retry/backoff, UA rules, parsing pitfalls, restricted-network handling |
| `references/provenance.md` | Material-list output contract: fact format, failure reporting, freshness tiers, multi-source conflicts, downstream hand-off |
