# ADR 0006: slot upload as a raw-body PUT, stored as random-named files in data/slots

Status: proposed (approved when G2 is approved)   Task: T-003-02-design   Spec: 003 (REQ-003-06..11, 13, 15)

## Context
The backend has no packages and its `body()` helper accepts only JSON with a size limit. Product photos are sent as base64 data URLs inside JSON (3 MB body) and stored inside data/products.json. Slot images may be 5 MB and must be validated by file signature, stored under server-made names, and deleted when replaced or reset.

## Options
A. JSON with a base64 data URL (as products). Reuses `body()`, but base64 adds 33 % (a 5 MB file is 6.7 MB of JSON), needs a bigger JSON limit for every route, and keeps the image inside a JSON file (hard to delete, hard to serve with the right type).
B. `multipart/form-data`. Standard for browsers, but needs a hand-written parser (no new packages): the most error-prone code in the design; the file name and part headers are attacker-controlled.
C. Raw body `PUT /api/admin/slots/{id}/image` (the browser sends `fetch(url,{method:"PUT",body:file})`). No parser, no file name or content type is read at all, the size is the Content-Length.

## Decision
C, with files on disk:
- The server ignores the declared type and the file name. It requires `Content-Length` (411 if missing), refuses above 5 242 880 bytes with 413 before reading the body (and stops reading and closes if the stream exceeds it), reads the body into a Buffer, then checks the first bytes: PNG `89 50 4E 47 0D 0A 1A 0A`; JPEG `FF D8 FF`; WebP `52 49 46 46 .. .. .. .. 57 45 42 50` (RIFF....WEBP). Anything else (SVG, HTML, script, empty) is 400. The extension comes from the detected type (png, jpg, webp).
- File name `crypto.randomBytes(16).toString("hex") + "." + ext` in `data/slots/`. No part of the request becomes a path.
- State is `data/slots.json` (design.md), written with the existing atomic `write()` pattern. Order on replace: write new file, write json, delete old file (a crash leaves at most one unreferenced file; a sweep at server start deletes files in data/slots/ that slots.json does not reference).
- Files are served only by `GET /media/slots/{file}` with a strict name pattern, never by a general static route over data/.
Would change if: several files per request or client-side resizing are needed (then B with a reviewed parser).

## Consequences
- Easy to test by hand and with `fetch`; a drag-and-drop file object is sent as is.
- A browser cannot report progress with `fetch`; the admin shows only "در حال بارگذاری…".
- No re-encoding (no image library allowed): EXIF data (for example GPS) stays inside uploaded photos and a polyglot file could carry extra bytes. Controls: served with the image type and `nosniff`, `default-src 'none'` CSP on the media route, never executed or embedded as HTML. The admin section shows a one-line notice about image ownership and removing location data (spec open question 1, option a).
- The 5 MB cap is higher than the performance budget for the hero (150 KB, perf-budgets.json); the admin shows a non-blocking hint when the hero file is over 150 KB. A resize step would need a package and is out of scope.
