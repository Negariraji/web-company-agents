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
