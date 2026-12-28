# Design 002: FAQ and news pages   Status: draft (submit for G2); updated 2026-12-28 with client decisions

Task: T-002-02-design. Spec: specs/002-faq-and-news-pages/spec.md (G1 approved 2026-12-28). Lane: feature.
Facts below about the existing code were checked in .agents/skills/site-builder/scripts/build-site.js, .agents/skills/site-builder/assets/backend/server.js and project/site.json.

## Architecture choice
Build-time static pages. The site-builder, which already turns project/site.json into HTML, also writes `public/faq/index.html` and `public/news/index.html` when "faq" / "news" is in `opt.pages`, plus `public/sitemap.xml` once `info.url` is set. The Node server gets three more fixed GET paths. No database, no new API, no new package, no JavaScript on the two pages. See ADR 0001 (pages) and ADR 0002 (data).

What exists today, and what changes:
| Today | After this feature |
| One `index.html`; every page is a hidden `div` shown by `#hash` JavaScript; one title for the site | faq and news are separate documents with own URL, title, description; other pages unchanged |
| news filled in the browser from `/api/news`, no dates; admin can add news | news rendered at build time from `content.news`; admin news removed |
| faq uses collapsed `<details>` | answers always visible (plain heading + text) |
| server serves `/`, `/assets/*`, `/admin`, `/api/*` | adds `/faq`, `/news`, and `/sitemap.xml` when it exists (exact paths, only if the file exists); news API removed |
| home script ignores `location.hash` on load | home script shows the page named in the hash, so `/#about` works from /faq |

## Decisions taken (2026-12-28)
The client (Negar) answered the open questions. They replace the earlier open questions 1 to 5.
1. Empty-state messages are in Persian: FAQ «هنوز سؤالی ثبت نشده است», news «هنوز خبری ثبت نشده است». REQ-002-03 and REQ-002-04 in spec.md quote English text; their wording needs a small amendment by the requirements-analyst before G2 (this design does not edit spec.md). The matching Gherkin scenarios @REQ-002-03 and @REQ-002-04 change the same way.
2. Dates are shown in the Persian (Jalali) calendar. site.json stores ISO `YYYY-MM-DD`; the builder converts at build time with the built-in `Intl.DateTimeFormat("fa-IR-u-ca-persian", {dateStyle: "long", timeZone: "UTC"})`, no new dependency (checked: Node prints 2026-12-20 as «۲۹ آذر ۱۴۰۵»). The `<time datetime>` attribute keeps the ISO value. Sorting uses the ISO value, never the displayed text.
3. DEVIATION FOR G2: no sitemap now. The client has no domain yet. `sitemap.xml` is generated only when `info.url` exists; until then it is not written and the builder prints a warning. The sitemap part of the spec's SEO line ("both pages are listed in the sitemap") is therefore explicitly deferred and is not met at launch. The rest of the SEO line (unique title and description per page, one h1) is met. Re-open when the domain is known: set `info.url`, rebuild.
4. Admin news panel: the single news source is `content.news` in site.json. The admin panel stops managing news: the news section is removed from admin.html and `GET /api/news`, `POST /api/admin/news`, `DELETE /api/admin/news/:id` are removed from the server template; `GET /api/admin/data` no longer returns `news`. Chosen because it is the simplest: it removes a second source instead of keeping two in sync, and the spec already puts a CMS or admin UI out of scope. Rejected: letting the admin write dated news at run time and rendering /news on the server per request (needs date and summary fields in the admin form, a new server renderer and OpenAPI changes, and an empty-JavaScript-free page would then depend on stored data). Because the admin data response changes, this task updates one description line in api/openapi.yaml (see API changes).
5. Ownership gap: no permission is invented here. `build-site.js` and the backend template (`.agents/skills/site-builder/assets/backend/**`) have no owner in ownership.yaml. The Orchestrator/planner assigns them to frontend-engineer (builder) and backend-engineer/api-engineer (server template) through a human-approved change to ownership.yaml, planned as a task for the plan (G3). Implementation tasks do not start before that change is approved.

## Pages and rendering strategy
| Page | Data freshness | Personalisation | SEO need | Strategy | Reason |
| /faq | changes rarely (client edits site.json) | none | yes (title, description, h1, sitemap) | static, built | simplest; nothing needs run-time data |
| /news | changes rarely | none | yes | static, built | same; sorted at build time |
| /sitemap.xml | changes with the build | none | yes | static, built, only when `info.url` is set (deferred, Decision 3) | lists the home page and enabled faq/news only |
| other pages | unchanged | unchanged | unchanged | unchanged | out of scope |
Editing content means: edit site.json, run the builder, redeploy. Same as every other content edit today.

## Data model (project/site.json; no tables, no migration)
```
content.faq  : [ { "q": string 1..200, "a": string 1..2000 } ]      // existing array, keys q and a unchanged; order = display order
content.news : [ { "title": string 1..150, "date": "YYYY-MM-DD", "summary": string 1..500 } ]   // new array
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
- Legacy sources (`opt.data["pg.faq"|"pg.news"]`, `blocks` with page faq/news) are not rendered on the new pages; the builder prints a warning if they contain text. The builder no longer writes data/news.json.
Personal data: none. Retention: not applicable (no storage).

## Rendering
Both pages are full documents with the same shell as the home page: `lang="fa" dir="rtl"`, the same inlined CSS (tokens: template font, `acc` accent colour), bundled Vazirmatn from `/assets/fonts/`, header nav, footer.
- /faq: `<title>سؤالات متداول | {brand}</title>`, meta description, `<main>`, one `<h1>سؤالات متداول</h1>`, then per item `<section class="item"><h2>{q}</h2><p>{a}</p></section>`. Order as in site.json.
- /news: `<title>اخبار و اطلاعیه‌ها | {brand}</title>`, meta description, `<h1>`, then per item (newest first) `<article class="item"><h2>{title}</h2><time datetime="{date}">{display date}</time><p>{summary}</p></article>`. The display date is built at build time with `Intl.DateTimeFormat("fa-IR-u-ca-persian", {dateStyle:"long", timeZone:"UTC"})` (Jalali; the ISO value stays in `datetime`).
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
- `content.news` empty: same with «هنوز خبری ثبت نشده است».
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
- /faq and /news contain no `<script>`, no form, no cookie, no storage, no `fetch`, no external URL: CSS inline, font from the same origin. So no request goes to another site and nothing is collected. The Persian date formatting happens at build time, not in the browser.
- The server logs no new data for these routes beyond what it already does.

## Components (new / changed)
| Component | Owner (ownership.yaml) | Change |
| .agents/skills/site-builder/scripts/build-site.js | no owner yet; to be assigned to frontend-engineer by a human-approved ownership.yaml change (Decision 5, task for G3) | validation of faq/news, page shell function, two page writers, optional sitemap writer, nav `href` rules, hash-on-load, drop the `news` client option and data/news.json |
| project/site.json | frontend-engineer | add `content.news`, placeholder FAQ items, optional `info.url` |
| project/out/** | frontend-engineer | regenerated by the builder, never hand-edited |
| server.js (template: site-builder/assets/backend/server.js) and admin.html | no owner yet; to be assigned to backend-engineer/api-engineer the same way (Decision 5) | exact-match GET routes `/faq`, `/news`, `/sitemap.xml`; same `send()` and security headers as `/`; 404 if file absent; remove news endpoints and the admin news section |
| tests/** | test-engineer | one test per Gherkin scenario (build output + running server) |

## API changes (OpenAPI operations, x-authz policy each)
- No operation is added. The new GET paths (`/faq`, `/news`, `/sitemap.xml`) serve static files and are not API operations (public, read-only, fixed paths, no parameters).
- Removed (Decision 4): `GET /api/news`, `POST /api/admin/news`, `DELETE /api/admin/news/:id`. None of them is in api/openapi.yaml, so nothing to delete there.
- Changed: `GET /api/admin/data` (x-authz: admin-only, unchanged) no longer returns `news`. The only contract edit is its `summary` line in api/openapi.yaml: "List orders, products and messages for the admin panel". Operation count and policies stay the same; check-contract.js is re-run.
- The existing contract does not list /api/products or /api/messages; that gap comes from spec 001 and is reported to the Orchestrator, not fixed here.

## Data changes (tables, migrations, constraints, indexes)
No tables, no migrations. Only site.json shape (see Data model). data/news.json is no longer written or read (Decision 4); an existing file on a deployed server is simply ignored.

## Security notes (new data, new endpoints, threats) — for the Security agent
- New data: FAQ text and news text from the client (public by design); no personal data. 
- New endpoints: `GET /faq`, `GET /news`, `GET /sitemap.xml` (only when built), exact string match on the path before the query string, files read from fixed names under public/ (no path built from the URL, so no traversal). Public, no auth, read-only. Response uses the same security headers as `/`.
- Threats and controls: (1) script injection through content: every value goes through `h()`; no raw HTML accepted; the page has no script so an escaping bug would still not execute inline code in these pages if a CSP `script-src 'none'` is sent for them (recommended for api-engineer, optional). (2) Malformed site.json crashes or garbage output: validated, exit 2 with message. (3) Sitemap leaking a staging host: URL comes only from `info.url`, which a human sets; there is no sitemap until then. (4) Open redirect / link injection: no links come from content. (5) Less attack surface: three admin/public news endpoints are removed, so the admin text inputs for news (title 150, text 5000) disappear.
- Not changed: login, orders, rate limits.

## Traceability (requirement -> design element -> planned check)
| Req | Design element | Verified by (planned) |
| REQ-002-01 | /faq static page, `content.faq` `{q,a}`, every item rendered, order kept | test: build with two items, grep /faq for both Q and A |
| REQ-002-02 | /news static page, `content.news` `{title,date,summary}`, sort date desc | test: three dates in shuffled order, check order in HTML |
| REQ-002-03 | Persian empty-state text for faq (strings constant), no item markup; spec wording amendment pending | test: `content.faq: []` |
| REQ-002-04 | Persian empty-state text for news; spec wording amendment pending | test: `content.news: []` |
| REQ-002-05 | nav generated only from `opt.pages`; no file/route/sitemap entry when absent; server 404 | test: pages `["shop","contact"]`, nav and 404 on /faq |
| REQ-002-06 | shared RTL shell, tokens, headings and landmarks, no collapsed content | wcag-22-checks html-check.js on project/out; axe at 375 and 1280 px |
| REQ-002-07 | no script, form, storage or external URL on both pages | scan-unsafe.js on project/out; test that the two HTML files contain no `<script` and no `http(s)://` except sitemap |
| NFR SEO | per-page title/description, h1; sitemap deferred (Decision 3, deviation) | test on built files; sitemap test only when `info.url` is set |
| NFR page weight | inline CSS only, no JS, no images | bundle-budget check-budget.js |

## Open problems
- Before G2: requirements-analyst amends REQ-002-03/04 and their scenarios to the Persian messages (Decision 1).
- For G2 to see: sitemap deferred (Decision 3).
- For G3: ownership.yaml change and implementation tasks (Decision 5).

## ADRs
- docs/adr/0001-faq-news-as-static-pages.md
- docs/adr/0002-faq-news-data-in-site-json.md
