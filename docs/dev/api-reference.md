# API reference (generated from api/openapi.yaml; do not edit by hand)

| Method | Path | Summary | Policy | Responses |
|---|---|---|---|---|
| POST | /api/orders | Place an order (name, phone, items) | public | 201, 400, 429 |
| GET | /api/admin/data | List orders, products, messages and admin-added news for the admin panel | admin-only | 200, 401, 403 |
| GET | /api/news | List news items added in the admin panel (JSON; the /news page itself is HTML and also shows the seed items from site.json) | public | 200, 429 |
| POST | /api/admin/news | Add a news item (title 1..150, summary 1..500, both plain text); the server sets id and date | admin-only | 201, 400, 401, 403, 409, 413, 415, 429 |
| DELETE | /api/admin/news/{id} | Delete an admin-added news item (items from site.json cannot be deleted here) | admin-only | 200, 401, 403, 429 |
| GET | /news | News page (HTML, Persian RTL), rendered by the server at request time from data/news.json plus seed items of site.json, newest first | public | 200, 404 |
| GET | /faq | FAQ page (HTML, Persian RTL), static file written by the builder | public | 200, 404 |
| GET | /api/admin/slots | "Landing image slots of the active template for the admin section «تصاویر صفحه اول»: slot list with current image, effective alt text, default alt text, aspect and width/height, the preview layout rows and the limits (maxBytes 5242880, altMax 150)" | admin-only | 200, 401, 403, 429 |
| PATCH | /api/admin/slots/{slotId} | Save the alt text of one slot (max 150 characters, trimmed, control characters removed; empty means the template default alt text) | admin-only | 200, 400, 401, 403, 404, 413, 415, 429 |
| DELETE | /api/admin/slots/{slotId} | Reset one slot to the template default; deletes the uploaded file and restores the default image and default alt text | admin-only | 200, 401, 403, 404, 429 |
| PUT | /api/admin/slots/{slotId}/image | Replace the image of one slot. The body is the raw file (one file, any declared Content-Type is ignored); accepted only if the first bytes are PNG, JPEG or WebP; at most 5242880 bytes; stored under a random server name; the previous uploaded file of the slot is deleted | admin-only | 200, 400, 401, 403, 404, 411, 413, 429 |
| GET | /media/slots/{file} | Serve one uploaded slot image from data/slots/. The name must match ^[a-f0-9]{32}\.(png|jpg|webp)$ and exist; the content type comes from the extension; nosniff; immutable cache (a new upload always has a new name) | public | 200, 404 |
| GET | / | "Landing page (HTML). The server fills the src and alt of every <img data-slot> from data/slots.json at each request, so an uploaded slot image shows without a rebuild; unchanged slots keep the default image written by the builder" | public | 200, 404 |
