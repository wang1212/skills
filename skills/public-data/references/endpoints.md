# Verified endpoint cache

Every row below was verified with a real request on **2026-12-15** (status, response shape, rate-limit headers as sent). A row states what was tested, not what should be true — re-verify on drift per the recipe in `SKILL.md`.

Environment note: five entries (huggingface, wikipedia, reddit, coingecko, coinbase) are unreachable from restricted network egresses (connect timeout / ECONNRESET) but confirmed reachable via an alternate network path the same day. Treat a connect timeout on these as a local egress problem, not an endpoint failure.

| # | Domain | Endpoint | Auth | Limits (measured/documented) |
|---|---|---|---|---|
| 1 | Tech trends | Hacker News Firebase API | none | no documented limit; be polite |
| 2 | Tech trends | GitHub REST | none | core 60/h, search 10/min (anonymous, measured) |
| 3 | Tech trends | npm downloads | none | undocumented; cache responses |
| 4 | Tech trends | PyPI JSON | none | undocumented; cache responses |
| 5 | Tech trends | PyPI Stats | none | 60 req/min (measured, shared pool) |
| 6 | Tech trends | arXiv Atom API | none | courtesy 1 req / 3 s |
| 7 | Reference | Wikimedia REST | none | polite limits |
| 8 | Community | Reddit `.json` | none | unauth bursts → 429; descriptive UA mandatory |
| 9 | Market | CoinGecko | none | free tier ~30 req/min (documented) |
| 10 | Market | Coinbase spot | none | generous; undocumented |
| 11 | Market | Frankfurter (fx) | none | ECB data; updates on ECB working days |
| 12 | Utility | Open-Meteo (weather) | none | 600 calls/10 min (measured header) |
| 13 | Utility | Nager.Date (holidays) | none | undocumented; cache per year |
| 14 | Macro | World Bank API | none | undocumented; cache per indicator |
| 15 | Tech trends | crates.io | none | descriptive UA **mandatory** (official policy) |
| 16 | Tech trends | HN Algolia Search | none | no documented hard limit; be polite |

**Pending verification**: V2EX legacy API (`https://www.v2ex.com/api/topics/hot.json`, no auth, documented 120 req/h per IP) — confirmed reachable via an alternate network path (2026-12-15) but unreachable from restricted egresses and its response shape is not yet verified from a clean network; do not add to the table until the recipe passes.

## Endpoint details

### 1. Hacker News — Firebase API
- Top / new / best stories: `https://hacker-news.firebaseio.com/v0/{topstories|newstories|beststories}.json` → JSON array of up to 500 story ids
- Item by id: `https://hacker-news.firebaseio.com/v0/item/{id}.json` → `{ id, type, title, url, score, by, time (unix), descendants (comment count) }`
- Gotchas: items must be fetched **one by one** — batch them in parallel (see `patterns.md`); `null` is returned for deleted/dead items — guard every item parse; `url` may be absent for Ask-HN text posts
- Docs: https://github.com/HackerNews/API

### 2. GitHub REST
- Repo: `https://api.github.com/repos/{owner}/{repo}` → stars, forks, archived, language
- Search: `https://api.github.com/search/repositories?q={query}&sort={stars|updated}&per_page=N` → `total_count` + items
- Limits (anonymous, measured 2026-12-15): core 60 req/h, search 10 req/min — check `x-ratelimit-remaining` and report when low; `https://api.github.com/rate_limit` shows all current budgets for free
- Gotchas: `User-Agent` header is mandatory; send `Accept: application/vnd.github+json`; "trending" has **no official API** — emulate with search (`created:>{date} sort:stars`)
- Docs: https://docs.github.com/en/rest

### 3. npm downloads
- Point: `https://api.npmjs.org/downloads/point/{last-day|last-week|last-month}/{package}` → `{ downloads, package, start, end }`
- Range: `https://api.npmjs.org/downloads/range/{start}:{end}/{package}` → daily series
- Docs: https://github.com/npm/registry/blob/main/docs/RESOURCES.md#downloads

### 4. PyPI JSON
- `https://pypi.org/pypi/{package}/json` → `info` (version, summary, requires_python, home_page) + `releases`
- Gotcha: **no download counts here** — use PyPI Stats (#5)
- Docs: https://warehouse.pypa.io/api-reference/json.html

### 5. PyPI Stats
- Recent: `https://pypistats.org/api/packages/{package}/recent` → `{ data: { last_day, last_month, last_week } }`
- Overall: `https://pypistats.org/api/packages/{package}/overall`
- Measured 2026-12-15: limit 60/min with a **shared pool** (`x-ratelimit-remaining` can be low through no fault of yours); honor `retry-after`
- Docs: https://pypistats.org/api

### 6. arXiv Atom API
- `https://export.arxiv.org/api/query?search_query={query}&max_results=N&sortBy=submittedDate` → **Atom XML** (not JSON): `feed.entry[]` with `title`, `summary`, `published`
- Query syntax: `all:"phrase"` / `cat:cs.AI` / combinations with `+AND+` / `+OR+`; URL-encode quotes
- Gotchas: **use https** (plain http may fail); courtesy limit 1 request / 3 s — sleep between calls
- Docs: https://info.arxiv.org/help/api/user-manual.html

### 7. Wikimedia REST
- Page summary: `https://{lang}.wikipedia.org/api/rest_v1/page/summary/{title}` → `{ title, extract, thumbnail, content_urls }`
- Pageviews also exist (`/metrics/pageviews/...`) under the same no-auth profile — verify per the recipe before heavy use
- Docs: https://www.mediawiki.org/wiki/Wikimedia_REST_API

### 8. Reddit `.json`
- `https://www.reddit.com/r/{subreddit}/{hot|new|top}.json?limit=N` (+ `?t=day&sort=top` for top) → `data.children[]` with `title`, `score`, `num_comments`, `permalink`
- Gotchas: send a **descriptive `User-Agent`** (generic UA → 429 quickly); unauthenticated access is best-effort — expect 429 bursts, back off and report; comment trees: append `?limit=N` per comment thread
- Docs: https://www.reddit.com/dev/api

### 9. CoinGecko
- Simple price: `https://api.coingecko.com/api/v3/simple/price?ids={ids}&vs_currencies={fiats}` → `{ bitcoin: { usd: N } }`
- Free tier ≈ 30 req/min (documented); cache price lookups within a task
- Docs: https://docs.coingecko.com/reference/simple-price

### 10. Coinbase spot
- `https://api.coinbase.com/v2/prices/{BASE}-{QUOTE}/spot` → `{ data: { amount, currency } }`
- No key, no documented limit; spot only — historical series needs auth elsewhere
- Docs: https://docs.cdp.coinbase.com/exchange/docs/rest-api

### 11. Frankfurter (fx)
- Latest: `https://api.frankfurter.dev/v1/latest?base={CUR}` → `{ date, rates: { CNY: 6.692, ... } }`
- Historical: `https://api.frankfurter.dev/v1/{yyyy-mm-dd}?base={CUR}&symbols=...`; range: `.../{start}..{end}`
- Data source: ECB reference rates; **updates on ECB working days only** (no weekend quotes)
- Docs: https://frankfurter.dev

### 12. Open-Meteo
- `https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,weather_code` → `current: { temperature_2m, ... }`
- Free non-commercial tier: 600 calls / 10 min (measured header); add `daily=` / `hourly=` params as needed
- Docs: https://open-meteo.com/en/docs

### 13. Nager.Date (public holidays)
- `https://date.nager.at/api/v3/publicholidays/{year}/{countryCode}` → array of `{ date, localName, name, global }`
- Docs: https://date.nager.at/Api

### 14. World Bank API
- Indicator: `https://api.worldbank.org/v2/country/{ISO3}/indicator/{code}?format=json&mrnev=1` → **two-element array**: `[meta, rows[]]`; `mrnev=1` returns only the most recent non-empty value
- Example code: `NY.GDP.MKTP.CD` (GDP current US$); country list: `https://api.worldbank.org/v2/country?format=json&per_page=300`
- Docs: https://datahelpdesk.worldbank.org/knowledgebase/topics/125589

### 15. crates.io
- `https://crates.io/api/v1/crates?per_page=N&sort=downloads` → `crates[]` with `id`, `downloads`, `max_version`
- Single crate: `https://crates.io/api/v1/crates/{name}`
- **Mandatory**: a descriptive `User-Agent` (official API policy — bare requests get 403)
- Docs: https://doc.rust-lang.org/crates-io.html (API policy on that page)

### 16. HN Algolia Search
- Search: `https://hn.algolia.com/api/v1/search?query={q}&tags={story|ask_hn,story|front_page}&hitsPerPage=N` → `hits[]` with `objectID`, `title`, `points`, `num_comments`, `url`, `created_at`, plus `story_text` for text posts
- Time filter: `&numericFilters=created_at_i>{unix_seconds}`; front page: `tags=front_page` (no query needed)
- Verified 2026-12-15 in a real task (7 calls): front page + `ask_hn` + monthly ritual threads are the way to read "what's hot"; **keyword relevance slices are too narrow** (phrase queries like "indie hacker" returned 3 hits ≤3 pts over 36h) — prefer tag + time filters, rank client-side
- Gotchas: hits carry a huge `_highlightResult` (full text echo) — project fields before printing; parse `hits`, not the wrapper
- Docs: https://hn.algolia.com/api

## Tested and rejected (do not retry blindly)

| Target | Result (2026-12-15) | Verdict |
| --- | --- | --- |
| Stooq CSV (stock quotes) | 403 (daily-export form) / 404 (quote form) — bot protection | key-less stock quotes have **no verified free source** in this cache; needs a keyed API or the user's own source |
| GitHub Trending | no official API, page structure unstable | emulate with `search/repositories` + `created:>{date}&sort=stars` |
| Yahoo Finance | unofficial endpoint + crumb mechanism, intermittent 401 | rejected; treat as unavailable |
| Product Hunt API v2 | requires token | excluded by the zero-auth rule |
| X/Twitter API | free tier effectively dead | excluded by the zero-auth rule |

## Beyond the cache (expansion map)

Curated public collections to mine for candidates — every candidate still goes through the verification recipe before entering the table above:

- **public-apis/public-apis** (~505k★, alive 2026-12-15) — the master directory of web APIs; most entries now require keys, filter by the zero-auth rule first — https://github.com/public-apis/public-apis
- **awesomedata/awesome-public-datasets** (~81k★, alive 2026-12-15) — static file-based datasets (not live APIs); different delivery model, use only when a snapshot is acceptable — https://github.com/awesomedata/awesome-public-datasets
