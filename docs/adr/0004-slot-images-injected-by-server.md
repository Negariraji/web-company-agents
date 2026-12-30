# ADR 0004: slot image URLs are injected into the landing HTML by the server at request time

Status: proposed (approved when G2 is approved)   Task: T-003-02-design   Spec: 003 (REQ-003-12, REQ-003-13, REQ-003-14, REQ-003-16, REQ-003-18)
Builds on: ADR 0003 (same idea as /news: the server finishes a page the builder started)

## Context
A new or reset slot image must show on the public landing page at the next page load, with no rebuild (REQ-003-12/13). Alt text edited in the admin must be the `alt` of the image (REQ-003-14).
Facts checked in the code:
- `GET /` in assets/backend/server.js reads `public/index.html` from disk on every request and sends it; no `Cache-Control` is set.
- The builder (`pic()` in build-site.js) writes the images into the HTML; today a slot without a client image is a CSS placeholder `<div class="ph empty">`, not an `<img>`.
- The browser script of the built page already fetches `/api/products` and `/api/news`, so a script-based approach would fit the current style.
- Every page must work without third-party requests and stay in the JS budget (REQ-003-16/18).

## Options
A. Tiny script reads `GET /api/slots` (public) and sets `src`/`alt` of `img[data-slot]`. Small, but needs a new public endpoint, shows the default image first and then swaps it (second image download, layout/LCP cost for the hero), shows nothing new without JavaScript and to crawlers, and the hero LCP image would be the wrong one.
B. Server-side injection: the builder writes `<img data-slot="id" src=default alt=default width height ...>`; on each `GET /` the server rewrites `src` and `alt` of each such tag from `data/slots.json`. No script, no extra request, correct LCP image from the first byte.
C. Rebuild after each upload. The builder is not deployed with the server (same reasoning as ADR 0003 option A). Rejected.

## Decision
B. It is the most robust option and needs no JavaScript, which also matches the performance rule that only the hero is high priority and not lazy.
- Builder output tag (canonical, attributes escaped so there is no `>` inside): `<img data-slot="hero" src="/assets/slots/<default file>" alt="<default alt>" width="W" height="H" fetchpriority="high">` (hero) or `... loading="lazy" decoding="async">` (all other slots).
- Server: `GET /` replaces, in the HTML text, every match of `<img data-slot="([a-z][a-z0-9-]{0,31})"[^>]*>`. If the id is in `registry.json` and `data/slots.json` has an entry for it, the `src` is replaced by `/media/slots/<file>` when the entry has an uploaded file, and the `alt` is replaced by the saved alt (escaped) when it is not empty; width, height, loading and class stay as the builder wrote them. Any other case leaves the tag unchanged. The server never builds a path from the HTML or the request.
- The page response gets `Cache-Control: no-cache` (always revalidate; the page is small). Slot images are immutable because each upload gets a new random name (ADR 0006).
- Test: a selftest checks that the tag rewrite changes only src and alt, and that a page built and served with no upload equals the built file byte for byte.
- The replaced file is read once per request from a small cache keyed by file mtime; the cache is dropped on any slot write.
Would change if: the site is served by a CDN or static host with no Node server in front (then use A or rebuild per upload).

## Consequences
- The landing page needs the Node server to show uploaded images; the built file opened from disk shows the template defaults (acceptable, same limit as /news in ADR 0003).
- If a CDN caches `/` later, it must honour `no-cache`.
- Builder and server share one tag contract; the contract is in design.md and tested on both sides.
- The existing placeholder markup (`.ph.empty`) is replaced by an `<img>` with a generated default SVG for the slot positions; existing tests that look for `.empty` on those positions must be checked first (risk in design.md).
