// بک‌اند فروشگاه. بدون هیچ کتابخانه‌ی اضافه؛ Node نسخه‌ی ۱۸ به بالا.
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const PORT = process.env.PORT || 3000, HOST = process.env.HOST || "127.0.0.1";
const PASS = process.env.ADMIN_PASSWORD || "";
const DIR = path.join(__dirname, "data");
fs.mkdirSync(DIR, { recursive: true });

// ذخیره‌سازی ساده در فایل JSON (برای پروژه‌ی دانشگاهی و ترافیک کم)
const read = n => { try { return JSON.parse(fs.readFileSync(path.join(DIR, n + ".json"), "utf8")); } catch (e) { if (e.code === "ENOENT") return []; throw e; } };
const write = (n, v) => { const f = path.join(DIR, n + ".json"); fs.writeFileSync(f + ".tmp", JSON.stringify(v, null, 1)); fs.renameSync(f + ".tmp", f); };
const nextId = list => list.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1;

// اگر پشت پراکسی (nginx و مانند آن) هستی، با TRUST_PROXY=1 آدرس واقعی کاربر از آخرین مقدار X-Forwarded-For خوانده می‌شود
const clientIp = req => process.env.TRUST_PROXY === "1" ? (String(req.headers["x-forwarded-for"] || "").split(",").pop().trim() || req.socket.remoteAddress) : req.socket.remoteAddress;
const SECURITY = { "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "same-origin", "Content-Security-Policy": "frame-ancestors 'none'; base-uri 'self'; form-action 'self'" };
const send = (res, code, body, type = "application/json; charset=utf-8", extra = {}) => {
  res.writeHead(code, { "Content-Type": type, ...SECURITY, ...extra });
  res.end(typeof body === "string" ? body : JSON.stringify(body));
};
const fail = (code, message) => Object.assign(new Error(message), { code });

function body(req, limit) {
  return new Promise((ok, no) => {
    if (!String(req.headers["content-type"]).startsWith("application/json")) return no(fail(415, "فقط JSON"));
    let size = 0; const parts = [];
    req.on("data", c => { size += c.length; if (size > limit) { no(fail(413, "حجم زیاد است")); req.destroy(); } else parts.push(c); });
    req.on("end", () => { try { const v = JSON.parse(Buffer.concat(parts).toString("utf8")); if (!v || typeof v !== "object") throw 0; ok(v); } catch (e) { no(fail(400, "داده نامعتبر")); } });
    req.on("error", no);
  });
}
const text = (v, max, required) => { const s = String(v ?? "").trim().slice(0, max); if (required && !s) throw fail(400, "فیلد ضروری خالی است"); return s; };

// حداکثر ۱۰ ثبت در دقیقه از هر آدرس
const hits = new Map();
function limit(req) {
  const ip = clientIp(req), now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (list.length >= 10) throw fail(429, "کمی بعد دوباره تلاش کن");
  list.push(now); hits.set(ip, list);
}
// جلوگیری از حدس زدن رمز: بعد از ۵ ورود ناموفق از یک آدرس، ۱۰ دقیقه قفل می‌شود
const bad = new Map();
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 60000)) hits.delete(k); for (const [k, v] of bad) if (!v.some(t => now - t < 600000)) bad.delete(k); }, 60000).unref();
function adminOk(req) {
  if (!PASS) return false;
  const ip = clientIp(req), now = Date.now(), fails = (bad.get(ip) || []).filter(t => now - t < 600000);
  if (fails.length >= 5) throw fail(429, "ورودهای ناموفق زیاد بود؛ ۱۰ دقیقه بعد دوباره تلاش کن");
  const ok = isAdmin(req);
  if (!ok && req.headers.authorization) fails.push(now); // درخواست بدون رمز (اولین باز شدن صفحه) شمرده نمی‌شود
  if (fails.length) bad.set(ip, fails); else bad.delete(ip);
  return ok;
}
function isAdmin(req) {
  if (!PASS) return false;
  const given = Buffer.from(String(req.headers.authorization || "").replace(/^Basic /, ""), "base64").toString("utf8");
  const h = s => crypto.createHash("sha256").update(s).digest();
  return crypto.timingSafeEqual(h(given), h("admin:" + PASS));
}
// مبلغ فقط وقتی حساب می‌شود که همه‌ی قیمت‌ها عدد روشن باشند
const amount = p => {
  const s = String(p).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/(تومان|ریال)/, "").trim();
  return /^[\d,٬\s]+$/.test(s) ? Number(s.replace(/\D/g, "")) : null;
};

async function api(req, res, url) {
  const m = req.method;
  if (m === "GET" && url === "/api/products") return send(res, 200, read("products"));
  if (m === "GET" && url === "/api/news") return send(res, 200, read("news"));

  if (m === "POST" && url === "/api/messages") {
    limit(req); const b = await body(req, 10000), list = read("messages");
    list.push({ id: nextId(list), name: text(b.name, 80), text: text(b.text, 2000, true), at: new Date().toISOString() });
    write("messages", list); return send(res, 201, { ok: true });
  }
  if (m === "POST" && url === "/api/orders") {
    limit(req); const b = await body(req, 10000), products = read("products"), list = read("orders");
    if (!Array.isArray(b.items) || !b.items.length || b.items.length > 50) throw fail(400, "سبد خالی یا خیلی بزرگ است");
    const items = b.items.map(id => { const p = products.find(x => x.id === id); if (!p) throw fail(400, "محصول پیدا نشد"); return { id, name: p.name, price: p.price }; });
    const phone = text(b.phone, 20, true);
    if (!/^[0-9۰-۹+\s-]{8,20}$/.test(phone)) throw fail(400, "شماره‌ی تماس درست نیست");
    const prices = items.map(i => amount(i.price));
    const order = { id: nextId(list), name: text(b.name, 80, true), phone, items, total: prices.includes(null) ? null : prices.reduce((a, c) => a + c, 0), paid: false, at: new Date().toISOString() };
    list.push(order); write("orders", list); return send(res, 201, { ok: true, id: order.id });
  }

  if (!url.startsWith("/api/admin/")) throw fail(404, "پیدا نشد");
  if (!adminOk(req)) return send(res, 401, { error: "ورود لازم است" }, undefined, { "WWW-Authenticate": 'Basic realm="admin", charset="UTF-8"' });
  if (m === "GET" && url === "/api/admin/data") return send(res, 200, { products: read("products"), news: read("news"), orders: read("orders"), messages: read("messages") });
  // هدر x-admin جلوی درخواست جعلی از سایت‌های دیگر را می‌گیرد
  if (req.headers["x-admin"] !== "1") throw fail(403, "درخواست نامعتبر");
  if (m === "POST" && url === "/api/admin/products") {
    const b = await body(req, 3000000), list = read("products"), img = String(b.img || "");
    if (img && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(img)) throw fail(400, "عکس نامعتبر");
    list.push({ id: nextId(list), name: text(b.name, 120, true), price: text(b.price, 60), spec: text(b.spec, 500), img });
    write("products", list); return send(res, 201, { ok: true });
  }
  if (m === "POST" && url === "/api/admin/news") {
    const b = await body(req, 20000), list = read("news");
    list.unshift({ id: nextId(list), title: text(b.title, 150), text: text(b.text, 5000, true) });
    write("news", list); return send(res, 201, { ok: true });
  }
  const del = url.match(/^\/api\/admin\/(products|news)\/(\d+)$/);
  if (m === "DELETE" && del) { write(del[1], read(del[1]).filter(x => x.id !== Number(del[2]))); return send(res, 200, { ok: true }); }
  throw fail(404, "پیدا نشد");
}

const page = f => fs.readFileSync(path.join(__dirname, f), "utf8");
http.createServer(async (req, res) => {
  try {
    const url = req.url.split("?")[0];
    if (url.startsWith("/api/")) return await api(req, res, url);
    if (url === "/") return send(res, 200, page("public/index.html"), "text/html; charset=utf-8");
    if (url.startsWith("/assets/")) { // files made by the React build (hashed names); only these types, only inside public/assets
      const root = path.join(__dirname, "public", "assets"), f = path.join(root, path.normalize(url.slice(8)));
      const types = { ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };
      const ct = types[path.extname(f)];
      if (ct && f.startsWith(root + path.sep) && fs.existsSync(f)) { res.writeHead(200, { "Content-Type": ct, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" }); return res.end(fs.readFileSync(f)); }
      return send(res, 404, { error: "پیدا نشد" });
    }
    if (url === "/admin") {
      if (!PASS) return send(res, 403, "پنل مدیریت خاموش است. سرور را با ADMIN_PASSWORD اجرا کن.", "text/plain; charset=utf-8");
      if (!adminOk(req)) return send(res, 401, "ورود لازم است", "text/plain; charset=utf-8", { "WWW-Authenticate": 'Basic realm="admin", charset="UTF-8"' });
      return send(res, 200, page("admin.html"), "text/html; charset=utf-8");
    }
    send(res, 404, { error: "پیدا نشد" });
  } catch (e) {
    const code = Number.isInteger(e.code) ? e.code : 500;
    if (code === 500) console.error(e);
    if (!res.headersSent) send(res, code, { error: code === 500 ? "خطای سرور" : e.message });
  }
}).listen(PORT, HOST, () => console.log(`سایت: http://localhost:${PORT}   مدیریت: http://localhost:${PORT}/admin (نام کاربری admin)`));
