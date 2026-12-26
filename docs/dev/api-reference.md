# API reference (generated from api/openapi.yaml; do not edit by hand)

| Method | Path | Summary | Policy | Responses |
|---|---|---|---|---|
| POST | /api/orders | Place an order (name, phone, items) | public | 201, 400, 429 |
| GET | /api/admin/data | List orders, products and news for the admin panel | admin-only | 200, 401, 403 |
