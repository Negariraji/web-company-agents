---
name: nextjs-app-router
description: Use routing, layouts, loading and error files correctly in a Next.js app. Use when the project uses Next.js.
---

1. Routes from folders; layouts for shared chrome.
2. loading and error files for each route that fetches data.
3. Fetch data in server components; keep secrets on the server.
4. Metadata per page for SEO.
5. Do not read cookies or headers in components that must be static.

Quality bar: Each route has loading, error and metadata.
Common mistakes: "use client" at the top of every file; fetching in the browser what the server could fetch.
