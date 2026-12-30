# Design 003: Template library and landing image slots   Status: draft (submit for G2)

Task: T-003-02-design. Spec: specs/003-template-library-and-image-slots/spec.md (REQ-003-01..20, draft, waiting for G1). Lane: feature (the upload touches admin authentication, so the Security agent reviews it at G5 as for the critical lane).
Facts below were checked in .agents/skills/site-builder/scripts/build-site.js, .agents/skills/site-builder/assets/backend/server.js and admin.html (read 2026-12-30). Nothing here is built yet.

## Architecture choice
No new package, no database, no browser script for the public page.
- Template library: one read-only data file `.agents/skills/site-builder/assets/templates.json` (six entries) + one layout function per template in build-site.js (ADR 0005).
- Slot images on the public landing: the builder writes `<img data-slot=...>` with the template default; the Node server rewrites `src`/`alt` from `data/slots.json` on every `GET /` (ADR 0004). Works without JavaScript; the hero is the right image from the first byte.
- Upload: raw-body `PUT`, signature check, random file names in `data/slots/`, served by `GET /media/slots/{file}` (ADR 0006).
- Admin: a new section «تصاویر صفحه اول» in admin.html, fed by `GET /api/admin/slots`.

What exists today and what changes:
| Today (checked) | After this feature |
| `T` object with five templates; `pic()` writes `<img>` only when `site.json` has `img.<key>`, otherwise a CSS placeholder `<div class="ph empty">` | `templates.json` with six templates; every slot position is an `<img data-slot>` with width, height and a generated default SVG |
| unknown template: checked inside `build()` after content is read (exit 2, lists names) | checked first; exit 2; message lists soft, nature, mono, night, forma, orizon |
| accent colour only (`SAFE_COLOR` allows names and rgb()/hsl()); primary and background fixed by template | `palette {primary, accent, background}`, hex only, contrast-repaired; old `accent` key still works |
| `GET /` sends `public/index.html`, no cache header | same file, slot tags rewritten per request, `Cache-Control: no-cache` |
| admin writes (`POST /api/admin/products`, `news`) do not call `limit()` | the slot writes do call `limit()` (10 per minute); existing routes untouched here |
| `/api/admin/*` with no `ADMIN_PASSWORD` answers 401 (`adminOk` false) while `/admin` answers 403 | slot routes answer 403 with the existing text when `PASS` is empty (REQ-003-15); other admin routes unchanged (REQ-003-19) |
| the builder rewrites `data/products.json` and `data/news.json` on each build | the builder never writes `data/slots.json` or `data/slots/` (REQ persistence); it writes `registry.json` next to server.js |
| CSP is only `frame-ancestors 'none'; base-uri 'self'; form-action 'self'` | adds `img-src 'self' data:; font-src 'self'; connect-src 'self'` (REQ-003-16); `data:` stays because admin product photos are data URLs |

## Decisions (small, taken here)
1. Section name: the spec's «تصاویر صفحه اول» is used (the Gherkin scenarios quote it), not the shorter «تصاویر سایت» from the task note.
2. Image rights (spec open question 1): option (a), a one-line notice in the section: «تصویر باید متعلق به شما باشد؛ اطلاعات مکانی (GPS) عکس را پیش از بارگذاری پاک کن.» No tick box.
3. Template switch on a live site (spec open question 2): option (a), keep unmatched uploads stored and hidden; switching back restores them. Disk stays bounded: only slot ids from the six templates (at most 4 distinct ids today: hero, collection, banner, featured) can ever hold a file, one file each.
4. Reset (`DELETE`) removes both the uploaded file and the saved alt text (REQ-003-13: default image and default alt).
5. Alt text can be saved with no upload; an entry without a file only changes `alt`.
6. width/height attributes are the declared slot frame (the frame is `aspect-ratio` + `object-fit: cover`), so uploaded files of any size cause no layout shift and the server never decodes an image.
7. Search filter in orizon is visual only (spec assumption); its button shows «جست‌وجوی ملک هنوز فعال نیست»; no integration is claimed.
8. Property-type options in orizon are a fixed Persian list: آپارتمان، ویلا، زمین، تجاری; maximum price is a number field with a label (no currency conversion, no data).
9. Multiple dropped files: first used, status says «فقط اولین فایل استفاده شد».
10. A non-blocking hint when the hero file is over 150 KB (perf-budgets.json `hero_image_kb`): «تصویر سنگین است؛ سایت دیرتر باز می‌شود». The 5 MB cap stays (spec); no server-side resize (no package allowed).
11. Default images are generated SVG files written by the builder into `public/assets/slots/<template>-<slot>-<hash8>.svg` (hash of content, because `/assets` is served immutable for a year); the palette is baked in as plain colours; no text in the art. They are build output, not part of the template library and contain no photo.

## Template library (REQ-003-01, 03, 04)
File `assets/templates.json` (read-only; the builder opens it with `fs.readFileSync` and writes only inside the output folder):
```
{ "version": 1,
  "templates": [ {
    "id": "soft|nature|mono|night|forma|orizon",      // the six ids, nothing else
    "name": "نرم و ارگانیک", "desc": "...",             // Persian, as today
    "font": "Lalezar",
    "palette": { "primary": "#2f2620", "accent": "#452d17", "background": "#f0eade" },   // defaults = today's dark / acc / bg
    "slots": [ { "id": "hero", "label": "تصویر اصلی", "aspect": "7/5", "width": 1400, "height": 1000,
                 "art": "plain|still-life|group", "defaultAlt": "تصویر اصلی {brand}", "eager": true } ],
    "preview": [ [ {"slot":"hero","cols":12} ], [ {"slot":"collection","cols":6}, {"block":"متن","cols":6} ] ]
  } ] }
```
- `{brand}` in `defaultAlt` is replaced by the escaped brand name at build time.
- `eager: true` only on `hero`: that tag gets `fetchpriority="high"` and no `loading`; all others `loading="lazy" decoding="async"` (REQ-003-18). The hero is the only high-priority image.
- `art`: `still-life` and `group` are the existing forma `heroScene()` / `groupScene()` drawings (colour variables replaced by the resolved accent), `plain` is a neutral gradient with one shape in accent colour. No template contains a client photo (REQ-003-04); `site.json` `img.*` stays as a build-time override of the default for existing sites (precedence: upload > `img.<key>` > default art). Mapping of old keys: `hero` = slot hero, `f0` = slot collection; `f1`, `f2` and product images stay as they are (not slots).
- `preview` is the admin preview layout (cols out of 12; `block` cells are grey labelled boxes, `aria-hidden`).

Slots per template (minimum hero, collection, banner; width x height = frame):
| Template | hero | collection | banner | extra |
| soft | 7/5 (1400x1000) | 3/4 (900x1200) | 16/5 (1600x500) | none |
| nature | 4/5 (1000x1250) | 4/3 (1200x900) | 16/5 | none |
| mono | 3/4 (900x1200) | 3/4 (900x1200) | 16/5 | none |
| night | 5/4 (1250x1000) | 3/4 (900x1200) | 16/5 | none |
| forma | 4/3 (1600x1200) | 16/11 (1600x1100) | 16/5 | none |
| orizon | 16/9 (1600x900) | 4/3 (1200x900) | 16/5 | featured 4/3 (800x600) «تصویر ملک ویژه» |
Positions: hero and collection are where `pic("hero")` and `pic("f0")` are today (collection shows in every place `f0` was used; all occurrences share one image). The banner is a new wide strip placed before the products section in each template (forma: replaces the decorative bowl strip's left half only if the implementer finds it needs the room; otherwise the strip is added above it). Labels: hero «تصویر اصلی»، collection «تصویر مجموعه»، banner «بنر»، featured «تصویر ملک ویژه».

Build order and errors (builder):
1. read templates.json; if `S.tpl` is not one of the six ids: message «قالب ناشناس: <name>» + «مجاز: soft, nature, mono, night, forma, orizon», exit 2.
2. validate palette, compute tokens, build the page, write `public/index.html`, `public/assets/slots/*.svg`, `registry.json` (active template: id, name, slots with resolved `defaultAlt` and `defaultSrc`, preview).
3. never write `data/slots.json`, `data/slots/`, `data/news.json`, `data/products.json` when they already exist (existing products behaviour for a first build is unchanged; the news change belongs to spec 002).

## Palette (REQ-003-03)
`site.json`: `palette: {primary, accent, background}`; name, texts, pages come from the existing keys (`info.brand`, `content`, `opt.pages`).
Validation: each value must match `^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$`; 3-digit values are expanded; stored lowercase 6-digit. An invalid or missing value is replaced by the template default and a warning goes to stderr (build exits 0). Because only a normalised hex string can reach the CSS, input such as `red; background:url(x)` cannot leave a trace (acceptance scenario checks the output has no `url(x)`).
Contrast repair (the builder uses its existing `lum()`; ratio = (L1+.05)/(L2+.05)):
| Token | Rule |
| `--bg` | background colour as given |
| `--ink` | template ink if ratio to `--bg` >= 4.5, else black or white, whichever is higher |
| `--on-accent` | white or near-black, whichever has the higher ratio on `--accent`; if the best is < 4.5, the accent is mixed toward black (light accent) or white in 8 % steps (max 10) until >= 4.5 and the mixed value replaces `--accent` for fills |
| `--accent-line` (text, borders, focus ring) | accent mixed toward `--ink` until its ratio to `--bg` >= 3 (WCAG non-text) |
| `--primary`, `--on-primary` | primary as given for bands and header; on-primary chosen as for on-accent, with the same repair of primary |
The result is emitted once as `:root{--bg:..;--ink:..;--primary:..;--on-primary:..;--accent:..;--on-accent:..;--accent-line:..}`. orizon uses only these variables; the five older templates keep their present constants with the same resolved values (ADR 0005). The admin panel header takes `--acc`/`--on` from the same resolved accent (existing `/*acc*/` replacement).
Template files are never modified: the verification is a checksum of `assets/templates.json` and `assets/backend/**` before and after a build.

## orizon layout (REQ-003-02)
Glassmorphism real-estate landing, RTL, font Vazirmatn. Glass = `background: color-mix(in srgb, var(--primary) 72%, transparent)` + `backdrop-filter: blur(14px) saturate(1.2)` + 1 px light border + radius 24 px; `@supports not (backdrop-filter: blur(1px))` falls back to opaque `--primary`. Text on glass uses `--on-primary`; the builder checks the glass colour blended over white and over black (worst cases) and uses opaque primary if any text ratio is below 4.5 (title: 3 for large text).
Order top to bottom:
1. Header with logo and the nav from `opt.pages` (same as every template), over the hero.
2. Hero, full width, min-height 640 px (480 at 375 px): slot `hero` fills it (`object-fit: cover`), a dark gradient scrim over it, then
   - the large translucent title: a glass panel with the kicker (`content.tagline`), the h1 (`content.heroTitle`, `clamp(40px, 7vw, 88px)`), the text (`content.heroText`) and the main button (`content.cta`);
   - a stat glass card at one top corner with the text `10K+ properties` (key `content.statText`, default exactly that text, in `lang="en" dir="ltr"`) and a small caption;
   - a search glass card floating over the bottom edge of the hero: `<form role="search">` with three labelled fields (موقعیت: text; نوع ملک: select with the fixed list; حداکثر قیمت: number) and a button; no action, no request, status text as in Decision 7;
   - a featured-property glass card at the opposite side: slot `featured` image, property name, area/spec and price from `content.products[0]`, and a link to products.
3. Feature strip with three items (`content.features`), then the collection section: slot `collection` image beside `content.bandTitle` and `content.bandText`.
4. Banner strip (slot `banner`, 16/5) with a short text on a glass label.
5. Products grid (existing `prods`), footer (existing).
Small screens (375 px): hero image behind the title; stat, search and featured cards stack in normal flow below the title (no overlap, no horizontal scroll); fields are full width with 44 px minimum height.
Slots of orizon: hero, collection, banner, featured (REQ-003-04 minimum plus one).
Accessibility notes: every field has a `<label>`; focus ring `outline: 3px solid var(--accent-line)`; the image is decorative behind text, but its `alt` is still set (slot alt); contrast of text on photos cannot be proven by axe (reported as "incomplete"): the title and cards sit on glass panels checked as above, never directly on the photo.

## Image slots on the public page (REQ-003-12, 13, 14, 18, 20)
Tag from the builder (ADR 0004): `<img data-slot="hero" src="/assets/slots/orizon-hero-1a2b3c4d.svg" alt="تصویر اصلی ..." width="1600" height="900" fetchpriority="high">`; the frame CSS is `.ph{aspect-ratio:W/H;overflow:hidden}` and `.ph img{width:100%;height:100%;object-fit:cover}` (REQ-003-20, no cropping control).
Server rewrite on `GET /`: described and justified in ADR 0004. Alt: `alt` = saved alt if not empty, else the template default (REQ-003-14); always HTML-escaped (`& < > " '`) before insertion.
Header on `/`: `Content-Type: text/html; charset=utf-8`, `Cache-Control: no-cache`, existing security headers.

## Data model (no tables, no migration)
```
registry.json   (builder output next to server.js, read by the server at start and when the file's mtime changes)
  { "template": {"id","name"}, "slots": [ {"id","label","aspect","width","height","defaultAlt","defaultSrc"} ], "preview": [ ... ] }
data/slots.json (server runtime state; created on first write; atomic rename as the other stores)
  { "version": 1, "slots": { "<slotId>": { "file": "<32 hex>.<png|jpg|webp>"?, "alt": "string 0..150"? } } }
data/slots/<32 hex>.<png|jpg|webp>   (uploaded files)
```
- A slot id is valid when it matches `^[a-z][a-z0-9-]{0,31}$` and is in `registry.json` (the active template). Ids not in the registry are never accepted (404), so the number of files is bounded; entries of other templates stay in the file and are not shown (Decision 3).
- Alt: string, trimmed, control characters removed, at most 150 characters counted as Unicode code points; empty string deletes the saved alt (default is used).
- Persistence: `data/` is run-time state; a rebuild or redeploy must keep it (deploy note, as for news). Backups include `data/slots.json` and `data/slots/`.
- Concurrency: single Node process; after the body is read, the check + file write + json write + old-file delete run in one synchronous block, so two requests cannot interleave. At server start, files in `data/slots/` that `slots.json` does not reference are deleted (orphan sweep after a crash).
- Personal data: none stored. Images may contain EXIF location; see Security notes.

## Upload and change flow (REQ-003-06..11, 13, 14)
`PUT /api/admin/slots/{slotId}/image`, in this order (the first failing step answers; later steps do not run):
1. `PASS` empty: 403 «پنل مدیریت خاموش است. سرور را با ADMIN_PASSWORD اجرا کن.» (nothing read).
2. `adminOk(req)`: not signed in: 401 «ورود لازم است» with `WWW-Authenticate`; 5 failed logins in 10 minutes: 429 (existing function, existing messages).
3. `limit(req)`: more than 10 write requests in a minute from the address: 429 «کمی بعد دوباره تلاش کن» (existing function; it counts uploads, resets and alt saves together, so the 11th write in a minute is refused).
4. header `x-admin: 1`, else 403 «درخواست نامعتبر» (existing guard).
5. slot id valid and in the registry, else 404.
6. `Content-Length` present (411) and at most 5 242 880 (413 «حجم تصویر باید حداکثر ۵ مگابایت باشد», answered with `Connection: close`, body never buffered); while reading, a stream that goes over the cap stops the read and gets the same answer.
7. signature of the first bytes (ADR 0006); not PNG, JPEG or WebP (SVG, text, HTML, empty) gives 400 «فقط تصویر png، jpg یا webp پذیرفته می‌شود». The file name and `Content-Type` are never read.
8. write `data/slots/<random>.<ext>`, update `slots.json` (keep the old `alt`), delete the previous file of the slot, drop the HTML cache, answer 200 with the slot object (new `image.url`).
`DELETE /api/admin/slots/{slotId}` (steps 1-5, then): delete the file, remove the entry, answer 200 (also when already default). `PATCH /api/admin/slots/{slotId}` (steps 1-5, JSON body at most 2 KB, 415 if not JSON): validates `alt` (string, at most 150 code points, else 400 «متن جایگزین باید حداکثر ۱۵۰ نویسه باشد», saved value unchanged), saves, answers 200.
`GET /api/admin/slots` (steps 1, 2 only; read, not counted by `limit()`): returns the slot list with the effective image URL (`/media/slots/<file>` or the default), `isDefault`, effective alt, default alt, frame size, preview rows and limits. It lists only slots of the active template and never product photos (REQ-003-05).
`GET /media/slots/{file}`: name must match `^[a-f0-9]{32}\.(png|jpg|webp)$` and exist in `data/slots/` (the path is `path.join(DIR,"slots",name)` after the match, nothing else from the URL); headers `Content-Type` by extension, `X-Content-Type-Options: nosniff`, `Cache-Control: public, max-age=31536000, immutable`, `Content-Security-Policy: default-src 'none'`; 404 otherwise.
Messages in the API are Persian; the browser never shows a stack trace (existing error handler).

## Admin section «تصاویر صفحه اول» (REQ-003-05, 06, 07, 13, 14, 17)
A new `<section class="card full" id="sec-slots">` in admin.html, after the products section, plus a link in the summary strip. Data from `GET /api/admin/slots`; every value is put in the page with `textContent`/attributes, never as HTML (existing admin rule).
- Top: `<h2>تصاویر صفحه اول</h2>`, the active template name, the ownership notice (Decision 2), and one status line `<p id="slot-status" role="status" aria-live="polite" aria-atomic="true">` (the single live region; errors get a visible error style and an «خطا:» prefix so colour is not the only signal).
- Preview: a faithful simplified landing of the active template: a CSS grid of 12 columns built from `preview` rows; each slot cell is a frame with the slot's real `aspect-ratio` showing the current image (`object-fit: cover`, same as the public page), `block` cells are grey labelled boxes. Order and proportions follow the real layout, so the owner sees what changes where. Mobile: cells stack (375 px).
- Each slot cell is `<div role="group" aria-labelledby="...">` containing:
  - the drop zone around the image (dashed border; on dragover it becomes solid with the text «رها کن تا جایگزین شود», so colour is not the only signal); `drop` uses the first file and says «فقط اولین فایل استفاده شد» if there were more;
  - a visible `<button type="button">انتخاب تصویر</button>` that clicks a visually hidden `<input type="file" accept="image/png,image/jpeg,image/webp">` with a label; Enter and Space work because it is a real button; the chosen file goes through the same function as a drop (same result, REQ-003-07);
  - a `<button type="button">بازگشت به پیش‌فرض</button>` (disabled with `aria-disabled` while the slot shows the default);
  - `<label for>متن جایگزین (حداکثر ۱۵۰ نویسه)</label>` text field with `maxlength="150"` plus a «ذخیره‌ی متن» button, character counter text.
- States: loading («در حال بارگذاری…», `aria-busy` on the cell, buttons disabled), empty/default (default art + «تصویر پیش‌فرض قالب»), error (Persian message from the server, current image unchanged), success. After an upload or reset focus stays on (or returns to) the cell's «انتخاب تصویر» button. The client checks type and size before sending only to answer faster; the server is the authority.
- Messages: success «تصویر با موفقیت جایگزین شد» / «تصویر به پیش‌فرض برگشت» / «متن جایگزین ذخیره شد»; errors as in the API table plus «ورود لازم است» (401), «ارتباط با سرور برقرار نشد» (network), «کمی بعد دوباره تلاش کن» (429).
- Visuals: tokens of the existing admin (`--acc`, `--deep`, `--line`), focus `outline: 3px solid var(--acc)` (already global), contrast per the existing palette; RTL; 375 px and 1280 px checked; no external font or image; `prefers-reduced-motion` rule exists. No cropping control (REQ-003-20).
- Script: about 120 lines inside admin.html (`call()` is extended with a raw-body variant); the public page gets no new script (bundle budget untouched, REQ-003-18).

## API changes (OpenAPI operations, x-authz policy each)
All are in api/openapi.yaml (checked with check-contract.js).
| Operation | x-authz | Notes |
| GET /api/admin/slots | admin-only | list for the admin section; 200, 401, 403, 429 |
| PATCH /api/admin/slots/{slotId} | admin-only | alt text; 200, 400, 401, 403, 404, 413, 415, 429 |
| DELETE /api/admin/slots/{slotId} | admin-only | reset; 200, 401, 403, 404, 429 |
| PUT /api/admin/slots/{slotId}/image | admin-only | raw body upload; 200, 400, 401, 403, 404, 411, 413, 429 |
| GET /media/slots/{file} | public | serves uploaded images; 200, 404 |
| GET / | public | landing HTML with injected slot images; 200 |
Writes need Basic admin auth and `x-admin: 1`; reads need Basic admin auth. Default deny stays: any other `/api/admin/*` path is 404 or 401.

## Components (new / changed)
| Component | Owner (ownership.yaml) | Change |
| specs/003-.../design.md, api/openapi.yaml, docs/adr/0004-0006 | web-architect | this task |
| .agents/skills/site-builder/assets/templates.json (new) | no owner | the library |
| .agents/skills/site-builder/scripts/build-site.js | no owner | read library, first-step template check, palette, `<img data-slot>`, default SVG files, orizon, registry.json, stop touching data/ |
| .agents/skills/site-builder/assets/backend/server.js | no owner | slot routes, `GET /` rewrite, `/media/slots`, CSP addition, orphan sweep |
| .agents/skills/site-builder/assets/backend/admin.html | no owner | the new section |
| project/out/**, project/site.json | frontend-engineer | regenerated by the builder; site.json gets `tpl`, `palette` |
| tests/** | test-engineer | tests per scenario (see Testing) |
Ownership issue (open): ownership.yaml gives no owner to build-site.js, assets/backend/server.js, admin.html or assets/templates.json, and `.agents` is protected from agent branches. No permission is invented here. The planner must schedule, before any implementation task, a human-approved change of ownership.yaml (suggested: builder and templates.json to frontend-engineer, server.js and admin.html to api-engineer; `admin.html` UI part possibly frontend-engineer) and mention it in the G3 packet. Implementation tasks do not start before that change is approved.

## Security notes (new data, new endpoints, threats) for the Security agent
New data: image files and alt texts from the shop admin (public once set), no personal data. New endpoints: the six in the table above. The upload is a file upload behind the existing single admin login.
Threats and controls:
1. Malicious file (script, HTML, polyglot, SVG with script) uploaded as image: signature check on the first bytes, never trusting name or declared type; SVG refused; served only with image type, `nosniff`, `default-src 'none'`, never inlined into HTML; the HTML gets only a server-made URL in an `<img>`. Residual: no re-encoding, so a polyglot or EXIF payload stays in the file (see ADR 0006), harmless when served as an image.
2. Path traversal or overwrite (`../../server.js.png`): random 128-bit hex names, extension from the detected format, slot id and media name matched against strict patterns; no request text reaches a path.
3. Denial of service by large or many uploads: 5 MB cap checked before reading (Content-Length) and while reading; `limit()` 10 writes per minute; admin only; one file per slot, old file deleted, ids bounded by the registry, so total disk is at most slots x 5 MB. The whole file is buffered in memory (at most 5 MB per request, serialised by the rate limit).
4. Unauthorised use and brute force: existing Basic auth with timing-safe compare, lockout after 5 failures in 10 minutes, 401 before any body is read, 403 when `ADMIN_PASSWORD` is not set. The password is only read from the environment variable and never written to a file, log or response (no new logging of headers).
5. CSRF: Basic auth is sent automatically by browsers, so the existing `x-admin: 1` header is required on every write; no CORS headers are sent, so a cross-site page cannot send it.
6. Stored XSS through alt text or labels: alt is escaped in the server rewrite (the injected value sits in a double-quoted attribute, `"` becomes `&#34;`), plain text only, admin shows it with `textContent`/`value`. Test with `"><script>` payloads.
7. Injection through the palette: only normalised hex reaches CSS (REQ-003-03 scenario).
8. Data loss: a rebuild must not delete `data/slots*`; the builder never writes there. Reset deletes only the file named in `slots.json` (a name that already matched the pattern when it was stored; re-checked on delete).
9. Third-party requests: none added (REQ-003-16); the CSP extension blocks accidental ones; fonts and defaults are local files.
10. Privacy: EXIF GPS inside uploaded photos becomes public; notice in the admin (Decision 2); no stripping (no package).
11. Cache: `GET /` is `no-cache`; media names are never reused, so a replaced image cannot show stale.
Not changed: login, orders, messages, products, news (spec 002).

## Traceability (requirement -> design element -> planned check)
| Req | Design element | Verified by (planned) |
| REQ-003-01 | templates.json with six ids; first-step check in the builder, exit 2 | build six times (exit 0); build with "neon" (exit 2, six names in the message) |
| REQ-003-02 | orizon layout (hero, title glass, stat card, search card, featured card) | built orizon page contains the four elements and the text `10K+ properties`; browser test at 375 and 1280 px |
| REQ-003-03 | palette validation and tokens; builder writes only to the output folder | scenario with forma and colours; invalid accent test; checksum before/after |
| REQ-003-04 | `slots` in templates.json (hero, collection, banner; orizon plus featured), `art` default, `defaultAlt` | unit test over the six entries; scan: no raster file in the library |
| REQ-003-05 | `GET /api/admin/slots` + admin preview from `preview` rows | API test lists exactly the active slots; browser test of the section; products absent |
| REQ-003-06 | `PUT .../image` + drop handler | browser/API test: 1 MB PNG replaces; live region text |
| REQ-003-07 | button «انتخاب تصویر» with hidden file input, same function as drop | keyboard test: Tab, Enter, setInputFiles |
| REQ-003-08 | signature check (ADR 0006), name and type ignored | API tests: script named .png (400), JPEG named .txt (200) |
| REQ-003-09 | Content-Length cap 5 242 880, 413 message | API test with 6 MB, boundary 5 242 880 ok and 5 242 881 refused |
| REQ-003-10 | SVG refused, random names, no request text in paths | SVG test (no file stored); name `../../server.js.png`; server.js hash unchanged |
| REQ-003-11 | steps 2 and 3 of the flow: existing `adminOk` and `limit()` | no auth 401 and nothing stored; 11th write 429; 5 bad logins then 429 |
| REQ-003-12 | server rewrite on `GET /` (ADR 0004) | test: upload, GET / with no rebuild shows the new `src` |
| REQ-003-13 | `DELETE /api/admin/slots/{id}` removes file and entry | test: file gone, default src and alt back |
| REQ-003-14 | `PATCH` + alt rule, escaped in the rewrite, `maxlength` 150 | tests: save, 150 ok, 151 gives 400 and old value kept, empty gives default |
| REQ-003-15 | step 1 (403 when `PASS` empty), password only from env | test without ADMIN_PASSWORD; grep for the test secret in files, logs, responses |
| REQ-003-16 | no external URL; CSP `img-src 'self' data:` etc. | request-origin test on landing and admin section; scan-unsafe.js |
| REQ-003-17 | admin section markup (labels, one live region, focus, RTL) | wcag-22-checks html-check.js and axe on the section; keyboard test |
| REQ-003-18 | width/height from the slot, lazy except hero, no new public script | markup test; bundle-budget check-budget.js exit 0 |
| REQ-003-19 | extension only: new routes, existing routes untouched | run selftest, accessibility, e2e, security suites unchanged; risk below |
| REQ-003-20 | `aspect-ratio` + `object-fit: cover`, no editor | 3000x1000 test: computed style `object-fit: cover`; no crop control in the section |

## Testing approach
- Write the failing test first (skill tdd-loop). Layers: builder unit tests (templates.json shape, palette validation and repair, unknown template, checksum), server tests against a started server on a random port with a temp data folder (all slot routes, auth and rate-limit cases, rewrite on `GET /`, media route, restart persistence), browser tests (admin section by mouse drop and by keyboard, the six landing pages at 375 and 1280 px, request-origin check), automated WCAG on the six landing pages and the admin section, bundle-budget.
- Test fixtures for images are generated in the test (tiny valid PNG/JPEG/WebP byte arrays, a 5 242 880 and a 5 242 881 byte buffer with a PNG header, an SVG string, a script file named photo.png). No real photo is committed.
- Rate-limit and lockout tests use a fresh server per case (the counters are in memory).

## Risks and open problems
- Ownership (see Components): blocks every implementation task; needs a human decision. Planner to schedule it first.
- REQ-003-19: slot positions change from a CSS placeholder to an `<img>`. If an existing test asserts the old `.empty` markup at those positions it would fail without being edited. The first implementation task must run the four existing suites before the change and report any test that touches those positions to the Orchestrator (no test file is to be edited by the builder owner; the test-engineer decides).
- The CSP addition could affect a security test that compares the header exactly; check in the same run.
- A 5 MB hero image breaks the hero budget (150 KB); only a hint, no enforcement (Decision 10). Ask the client if a lower cap or a resize tool (new package) is wanted.
- Client confirmation still pending on the spec side: the Persian messages and the 5 MB limit (spec 003 draft).
- The rate limit and lockout are in-memory per process and per address behind a proxy; with several processes the limits multiply (existing behaviour).
## ADRs
- ADR 0004: slot images injected by the server at request time.
- ADR 0005: template library as a registry file; client palette as validated CSS variables.
- ADR 0006: slot upload as raw-body PUT, random-named files in data/slots.
