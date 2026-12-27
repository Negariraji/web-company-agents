#!/usr/bin/env node
// react-site-builder: node build-react-site.js <site.json> <out-dir> [--preset shop|company|portfolio|cafe|none] [--layout shop|company|portfolio|cafe]
// Writes the back end and data with the site-builder skill, then a Vite + React front end into <out-dir>/app (RTL Persian, accessible, reduced-motion safe).
// Next steps (the agent runs them; they need the network and approved dependencies):
//   node apply-preset.js <out-dir>/app <preset>     adds the animated components from the official React Bits registry
//   (cd <out-dir>/app && npm install --ignore-scripts && npm run build)    the build writes <out-dir>/public
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path"), cp = require("child_process");
const a = process.argv.slice(2), site = a[0], out = a[1], pi = a.indexOf("--preset"), preset = pi >= 0 ? a[pi + 1] : "shop";
if (!site || !out) { console.error("usage: build-react-site.js <site.json> <out-dir> [--preset shop|company|portfolio|cafe|none] [--layout shop|company|portfolio|cafe]"); process.exit(2); }
const presets = JSON.parse(fs.readFileSync(path.join(__dirname, "../references/presets.json"), "utf8")).presets;
if (!presets[preset]) { console.error("unknown preset " + preset + " (use: " + Object.keys(presets).join(", ") + ")"); process.exit(2); }
const b = cp.spawnSync("node", [path.resolve(__dirname, "../../site-builder/scripts/build-site.js"), site, out], { encoding: "utf8" });
if (b.status !== 0) { console.error(b.stderr || b.stdout); process.exit(b.status || 1); }
if (!["shop", "cafe", "company", "portfolio"].includes(a.includes("--layout") ? a[a.indexOf("--layout") + 1] : presets[preset].layout || "shop")) { console.error("unknown layout"); process.exit(2); }
const items = presets[preset].items.map(x => x.name), layout = (a.includes("--layout") ? a[a.indexOf("--layout") + 1] : presets[preset].layout) || "shop", has = n => items.includes(n);
const S = JSON.parse(fs.readFileSync(site, "utf8")), c = S.content || {}, info = S.info || {};
const HUE = { "سبز": "#2f6b2a", "آبی": "#2f5d9e", "قرمز": "#b23a3a", "بنفش": "#6b4a94", "نارنجی": "#a64f12", "صورتی": "#a8456a" };
const acc = HUE[S.accent] || (/^#[0-9a-f]{6}$/i.test(S.accent || "") ? S.accent : "#2f6b2a");
const data = { brand: info["نام برند"] || info.brand || "", contact: info["راه تماس"] || info.contact || "", hero: c.heroTitle || c.tagline || "", heroText: c.heroText || "", cta: c.cta || "مشاهده‌ی محصولات",
  aboutTitle: c.aboutTitle || "درباره‌ی ما", aboutText: c.aboutText || "", features: c.features || [], stats: Array.isArray(c.stats) ? c.stats.filter(s => s && s.label && Number.isFinite(Number(s.value))).slice(0, 4) : [], works: Array.isArray(c.works) ? c.works.slice(0, 12) : [], cart: (S.opt?.feats || ["cart"]).includes("cart") };
if (!(layout === "shop" || layout === "cafe")) data.cart = false;
const app = path.join(out, "app"); fs.mkdirSync(path.join(app, "src/components/react-bits"), { recursive: true });
const w = (f, t) => fs.writeFileSync(path.join(app, f), t);
w("package.json", JSON.stringify({ name: "site-app", private: true, type: "module", scripts: { build: "vite build" }, dependencies: { react: "18.3.1", "react-dom": "18.3.1" }, devDependencies: { vite: "5.4.11", "@vitejs/plugin-react": "4.3.4" } }, null, 2));
w("vite.config.js", 'import { defineConfig } from "vite";\nimport react from "@vitejs/plugin-react";\nexport default defineConfig({ plugins: [react()], build: { outDir: "../public", emptyOutDir: true, assetsDir: "assets" } });\n');
w("index.html", `<!doctype html>\n<html lang="fa" dir="rtl">\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${data.brand.replace(/[<&>"]/g, "")}</title><meta name="description" content="${(data.heroText || data.hero).replace(/[<&>"]/g, "").slice(0, 150)}"></head>\n<body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body>\n</html>\n`);
// Persian font bundled with the site (SIL OFL 1.1 allows it); no request to Google Fonts
for (const f of ["Vazirmatn.woff2", "OFL.txt"]) { const d = path.join(out, "app/public/assets/fonts", f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(__dirname, "../../site-builder/assets/fonts", f), d); }
w("src/site.json", JSON.stringify(data, null, 1));
w("src/main.jsx", 'import { createRoot } from "react-dom/client";\nimport App from "./App.jsx";\nimport "./styles.css";\ncreateRoot(document.getElementById("root")).render(<App />);\n');
const imp = n => has(n) ? `import ${n} from "./components/react-bits/${n}.jsx";` : "";
const FALL = {
  BlurText: 'const BlurText = ({ text, className }) => <p className={className}>{text}</p>;',
  SpotlightCard: 'const SpotlightCard = ({ children, className }) => <div className={"card " + (className || "")}>{children}</div>;',
  CountUp: 'const CountUp = ({ to }) => <span>{to}</span>;',
  StarBorder: 'const StarBorder = ({ as: A = "a", children, ...p }) => <A className="btn" {...p}>{children}</A>;',
};
const comps = Object.keys(FALL).map(n => has(n) ? imp(n) : FALL[n]).join("\n");
const FEAT = `<section aria-labelledby="ft"><h2 id="ft">چرا ما؟</h2><div className="grid">{site.features.map((f, i) => <SpotlightCard key={i} theme="light" className="item"><h3>{f.title}</h3><p>{f.text}</p></SpotlightCard>)}</div></section>`, SHOP = `<section id="shop" aria-labelledby="st"><h2 id="st">محصولات</h2><div className="grid">{products.map(p => <SpotlightCard key={p.id} theme="light" className="item"><h3>{p.name}</h3><p className="price">{p.price}</p>{site.cart && <button className="btn" data-add={p.id} onClick={() => setCart(c => [...c, p.id])}>افزودن به سبد</button>}</SpotlightCard>)}</div></section>`, CART = `{site.cart && <section id="cart" aria-labelledby="ct"><h2 id="ct">سبد خرید</h2>
        {cart.length === 0 ? <p>سبد خالی است.</p> : <ul>{cart.map((id, i) => <li key={i}>{find(id)?.name}</li>)}</ul>}
        <div className="form"><label htmlFor="on">نام</label><input id="on" value={name} onChange={e => setName(e.target.value)} autoComplete="name" />
        <label htmlFor="op">شماره‌ی تماس</label><input id="op" value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" dir="ltr" />
        <button className="btn" id="pay" onClick={pay}>ثبت سفارش</button><p id="paymsg" role="status" aria-live="polite">{msg}</p></div></section>}`, ABOUT = `<section id="about" aria-labelledby="at"><h2 id="at">{site.aboutTitle}</h2><p>{site.aboutText}</p></section>`, CONT = `<section id="contact" aria-labelledby="kt"><h2 id="kt">تماس با ما</h2>{site.contact && <p>{site.contact}</p>}
        <form className="form" onSubmit={send}><label htmlFor="n">نام</label><input id="n" name="n" required /><label htmlFor="c">راه تماس</label><input id="c" name="c" required /><label htmlFor="t">پیام</label><textarea id="t" name="t" required rows="4" /><button className="btn" type="submit">ارسال پیام</button><p role="status" aria-live="polite">{cmsg}</p></form></section>`;
const ID = s => s; // parts of the page; layouts pick and order them
const NAV = { shop: [["shop", "محصولات"]], cafe: [["shop", "منو"]], company: [["services", "خدمات"]], portfolio: [["works", "نمونه‌کارها"]] }[layout] || [["shop", "محصولات"]];
const cartOn = layout === "shop" || layout === "cafe";
const TOP = `    <a className="skip" href="#main">رفتن به محتوا</a>
    <header className="bar"><strong className="brand">{site.brand}</strong>
      <nav aria-label="منوی اصلی"><a data-nav="home" href="#top">خانه</a>${NAV.map(([id, l]) => `<a data-nav="${id === "services" || id === "works" ? id : "shop"}" href="#${id}">${l}</a>`).join("")}${cartOn ? '{site.cart && <a data-nav="cart" href="#cart">سبد خرید ({cart.length})</a>}' : ""}<a data-nav="about" href="#about">درباره‌ی ما</a><a data-nav="contact" href="#contact">تماس</a></nav></header>`;
const CTA_HREF = { shop: "#shop", cafe: "#shop", company: "#services", portfolio: "#works" }[layout] || "#shop";
const HERO = `      <section className="hero" id="top"><div role="heading" aria-level="1" className="h1"><BlurText text={site.hero} className="hero-title" animateBy="words" delay={120} /></div><p className="lead">{site.heroText}</p>${has("StarBorder") && layout !== "shop" ? `<StarBorder as="a" href="${CTA_HREF}">{site.cta}</StarBorder>` : `<a className="btn" href="${CTA_HREF}">{site.cta}</a>`}</section>`;
const STATS = `      {site.stats.length > 0 && <section aria-labelledby="stt"><h2 id="stt" className="sr-only">آمار</h2><ul className="stats">{site.stats.map(s => <li key={s.label}><strong className="num" role="img" aria-label={String(s.value)}><CountUp to={Number(s.value)} duration={2} separator="," /></strong><span>{s.label}</span></li>)}</ul></section>}`;
const SERVICES = (id, title) => `      <section id="${id}" aria-labelledby="${id}t"><h2 id="${id}t">${title}</h2><div className="grid">{site.features.map((f, i) => <SpotlightCard key={i} theme="light" className="item"><h3>{f.title}</h3><p>{f.text}</p></SpotlightCard>)}</div></section>`;
const WORKS = `      <section id="works" aria-labelledby="wt"><h2 id="wt">نمونه‌کارها</h2><div className="grid works">{(site.works.length ? site.works : site.features).map((w, i) => <SpotlightCard key={i} theme="light" className="item"><span className="num2" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><h3>{w.title}</h3><p>{w.text}</p></SpotlightCard>)}</div></section>`;
const MENU = `      <section id="shop" aria-labelledby="st"><h2 id="st">منو</h2><ul className="menu">{products.map(p => <li key={p.id}><span className="mname">{p.name}</span><span className="dots" aria-hidden="true" /><span className="price">{p.price}</span>{site.cart && <button className="btn small" data-add={p.id} onClick={() => setCart(c => [...c, p.id])}>افزودن</button>}</li>)}</ul></section>`;
const MAIN = {
  shop: [HERO, `      ${FEAT}`, `      ${SHOP}`, `      ${CART}`, `      ${ABOUT}`, `      ${CONT}`],
  cafe: [HERO, MENU, `      ${CART}`, `      ${ABOUT}`, `      ${CONT}`],
  company: [HERO, STATS, SERVICES("services", "خدمات ما"), `      ${ABOUT}`, `      ${CONT}`],
  portfolio: [HERO, WORKS, SERVICES("skills", "تخصص‌ها"), `      ${ABOUT}`, `      ${CONT}`],
}[layout].join("\n");
w("src/App.jsx", `import { useEffect, useState } from "react";
import site from "./site.json";
${comps}

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [msg, setMsg] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [cmsg, setCmsg] = useState("");
  useEffect(() => { fetch("/api/products").then(r => r.json()).then(setProducts).catch(() => setProducts([])); }, []);
  const find = id => products.find(p => p.id === id);
  async function pay() {
    setMsg("در حال ارسال...");
    try {
      const r = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, phone, items: cart }) });
      const j = await r.json();
      if (r.ok) { setMsg("سفارش شما ثبت شد. شماره‌ی سفارش: " + j.id); setCart([]); } else setMsg(j.error || "خطا در ثبت سفارش");
    } catch { setMsg("ارتباط با سرور برقرار نشد"); }
  }
  async function send(e) {
    e.preventDefault(); const f = new FormData(e.target);
    const r = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: f.get("n"), contact: f.get("c"), text: f.get("t") }) });
    setCmsg(r.ok ? "پیام شما ارسال شد" : "ارسال نشد"); if (r.ok) e.target.reset();
  }
  return (<>
${TOP}
    <main id="main">
${MAIN}
    </main>
    <footer className="foot">© {site.brand}</footer>
  </>);
}
`);
w("src/styles.css", `@font-face{font-family:"Vazirmatn";src:url("/assets/fonts/Vazirmatn.woff2") format("woff2");font-weight:100 900;font-display:swap}
:root{--bg:#faf8f4;--ink:#1f1c19;--muted:#57514a;--acc:${acc};--line:#ddd6ca}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.8 Vazirmatn,Tahoma,"Segoe UI",sans-serif}
.skip{position:absolute;inset-inline-start:8px;top:-60px;background:#fff;padding:8px 12px;border:2px solid var(--ink);z-index:9}.skip:focus{top:8px}
.bar{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;padding:14px 24px;border-bottom:1px solid var(--line)}
.bar nav{display:flex;flex-wrap:wrap;gap:16px}.bar a{color:var(--ink);text-decoration:none;padding:6px 2px;border-bottom:2px solid transparent}.bar a:hover{border-color:var(--acc)}
a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
main{max-width:1080px;margin:0 auto;padding:0 20px}section{padding:44px 0}
.hero{padding:72px 0 56px}.h1{font-size:clamp(2rem,6vw,3.6rem);line-height:1.3;font-weight:800;margin:0 0 12px}.hero-title{margin:0;font:inherit}
.lead{color:var(--muted);font-size:1.15rem;max-width:56ch}h2{font-size:1.6rem;margin:0 0 20px}h3{margin:0 0 6px;font-size:1.1rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px}.item{padding:20px}.card{background:#fff;border:1px solid var(--line);border-radius:14px}
.spotlight-card.item{color:var(--ink)}.price{color:var(--muted);margin:0 0 12px}
.btn{display:inline-block;background:var(--acc);color:#fff;border:0;border-radius:10px;padding:10px 20px;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}.btn:hover{filter:brightness(.92)}
.form{display:grid;gap:8px;max-width:420px}input,textarea{font:inherit;padding:10px;border:1px solid #8b8479;border-radius:8px;background:#fff;color:var(--ink)}label{font-weight:700}
.foot{text-align:center;padding:28px;color:var(--muted);border-top:1px solid var(--line)}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.stats{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:18px;text-align:center}.stats li{display:grid;gap:2px;padding:18px;border:1px solid var(--line);border-radius:14px;background:#fff}.num{font-size:2.2rem;line-height:1.2;color:var(--acc)}
.num2{display:block;color:var(--muted);font-weight:700;margin-bottom:6px}.works .item h3{font-size:1.25rem}
.menu{list-style:none;margin:0;padding:0;display:grid;gap:10px}.menu li{display:flex;align-items:baseline;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}.mname{font-weight:700}.dots{flex:1;border-bottom:2px dotted #9a9286;transform:translateY(-4px)}.menu .price{margin:0}.btn.small{padding:4px 12px;font-size:.9rem}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`);
console.log(`React app written to ${app} (preset ${preset}). Next: node apply-preset.js ${app} ${preset}; then npm install --ignore-scripts and npm run build inside it.`);
