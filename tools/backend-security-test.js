#!/usr/bin/env node
// Starts the generated backend (server.js) in a temp folder and checks the security behaviour for real.
// usage: node tools/backend-security-test.js [path/to/server.js]   (default: the site-builder template)
const fs = require("fs"), os = require("os"), path = require("path"), http = require("http"), { spawn } = require("child_process");
const src = path.resolve(process.argv[2] || ".agents/skills/site-builder/assets/backend/server.js");
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? "PASS  " : "FAIL  ") + m); };
const req = (port, p, { method = "GET", headers = {}, body } = {}) => new Promise((res, rej) => {
  const r = http.request({ host: "127.0.0.1", port, path: p, method, headers: body ? { "content-type": "application/json", ...headers } : headers }, x => { let d = ""; x.on("data", c => d += c); x.on("end", () => res({ code: x.statusCode, headers: x.headers, text: d })); });
  r.on("error", rej); if (body) r.write(JSON.stringify(body)); r.end();
});
const basic = pw => "Basic " + Buffer.from("admin:" + pw).toString("base64");
async function start(port, env) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bst-")); fs.copyFileSync(src, path.join(dir, "server.js")); fs.writeFileSync(path.join(dir, "admin.html"), "<p>admin</p>");
  fs.mkdirSync(path.join(dir, "public"), { recursive: true }); fs.writeFileSync(path.join(dir, "public/index.html"), "<p>home</p>");
  fs.mkdirSync(path.join(dir, "data")); fs.writeFileSync(path.join(dir, "data/products.json"), JSON.stringify([{ id: 1, name: "کتاب", price: "۱۰۰٬۰۰۰ تومان" }]));
  const p = spawn(process.execPath, ["server.js"], { cwd: dir, env: { ...process.env, PORT: String(port), ...env }, stdio: "ignore" });
  for (let i = 0; i < 50; i++) { try { await req(port, "/api/products"); return p; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }
  p.kill(); throw new Error("server did not start");
}
(async () => {
  let s = await start(34567, { ADMIN_PASSWORD: "right-pass" });
  try {
    const a = await req(34567, "/api/products");
    ok(a.headers["x-frame-options"] === "DENY" && /frame-ancestors 'none'/.test(a.headers["content-security-policy"] || "") && a.headers["referrer-policy"], "security headers are sent");
    const t = await req(34567, "/assets/../server.js"); ok(t.code === 404 && !/createServer/.test(t.text), "path traversal under /assets is refused");
    ok((await req(34567, "/api/admin/data")).code === 401, "admin API needs a login");
    ok((await req(34567, "/api/orders", { method: "POST", body: { name: "x", phone: "0912", items: [] } })).code === 400, "empty cart is refused");
    const o = await req(34567, "/api/orders", { method: "POST", body: { name: "علی", phone: "09120000000", items: [1], total: 1 } });
    ok(o.code === 201, "valid order is accepted");
    const d = JSON.parse((await req(34567, "/api/admin/data", { headers: { authorization: basic("right-pass") } })).text);
    ok(d.orders.length === 1 && d.orders[0].total === 100000, "the total is computed on the server, the client value is ignored");
    for (let i = 0; i < 5; i++) { const r = await req(34567, "/api/admin/data", { headers: { authorization: basic("wrong" + i) } }); if (r.code !== 401) ok(false, "wrong password gives 401 (got " + r.code + ")"); }
    ok((await req(34567, "/api/admin/data", { headers: { authorization: basic("wrong9") } })).code === 429, "6th wrong password is locked out (429)");
    ok((await req(34567, "/api/admin/data", { headers: { authorization: basic("right-pass") } })).code === 429, "the lock holds even for the right password");
    let last = 0; for (let i = 0; i < 12; i++) last = (await req(34567, "/api/messages", { method: "POST", headers: { "x-forwarded-for": "9.9." + i + ".1" }, body: { text: "hi" } })).code;
    ok(last === 429, "message rate limit works and a spoofed X-Forwarded-For does not bypass it");
  } finally { s.kill(); }
  s = await start(34568, { ADMIN_PASSWORD: "right-pass", TRUST_PROXY: "1" });
  try {
    let a = 0; for (let i = 0; i < 12; i++) a = (await req(34568, "/api/messages", { method: "POST", headers: { "x-forwarded-for": "1.1.1.1" }, body: { text: "hi" } })).code;
    const b = await req(34568, "/api/messages", { method: "POST", headers: { "x-forwarded-for": "2.2.2.2" }, body: { text: "hi" } });
    ok(a === 429 && b.code === 201, "behind a proxy (TRUST_PROXY=1) each real client has its own limit");
  } finally { s.kill(); }
  console.log(`\npassed ${pass}, failed ${fail}`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e.message); process.exit(1); });
