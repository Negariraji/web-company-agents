# Design 002: FAQ and news pages   Status: draft (submit for G2); revision 3 (2026-12-28): admin news kept, /news rendered at request time (REQ-002-08)

Task: T-002-02-design. Spec: specs/002-faq-and-news-pages/spec.md (G1 approved 2026-12-28). Lane: feature.
Facts below about the existing code were checked in .agents/skills/site-builder/scripts/build-site.js, .agents/skills/site-builder/assets/backend/server.js and project/site.json.

## Architecture choice
Two real pages, two rendering strategies (hybrid). No database, no new package, no JavaScript on the two pages.
- /faq: build-time static. The site-builder, which already turns project/site.json into HTML, writes `public/faq/index.html` when "faq" is in `opt.pages` (ADR 0001).
- /news: rendered by the Node server at request time (ADR 0003, which amends ADR 0001 for this page). The builder writes only the page shell `public/news/index.html` (header, nav, footer, `<!--NEWS_LIST-->` marker) and `news-seed.json` (items of `content.news` plus the empty-state text). On each GET /news the server reads `data/news.json` (items added by the admin), merges them with the seed, sorts newest first, formats the Jalali date with `Intl`, escapes every value and puts the list into the shell. A news item added in the admin panel is therefore on /news at the next request, with no rebuild (REQ-002-08).
- `public/sitemap.xml` only once `info.url` is set (deferred, Decision 3). The server gets exact GET paths `/faq`, `/news` (and `/sitemap.xml` when the file exists).
Data: ADR 0002 (as amended: site.json seed plus admin store).

What exists today, and what changes:
| Today | After this feature |
| One `index.html`; every page is a hidden `div` shown by `#hash` JavaScript; one title for the site | faq and news are separate documents with own URL, title, description; other pages unchanged |
| news filled in the browser from `/api/news`, no dates; admin can add news (title, text) | /news is server-rendered per request: seed `content.news` (site.json) plus admin-added items (data/news.json), each with title, date, summary; admin can still add and delete news |
| faq uses collapsed `<details>` | answers always visible (plain heading + text) |
| server serves `/`, `/assets/*`, `/admin`, `/api/*` | adds `/faq` (file), `/news` (rendered per request), and `/sitemap.xml` when it exists (exact paths); the news API and admin panel stay, with a stricter news record |
| home script ignores `location.hash` on load | home script shows the page named in the hash, so `/#about` works from /faq |

## Decisions taken (2026-12-28)
The client (Negar) answered the open questions. They replace the earlier open questions 1 to 5.
1. Empty-state messages are in Persian: FAQ «هنوز سؤالی ثبت نشده است», news «هنوز خبری ثبت نشده است». REQ-002-03 and REQ-002-04 in spec.md quote English text; their wording needs a small amendment by the requirements-analyst before G2 (this design does not edit spec.md). The matching Gherkin scenarios @REQ-002-03 and @REQ-002-04 change the same way.
2. Dates are shown in the Persian (Jalali) calendar. site.json stores ISO `YYYY-MM-DD`; the builder converts at build time with the built-in `Intl.DateTimeFormat("fa-IR-u-ca-persian", {dateStyle: "long", timeZone: "UTC"})`, no new dependency (checked: Node prints 2026-12-20 as «۲۹ آذر ۱۴۰۵»). The `<time datetime>` attribute keeps the ISO value. Sorting uses the ISO value, never the displayed text.
3. DEVIATION FOR G2: no sitemap now. The client has no domain yet. `sitemap.xml` is generated only when `info.url` exists; until then it is not written and the builder prints a warning. The sitemap part of the spec's SEO line ("both pages are listed in the sitemap") is therefore explicitly deferred and is not met at launch. The rest of the SEO line (unique title and description per page, one h1) is met. Re-open when the domain is known: set `info.url`, rebuild.
4. Admin news kept (client decision, reverses the earlier removal; spec REQ-002-08, being added by the requirements-analyst): the shop admin can add and delete news in the admin panel, and an added item appears on /news without rebuilding the site. Chosen: /news is rendered by the server on every request from `data/news.json` merged with the seed `content.news` of site.json (ADR 0003). The existing endpoints stay: `GET /api/news`, `POST /api/admin/news`, `DELETE /api/admin/news/:id`, and `GET /api/admin/data` keeps returning `news`. Changes to them are small: a news item is now `{id, title, summary, date}` (the form field `text` is renamed `summary`; the server sets `date`), title is required, limits are rejected with 400 instead of silently cut (see Data model and Security notes). These operations existed from spec 001 but were missing in api/openapi.yaml; they are now in the contract. Rejected: build-time only (admin items would need a rebuild), browser-side fetch of /api/news (empty page without JavaScript, nothing for crawlers or the automated checks).
5. Ownership gap: no permission is invented here. `build-site.js` and the backend template (`.agents/skills/site-builder/assets/backend/**`) have no owner in ownership.yaml. The Orchestrator/planner assigns them to frontend-engineer (builder) and backend-engineer/api-engineer (server template) through a human-approved change to ownership.yaml, planned as a task for the plan (G3). Implementation tasks do not start before that change is approved.

## Pages and rendering strategy
| Page | Data freshness | Personalisation | SEO need | Strategy | Reason |
| /faq | changes rarely (client edits site.json) | none | yes (title, description, h1, sitemap) | static, built | simplest; nothing needs run-time data |
| /news | changes any time by the admin (REQ-002-08) | none | yes | server-rendered per request (shell from the builder, list from data/news.json + seed), `Cache-Control: no-store` | must show admin edits without a rebuild; low traffic, one small file read; still plain HTML, no script |
| /sitemap.xml | changes with the build | none | yes | static, built, only when `info.url` is set (deferred, Decision 3) | lists the home page and enabled faq/news only |
| other pages | unchanged | unchanged | unchanged | unchanged | out of scope |
Editing FAQ, seed news or the page list means: edit site.json, run the builder, redeploy (as every other content edit today). Adding or deleting news means: use the admin panel, nothing else.

## Data model (project/site.json; no tables, no migration)
```
content.faq  : [ { "q": string 1..200, "a": string 1..2000 } ]      // existing array, keys q and a unchanged; order = display order
content.news : [ { "title": string 1..150, "date": "YYYY-MM-DD", "summary": string 1..500 } ]   // new array; SEED items, edited in site.json, copied by the builder to news-seed.json, not deletable in the admin panel
data/news.json (server runtime store, existing file, JSON array)
             : [ { "id": int, "title": string 1..150, "summary": string 1..500, "date": "YYYY-MM-DD" } ]   // items added in the admin panel; id = max id + 1; date set by the server (today in Asia/Tehran); at most 200 items
news-seed.json (builder output next to server.js, NOT inside data/)
             : { "emptyText": "هنوز خبری ثبت نشده است", "items": [ same shape as content.news ] }
opt.pages    : array of ids from shop, about, news, faq, contact     // existing; decides pages and nav
info.url     : optional "https://host" (no path)                     // new, only for sitemap.xml; absent at launch (no domain yet)
```
Rules, enforced by the builder (a violation stops the build with exit 2 and a message naming the array and index; never a stack trace):
- Missing `content.faq` / `content.news` is treated as `[]`. Not an array, a non-string field, an empty field or a length over the limit is an error. Max 100 FAQ items and 200 news items.
- `date` must match `^\d{4}-\d{2}-\d{2}$` and be a real calendar date (2026-02-30 is an error).
- News is sorted by date descending (string compare is correct for ISO dates). Items with the same date keep their site.json order. FAQ keeps site.json order (spec open question 4, recommendation).
- All text is HTML-escaped with the builder's existing `h()` helper. Newlines in `a` and `summary` become separate `<p>`. No HTML, Markdown or links inside content.
- `content.news[].summary` is the only body text; there is no detail page (out of scope).
- Empty-field placeholders: launch with the placeholders from open question 1 in content.faq (marked with the existing "[...]" convention so a reviewer can see them) and with `content.news: []`.
- Legacy sources (`opt.data["pg.faq"|"pg.news"]`, `blocks` with page faq/news) are not rendered on the new pages; the builder prints a warning if they contain text. The builder no longer writes data/news.json: data/ is run-time state owned by the server, so a rebuild or redeploy must never overwrite it (today the builder rewrites it from the legacy sources, which would erase admin news; this must stop). The seed goes to news-seed.json instead.
Admin news rules (server, on POST /api/admin/news): body must be JSON object; `title` and `summary` are strings, trimmed, 1..150 and 1..500 characters, otherwise 400 with a Persian message (no silent truncation); control characters other than newline are removed; plain text only, escaped on output; the server sets `id` and `date`; more than 200 stored items gives 409. Legacy records `{id,title,text}` written by spec 001 are read as `summary = text` (shown cut to 500 characters on /news) and, having no date, are shown without a date after all dated items.
Merge and order on /news: all items (seed + admin) sorted by `date` descending; same date: admin items first (higher id first), then seed items in site.json order; items without date last.
Personal data: none. Retention: admin news stays until the admin deletes it; no personal data is stored.

## Rendering
Both pages are full documents with the same shell as the home page: `lang="fa" dir="rtl"`, the same inlined CSS (tokens: template font, `acc` accent colour), bundled Vazirmatn from `/assets/fonts/`, header nav, footer.
- /faq: `<title>سؤالات متداول | {brand}</title>`, meta description, `<main>`, one `<h1>سؤالات متداول</h1>`, then per item `<section class="item"><h2>{q}</h2><p>{a}</p></section>`. Order as in site.json.
- /news: the shell (written by the builder) has `<title>اخبار و اطلاعیه‌ها | {brand}</title>`, meta description, `<main>`, `<h1>` and the marker `<!--NEWS_LIST-->`. At request time the server replaces the marker with, per item (newest first), `<article class="item"><h2>{title}</h2><time datetime="{date}">{display date}</time><p>{summary}</p></article>`, or with `<p>{emptyText}</p>` when there is no item. Display date: `Intl.DateTimeFormat("fa-IR-u-ca-persian", {dateStyle:"long", timeZone:"UTC"})` at render time on the server (Jalali; ISO value in `datetime`); if Intl fails the ISO date is shown. Every value goes through one `escapeHtml` function (& < > " '); newlines in `summary` become separate `<p>`. The response header is `Cache-Control: no-store` and a strict CSP: `default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` (so even an escaping bug could not run a script).
- Other pages in the home document are unchanged; `faq` and `news` are no longer `data-pg` blocks there, and the client option `news` of `apiClient` is switched off so the browser never replaces the news content.
- Layout: the existing responsive rules (breakpoint 760 px). `.item` blocks stack; nothing fixed-width, so 375 px and 1280 px both work.

## Nav behaviour
- The nav is generated from `opt.pages` only (verified: the current builder maps `pgs` and nothing else; unknown ids stop the build with exit 2). REQ-002-05 therefore holds for every page, and the same function renders the nav on home, /faq and /news.
- Links: `home` and the SPA pages (`shop`, `about`, `contact`, custom) are `#id` on the home page and `/#id` on /faq and /news; `faq` and `news` are always real links `/faq` and `/news`; the logo goes to `/`. Click interception in the home script only touches `a[href^="#"]`, so the real links navigate normally.
- Current page link gets `aria-current="page"`.
- If "faq" is not in opt.pages: no link, no file, no sitemap entry, and the server answers 404 (the file does not exist), even if `content.faq` has items.
- Order of links follows opt.pages order (as today).

## Empty states
- `content.faq` empty: the page keeps the h1 and shows one plain paragraph «هنوز سؤالی ثبت نشده است», no item markup.
- No news at all (seed empty and no admin items): same with «هنوز خبری ثبت نشده است», taken from `news-seed.json` `emptyText` (one source: the builder constant). The state is decided at request time, so deleting the last item in the admin panel brings the empty message back.
- Persian per Decision 1; spec.md REQ-002-03/04 still quote English and need the requirements-analyst amendment before G2.
- Strings live in one constant object at the top of the new builder code so changing them is a one-line edit.

## Accessibility (REQ-002-06)
- One h1 per page, h2 per item, landmarks `header > nav`, `main`, `footer`; the nav is short and comes first, so no skip link is needed.
- No interactive widgets on the content: keyboard reach is just the nav links (native focus). This is why the collapsed `<details>` is not reused: hidden answers add a control, hide text from the check and from tests that expect to "see" the answer.
- Contrast: reuse template ink/background pairs; accent colour is used for borders and the date, and the date text uses ink colour to avoid a low-contrast accent on the soft/night templates. Verify with the wcag-22-checks run on project/out after build.
- `<time>` carries `datetime`; `lang="fa"` on html; `dir="rtl"`; the Latin/number-only brand parts use `<bdi>` where they appear (existing practice).
- Respect `prefers-reduced-motion` (existing rule). No animation is added.

## SEO
- Unique `<title>` and `<meta name="description">` per page (description: «پاسخ سؤالات متداول {brand}» / «آخرین اخبار و اطلاعیه‌های {brand}»), one h1, readable without JavaScript.
- `sitemap.xml`: written only when `info.url` is set; it then lists `{info.url}/`, and `{info.url}/faq`, `{info.url}/news` when enabled (`lastmod` for news = newest item date). Without `info.url` it is not written and a warning is printed. This is the deviation in Decision 3.
- A `Sitemap:` line in robots.txt is not added (no robots.txt exists; not required by the spec).

## Privacy (REQ-002-07)
- /faq and /news (the server-rendered result too) contain no `<script>, no form, no cookie, no storage, no `fetch`, no external URL: CSS inline, font from the same origin. So no request goes to another site and nothing is collected. The Persian date formatting happens on the server (at render time for /news; /faq has no dates), not in the browser. The admin panel (admin.html) is a separate page and is not covered by this requirement.
- The server logs no new data for these routes beyond what it already does.

## Components (new / changed)
| Component | Owner (ownership.yaml) | Change |
| .agents/skills/site-builder/scripts/build-site.js | no owner yet; to be assigned to frontend-engineer by a human-approved ownership.yaml change (Decision 5, task for G3) | validation of faq/news, page shell function, /faq writer, /news shell writer with marker, `news-seed.json` writer, optional sitemap writer, nav `href` rules, hash-on-load, drop the `news` client option, STOP writing data/news.json |
| project/site.json | frontend-engineer | add `content.news` (seed), placeholder FAQ items, optional `info.url` |
| project/out/** | frontend-engineer | regenerated by the builder, never hand-edited |
| server.js (template: site-builder/assets/backend/server.js) | no owner yet; to be assigned to backend-engineer/api-engineer the same way (Decision 5) | exact-match GET `/faq` (file), `/news` (render per request: read data/news.json + news-seed.json, merge, sort, escape, Intl date), `/sitemap.xml` if present; news record `{id,title,summary,date}` with validation, 409 at 200 items, legacy `text` read as `summary`; `limit()` on admin news POST/DELETE; same `send()` and security headers, plus the /news CSP and no-store |
| admin.html (same template folder) | no owner yet; same G3 assignment | news section kept; form fields title (maxlength 150) and summary (maxlength 500, counter); list shows title and date; note "items from site.json cannot be deleted here"; empty state; delete button per item |
| tests/** | test-engineer | one test per Gherkin scenario (build output + running server), plus REQ-002-08 flow below |

## API changes (OpenAPI operations, x-authz policy each)
All are now in api/openapi.yaml (contract checked with check-contract.js).
| Operation | x-authz | Status |
| GET /api/news | public | existing (spec 001), newly documented; returns admin-added items only (JSON), kept for compatibility, nothing in the pages uses it any more |
| POST /api/admin/news | admin-only | existing, newly documented; body `{title, summary}`; 201, 400, 401, 403, 409, 413, 415, 429 |
| DELETE /api/admin/news/{id} | admin-only | existing, newly documented; 200, 401, 403, 429 |
| GET /api/admin/data | admin-only | existing; summary updated; still returns `news` |
| GET /news | public | new contract entry (HTML, server-rendered); 200, 404 when news is not in opt.pages |
| GET /faq | public | new contract entry (HTML, static file); 200, 404 when faq is not in opt.pages |
- `/sitemap.xml` is not an API operation and is not listed (it does not exist until `info.url` is set).
- Both POST and DELETE need Basic admin auth and the `x-admin: 1` header (existing forgery guard). Default deny: every other /api/admin path is 404 or 401.
- Contract gap from spec 001, not fixed here: /api/products, /api/messages, /api/admin/products are still missing in api/openapi.yaml; reported to the Orchestrator.

## Data changes (tables, migrations, constraints, indexes)
No tables, no migrations. `data/news.json` keeps its place and meaning (admin store); its record changes from `{id,title,text}` to `{id,title,summary,date}`, with no migration: old records are read as `summary = text` (compatibility rule in Data model). New builder output `news-seed.json`. Concurrency: the server is a single Node process and each write is read-modify-write in one synchronous step after the body is parsed, with atomic rename (existing `write()`), so two admin requests cannot interleave.

## Security notes (new data, new endpoints, threats) for the Security agent
- New data: FAQ text and news text from the client and the admin (public by design); no personal data.
- Endpoints: `GET /faq`, `GET /news` (exact match, no path built from the URL, so no traversal), `GET /sitemap.xml` when built; public, read-only. Existing and now documented: `GET /api/news` (public), `POST /api/admin/news` and `DELETE /api/admin/news/:id` (admin-only: Basic auth with timing-safe compare, lockout after 5 failures in 10 minutes, `x-admin` header against cross-site requests; all existing).
- Threats and controls:
  1. Stored XSS through admin news (the main new risk, because /news now prints data written at run time): the server escapes `& < > " '` for every value in one function, accepts no HTML or Markdown, builds no link from content, and sends a CSP with `default-src 'none'` and no script source for /news. The admin panel already displays news with `textContent`. Test: add `<img src=x onerror=alert(1)>` and `<script>` as title and summary, check /news contains the escaped text and no tag.
  2. Input validation: types checked, title 1..150, summary 1..500, trimmed, control characters removed, over-limit gives 400 (not silent cut), body at most 4 KB (was 20 KB), JSON only (415), max 200 stored items (409) so the file and the page cannot grow without limit.
  3. Rate limits: admin routes are behind the login lockout, but POST/DELETE have no per-minute limit today; the design requires the existing `limit()` (10 per minute per address) on admin news POST and DELETE. /news is public and read per request: one small file read, no limit needed at shop traffic; the response is `no-store`, so a later change may add a short in-memory cache that the admin write clears.
  4. Server render fails (corrupt data/news.json): the server catches it, shows the seed items only, logs the error, and never prints a stack trace. Missing news-seed.json: 404 for /news (news not enabled).
  5. A rebuild or redeploy overwriting data/news.json would delete admin news: the builder must stop writing it (task for the builder owner); the deploy note must say "keep data/".
  6. Sitemap leaking a staging host: URL only from `info.url`, set by a human; none until then.
- Not changed: login, orders, messages, existing rate limits.

## Traceability (requirement -> design element -> planned check)
| Req | Design element | Verified by (planned) |
| REQ-002-01 | /faq static page, `content.faq` `{q,a}`, every item rendered, order kept | test: build with two items, grep /faq for both Q and A |
| REQ-002-02 | /news page, items `{title,date,summary}` from seed + admin store, merged and sorted date desc (rules in Data model) | test: three dates in shuffled order across seed and admin items, check order in HTML |
| REQ-002-08 | admin news panel + `POST /api/admin/news`, `DELETE /api/admin/news/{id}` (admin-only, x-authz); /news rendered per request from data/news.json + seed (ADR 0003); validation and escaping per Security notes | test (running server, no rebuild): POST news with admin auth, then GET /news shows it with a Jalali date; DELETE it, GET /news no longer shows it; without auth POST and DELETE give 401; XSS payload is escaped; over-length gives 400 |
| REQ-002-03 | Persian empty-state text for faq (strings constant), no item markup; spec wording amendment pending | test: `content.faq: []` |
| REQ-002-04 | Persian empty-state text for news, decided at request time (also after the last admin item is deleted); spec wording amendment pending | test: seed empty and no admin items; then delete the last admin item |
| REQ-002-05 | nav generated only from `opt.pages`; no file/route/sitemap entry when absent; server 404 | test: pages `["shop","contact"]`, nav and 404 on /faq |
| REQ-002-06 | shared RTL shell, tokens, headings and landmarks, no collapsed content | wcag-22-checks html-check.js on project/out; axe at 375 and 1280 px |
| REQ-002-07 | no script, form, storage or external URL on both pages (server-rendered /news included); CSP without script | scan-unsafe.js on project/out; test on the HTTP response of /faq and /news: no `<script`, no `http(s)://`, CSP header present |
| NFR SEO | per-page title/description, h1; sitemap deferred (Decision 3, deviation) | test on built files; sitemap test only when `info.url` is set |
| NFR page weight | inline CSS only, no JS, no images; /news adds one small file read | bundle-budget check-budget.js |

## Open problems
- Before G2: requirements-analyst adds REQ-002-08 and amends REQ-002-03/04 and their scenarios to the Persian messages (Decision 1). REQ-002-02 text should say news comes from site.json and the admin panel.
- For G2 to see: sitemap deferred (Decision 3); /news is no longer static (ADR 0003), so it depends on the running server and on data/ being kept across deploys.
- Admin-added news has no editable date: the server sets today's date (Asia/Tehran). If the client wants back-dated or scheduled news, a date field is a small addition (question for the client, not blocking).
- For G3: ownership.yaml change (builder, backend template, admin.html have no owner) and implementation tasks, including "builder stops writing data/news.json" (Decision 5).
- Contract gap from spec 001 (/api/products, /api/messages, /api/admin/products not in openapi.yaml) is open; reported to the Orchestrator.
- Backup of data/news.json is the operator's job (not covered by this design; devops).

## ADRs
- docs/adr/0001-faq-news-as-static-pages.md (amended: /faq static, /news by ADR 0003)
- docs/adr/0002-faq-news-data-in-site-json.md (amended: seed in site.json plus admin store)
- docs/adr/0003-news-rendered-at-request-time.md
