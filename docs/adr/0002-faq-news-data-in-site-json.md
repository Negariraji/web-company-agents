# ADR 0002: content.faq and content.news in site.json are the only source; no API change

Status: proposed (approved when G2 is approved); amended 2026-12-28 by ADR 0003   Task: T-002-02-design   Spec: 002

Amendment: `content.news` in site.json is now the SEED source (set at build time by the client's developer); items added in the admin panel live in data/news.json and are merged at request time. The consequence bullet "admin news panel is removed" below is REVERSED by the client decision (REQ-002-08): `GET /api/news`, `POST /api/admin/news`, `DELETE /api/admin/news/:id` and the news part of `GET /api/admin/data` stay, with record `{id,title,summary,date}`. The builder must stop writing data/news.json.

## Context
The spec says content is edited in site.json (no CMS). Existing facts (checked in build-site.js, server.js, admin.html, project/site.json):
- `content.faq` already exists and is `[]`; the builder reads items as `{q, a}`.
- News today comes from `opt.data["pg.news"].text` (one item per line) and `S.blocks` with page "news", is written to data/news.json, and is re-filled in the browser from `GET /api/news`. Items have no date. The admin panel can add and delete news (`POST /api/admin/news`, `DELETE /api/admin/news/:id`). None of the /api/news* operations is in api/openapi.yaml.
- Requirement: news sorted newest first by date, each item with title, date, summary.

## Options
1. New array `content.news = [{title, date, summary}]`, rendered at build time; /faq and /news make no API call. The old run-time news path stops feeding the page.
2. Extend `/api/news` and the admin news form with date and summary; render in the browser.
   + Admin can add news without a rebuild.
   - Needs an OpenAPI change, server and admin changes, client rendering (page empty without JavaScript), and contradicts "edited in site.json".
3. Keep two sources and merge them.
   - Two places to edit, unclear order and duplicates.

## Decision
Option 1. `content.faq` items keep the existing keys `q` and `a` (renaming would break the builder and existing site.json files for no gain). `content.news` is new. No OpenAPI change is needed: no operation is added or changed.
The legacy sources (`opt.data["pg.faq"|"pg.news"]`, `blocks`) are not read for the new pages. The builder warns when they hold text so nothing is silently dropped.

## Consequences
- Dates are validated at build time (YYYY-MM-DD, real calendar date); a bad value stops the build with exit 2 and a message naming the item. Sorting is by date descending, ties keep site.json order.
- Client decision 2026-12-28: the admin news panel is removed so there is one source. `GET /api/news`, `POST /api/admin/news`, `DELETE /api/admin/news/:id` and the news part of `GET /api/admin/data` go away; data/news.json is no longer written. Rejected: run-time admin news with server-side rendering (more code, OpenAPI changes, contradicts "edited in site.json").
- Dates are shown in the Jalali calendar, converted at build time with built-in Intl (no dependency).
- Existing undocumented endpoints (/api/products, /api/messages, admin products) are a contract gap from spec 001, not touched here.
