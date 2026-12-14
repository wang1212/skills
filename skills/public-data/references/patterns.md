# Fetch patterns

Discipline for turning the endpoint cache into data without wasting rate budgets or producing junk. All examples assume Node 18+ (`fetch` built in).

## Parallel item batching

List endpoints return ids/keys; the details live behind per-item calls. Fetch the list once, then batch items **in parallel with a concurrency cap** (~8) — never serially, never unbounded:

```js
const ids = await fetch(url).then(r => r.json());            // e.g. HN topstories (500 ids)
const cap = 8, out = [];
for (let i = 0; i < ids.length; i += cap) {
  const batch = await Promise.all(ids.slice(i, i + cap).map(id =>
    fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then(r => r.json())
  ));
  out.push(...batch);
}
```

Measured: 8 HN items serially ≈ 40 s; parallel batch ≈ 3 s.

## Client identity

Send a **descriptive `User-Agent` on every request** — some endpoints enforce it, all of them benefit from it when debugging:

```js
const UA = { "User-Agent": "public-data-skill/0.1 (+https://github.com/wang1212/skills)" };
```

- GitHub and crates.io: mandatory (403 without it)
- Reddit: mandatory in practice (generic UA → fast 429)

## Timeouts and retries

- Always set a timeout: `signal: AbortSignal.timeout(15000)`
- Network error (`fetch failed` / `UND_ERR_CONNECT_TIMEOUT` / `ECONNRESET`): retry **once**; if it fails again on a documented-good endpoint, classify as *restricted egress* and report — see below
- HTTP 429/503: honor `Retry-After` when present; otherwise back off (2 s, 8 s) and stop after two retries — a throttled endpoint is a finding, not an enemy
- GitHub: check `x-ratelimit-remaining` on every response; when it hits single digits, stop batch reads and say how many calls are left

## Pagination shapes

| Shape | Endpoints | Handle as |
| --- | --- | --- |
| Full list, no pagination | HN stories | one call |
| Page/`per_page` | GitHub search, World Bank | loop `page++` until fewer than `per_page` results |
| Cursor (`after`) | Reddit (`data.after`) | loop while cursor non-null, cap iterations |
| Range | npm `range/{start}:{end}` | one call with explicit window |

## Parsing pitfalls

- **arXiv is Atom XML**, not JSON — parse the `feed.entry[]` tree; URL-encode query phrases
- **HN returns `null`** for deleted/dead items — guard each item before reading fields
- **World Bank returns a two-element array** `[meta, rows[]]` — the data is in index 1
- **pypistats recent** nests under `data: { last_day, last_month, last_week }`
- **GitHub search** wraps results in `items`, total in `total_count` — `total_count` is not the result count
- Counting CJK text from raw bytes: locale-dependent tools miscount multibyte characters — use a UTF-8-aware tool (`perl -CSD`, `LC_ALL=en_US.UTF-8`)

## Restricted-network egress

`UND_ERR_CONNECT_TIMEOUT` or `ECONNRESET` on an endpoint that is documented and previously verified usually means **the current network cannot reach it**, not that the endpoint is broken.

- Do not conclude "endpoint dead" from one egress
- Retry via another network path if available (a fetch-through-proxy tool, a different host); if that succeeds, record it and continue
- If no alternate path exists, report the fact as `unreachable from current network (endpoint verified YYYY-MM-DD)` — the verification date is what keeps this honest

## What not to do

- No speculative bulk calls "while we're at it" — every call burns a shared anonymous budget (GitHub: 60/h across the whole IP)
- No scraping HTML when an API exists; no retry storms against 429/403
- No silent caching of results across tasks without a timestamp — stale data presented as live is fabrication
