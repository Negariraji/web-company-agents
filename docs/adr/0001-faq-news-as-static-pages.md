# ADR 0001: FAQ and news are build-time static pages at /faq and /news

Status: proposed (approved when G2 is approved); amended 2026-12-28 by ADR 0003 for /news only   Task: T-002-02-design   Spec: 002

Amendment: the decision below (option B, build-time files) stands for /faq and for the /news page shell and URL. Because REQ-002-08 needs admin news on /news without a rebuild, the /news list is filled by the server at request time (option C, for this one page), see ADR 0003. The "would change if" condition for C has happened.

## Context
REQ-002-01 and REQ-002-02 ask for a /faq page and a /news page. The spec's non-functional section asks for a unique title and description per page and for both pages in the sitemap.
What exists today (checked in .agents/skills/site-builder/scripts/build-site.js and assets/backend/server.js):
- The builder writes ONE file, public/index.html. Every page (shop, about, news, faq, contact) is a `<div data-pg="...">` inside it, switched by JavaScript on `#hash` links. There is one `<title>`, one description, no URL per page.
- server.js serves only `/`, `/assets/*`, `/admin` and `/api/*`; everything else is 404. There is no sitemap.
- The FAQ page uses `<details>` (answers collapsed) and the news page is filled at run time from `GET /api/news` (items have title and text, no date).
- The nav is already built from opt.pages (unknown ids stop the build with exit 2).

## Options
A. Keep the hash single page; fill `content.faq` / `content.news` into the existing `data-pg` divs; set `document.title` in `show()`.
   + Smallest diff, no server change, works when index.html is opened from disk.
   - There is no /faq or /news URL, so REQ-002-01/02 are met only in a loose sense. A crawler sees one title for the whole site; a sitemap cannot list the pages. Fails the SEO line of the spec.
B. Build-time static pages: the builder also writes public/faq/index.html and public/news/index.html (only for ids in opt.pages) and public/sitemap.xml (only when info.url is set; client has no domain yet, so deferred); server.js gets an allowlist of three extra GET paths.
   + Real URLs, real titles, no JavaScript needed on these pages (so REQ-002-07 is easy to prove), content visible to crawlers and to the automated a11y check.
   - Two small code changes outside the builder (server.js, plus an on-load hash handler in the home page script); /faq does not work when index.html is opened straight from disk (preview must use the server).
C. Server-rendered pages (server.js reads site.json on every request).
   + Edits show without rebuild.
   - New run-time code path, more attack surface, nothing in REQ needs fresh data. Over-built.

## Decision
B. It is the least complex option that satisfies the URLs and the SEO requirements. C buys freshness nobody asked for; A cannot meet the sitemap and unique-title requirements.
Would change if: the client accepts hash URLs and drops the SEO line (then A), or content must change without a rebuild (then C).

## Consequences
- Builder: new function that renders a page shell (same CSS, nav, footer) and writes the two files; home-page script reads `location.hash` on load so `/#about` from /faq works; faq and news are no longer `data-pg` divs.
- server.js: GET `/faq`, `/news`, `/sitemap.xml` served from fixed file names only if the file exists (404 otherwise); no new API operation.
- Editing content needs a rebuild and redeploy (same as every other site.json edit today).
- Applies to the plain-HTML builder only (project/out). The React builder is out of scope for this feature.
