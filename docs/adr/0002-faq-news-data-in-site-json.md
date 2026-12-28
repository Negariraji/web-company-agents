# ADR 0002: content.faq and content.news in site.json are the only source; no API change

Status: proposed (approved when G2 is approved)   Task: T-002-02-design   Spec: 002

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
- `GET /api/news` and the admin "news" section no longer affect any page. They are left in place (not our change to remove) and flagged to the human: remove them in a later task, or the admin will think it publishes news.
- Existing undocumented endpoints (/api/products, /api/news, /api/messages, admin news/products) are a contract gap from spec 001, not touched here.
