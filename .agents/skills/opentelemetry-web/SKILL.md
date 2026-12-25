---
name: opentelemetry-web
description: Collect traces and metrics from browser and server. Use for monitoring setup.
---

1. Instrument the server and the key browser interactions.
2. Propagate trace IDs.
3. Sample sensibly; strip personal data.
4. Send to the approved backend.

Quality bar: A slow request can be followed across front end and back end.
Common mistakes: Collecting personal data in spans.
