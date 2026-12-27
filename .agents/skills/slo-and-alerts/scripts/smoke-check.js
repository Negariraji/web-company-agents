#!/usr/bin/env node
// slo-and-alerts / real-user-monitoring: node smoke-check.js <base-url> [--n 5] [--p95 1500]
// Checks a RUNNING site: pages, API, admin protection, security headers, response time. Needs Node >= 18. Exit 1 on failure.
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const a = process.argv.slice(2), base = (a.find(x => /^https?:/.test(x)) || "").replace(/\/$/, "");
if (!base) { console.error("usage: smoke-check.js <base-url> [--n 5] [--p95 1500]"); process.exit(2); }
const opt = (n, d) => { const i = a.indexOf("--" + n); return i >= 0 ? Number(a[i + 1]) : d; }, N = opt("n", 5), P95 = opt("p95", 1500);
const bad = [], rep = {};
const t = async (p, init) => { const s = Date.now(), r = await fetch(base + p, { redirect: "manual", ...init }); const text = await r.text(); return { r, text, ms: Date.now() - s }; };
(async () => {
  const home = await t("/"); rep.home = { status: home.r.status, ms: home.ms };
  if (home.r.status !== 200) bad.push(`/ answered ${home.r.status}`); else { if (!/<html[^>]+lang=/i.test(home.text)) bad.push("home page has no lang"); if (!/dir=["']rtl/i.test(home.text) && /[\u0600-\u06FF]/.test(home.text)) bad.push("Persian page without dir=rtl"); }
  const prods = await t("/api/products"); rep.products = { status: prods.r.status, ms: prods.ms };
  try { if (prods.r.status !== 200 || !Array.isArray(JSON.parse(prods.text))) bad.push("/api/products is not a JSON list"); } catch (e) { bad.push("/api/products is not JSON"); }
  const adm = await t("/api/admin/data"); rep.adminApi = { status: adm.r.status }; if (adm.r.status === 200) bad.push("ADMIN DATA IS PUBLIC: /api/admin/data answered 200 without a login");
  const pg = await t("/admin"); rep.adminPage = { status: pg.r.status }; if (pg.r.status === 200) bad.push("ADMIN PAGE IS PUBLIC without a login");
  const bo = await t("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: [] }) }); rep.emptyOrder = { status: bo.r.status }; if (bo.r.status !== 400 && bo.r.status !== 429) bad.push(`empty order should be refused with 400, got ${bo.r.status}`);
  const h = home.r.headers; for (const k of ["x-content-type-options", "x-frame-options"]) if (!h.get(k)) bad.push("missing header " + k);
  if (base.startsWith("http://") && !/localhost|127\.0\.0\.1/.test(base)) bad.push("production URL is plain http (use HTTPS)");
  const ms = []; for (let i = 0; i < N; i++) ms.push((await t("/")).ms); ms.sort((x, y) => x - y); const p95 = ms[Math.min(ms.length - 1, Math.ceil(ms.length * .95) - 1)]; rep.latency = { samples: ms, p95 }; if (p95 > P95) bad.push(`p95 ${p95} ms is over ${P95} ms`);
  console.log(JSON.stringify(rep, null, 1)); if (bad.length) { console.error("SMOKE CHECK FAILED:\n" + bad.join("\n")); process.exit(1); } console.log("OK: smoke check passed");
})().catch(e => { console.error("could not reach " + base + ": " + e.message); process.exit(1); });
