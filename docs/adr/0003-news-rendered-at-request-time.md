# ADR 0003: /news is rendered by the server at request time (seed from site.json plus admin store)

Status: proposed (approved when G2 is approved)   Task: T-002-02-design   Spec: 002 (REQ-002-08, REQ-002-02, REQ-002-04, REQ-002-07)
Amends: ADR 0001 (for /news), ADR 0002 (admin news kept)

## Context
Client decision 2026-12-28: the shop admin must add and delete news in the admin panel, and a new item must appear on /news without rebuilding the site.
Facts checked in .agents/skills/site-builder/assets/backend/server.js, admin.html and scripts/build-site.js:
- The endpoints `GET /api/news`, `POST /api/admin/news`, `DELETE /api/admin/news/:id` and the admin news section exist from spec 001; the store is data/news.json, written by the server (atomic rename). They were not in api/openapi.yaml.
- The server is one dependency-free Node process; admin auth (Basic, timing-safe, lockout, `x-admin` header) exists.
- Today the builder rewrites data/news.json on every build from legacy sources; an admin item would be lost on rebuild.
- The server has no access to site.json at run time (only the built output is deployed).
- The page must work without JavaScript, make no third-party request, show Jalali dates, newest first, escape all values.

## Options
A. Static /news, admin write triggers a rebuild. The builder is not part of the deployed output and needs site.json; running it from the server is new, heavy and risky. Rejected.
B. Static shell, the browser fetches `/api/news` and renders. Page is empty without JavaScript and for crawlers and the automated checks; REQ-002-07 and the SEO line become weaker. Rejected.
C. Server renders /news on each request: shell and seed come from the builder, admin items from data/news.json, merged and sorted, escaped, date by `Intl`. Plain HTML, no JavaScript. One small file read per request.
D. Like C, but the server writes a static /news file after each admin write (write-through). Faster to serve, but one more moving part (stale file if a write fails). Kept as a later optimisation, not needed at shop traffic.

## Decision
C. It is the smallest change that meets REQ-002-08 and keeps the page script-free:
- The builder writes `public/news/index.html` (shell with a `<!--NEWS_LIST-->` marker) and `news-seed.json` (items of `content.news` and the Persian empty text) next to server.js, and no longer writes data/news.json (data/ is run-time state; a deploy must keep it).
- `GET /news` reads the two files, merges (all items by `date` desc; same date: admin items first, then seed order), formats the date with `Intl.DateTimeFormat("fa-IR-u-ca-persian", {dateStyle:"long", timeZone:"UTC"})`, escapes with one function, answers `Cache-Control: no-store` and a CSP with no script source.
- Admin news keeps the existing endpoints; the record becomes `{id,title,summary,date}` (title 1..150, summary 1..500, rejected not cut, 200 items max, 4 KB body, server sets id and date in Asia/Tehran, `limit()` added). Old `{id,title,text}` records are read as `summary = text`.
- /faq stays build-time static (ADR 0001).
Would change if: traffic grows (then D or a short in-memory cache cleared on admin write), or the client wants back-dated news (add an optional validated `date` field), or news must be edited by several admins with history (then a database).

## Consequences
- /news needs the running server; opening the built file from disk shows the shell with the marker and no list (preview must use the server). The test for REQ-002-08 therefore runs against a started server.
- Stored-XSS is the new main risk: escaping, no HTML input, strict CSP, test with payloads (see design.md Security notes).
- Seed items (site.json) cannot be deleted in the admin panel; the panel says so.
- Backups must include data/news.json (and data/ in general); redeploys must not overwrite data/.
- Ownership: builder, server template and admin.html have no owner in ownership.yaml; a human-approved change is needed before the G3 tasks (design.md Decision 5).
- Contract: the three news operations and GET /news, GET /faq are now in api/openapi.yaml with x-authz.
