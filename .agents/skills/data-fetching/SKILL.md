---
name: data-fetching
description: Fetch data without waterfalls, with caching and error handling. Use for any data-driven page.
---

1. Fetch in parallel what is independent.
2. Validate responses with the shared schema.
3. Decide cache and revalidation per request.
4. Handle errors and empty results as designed states.
5. Never send secrets to the browser.

Quality bar: No request waits on another without need; failures show the designed error state.
Common mistakes: Fetch inside loops; ignoring error branches.
