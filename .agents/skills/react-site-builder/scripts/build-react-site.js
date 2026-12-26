#!/usr/bin/env node
// react-site-builder: node build-react-site.js <site.json> <out-dir> [--preset shop|none]
// Writes the back end and data with the site-builder skill, then a Vite + React front end into <out-dir>/app (RTL Persian, accessible, reduced-motion safe).
// Next steps (the agent runs them; they need the network and approved dependencies):
//   node apply-preset.js <out-dir>/app <preset>     adds the animated components from the official React Bits registry
//   (cd <out-dir>/app && npm install --ignore-scripts && npm run build)    the build writes <out-dir>/public
const fs = require("fs"), path = require("path"), cp = require("child_process");
const a = process.argv.slice(2), site = a[0], out = a[1], pi = a.indexOf("--preset"), preset = pi >= 0 ? a[pi + 1] : "shop";
if (!site || !out) { console.error("usage: build-react-site.js <site.json> <out-dir> [--preset shop|none]"); process.exit(2); }
const presets = JSON.parse(fs.readFileSync(path.join(__dirname, "../references/presets.json"), "utf8")).presets;
if (!presets[preset]) { console.error("unknown preset " + preset + " (use: " + Object.keys(presets).join(", ") + ")"); process.exit(2); }
const b = cp.spawnSync("node", [path.resolve(__dirname, "../../site-builder/scripts/build-site.js"), site, out], { encoding: "utf8" });
if (b.status !== 0) { console.error(b.stderr || b.stdout); process.exit(b.status || 1); }
const S = JSON.parse(fs.readFileSync(site, "utf8")), c = S.content || {}, info = S.info || {};
const HUE = { "سبز": "#2f6b2a", "آبی": "#2f5d9e", "قرمز": "#b23a3a", "بنفش": "#6b4a94", "نارنجی": "#a64f12", "صورتی": "#a8456a" };
const acc = HUE[S.accent] || (/^#[0-9a-f]{6}$/i.test(S.accent || "") ? S.accent : "#2f6b2a");
const data = { brand: info["نام برند"] || info.brand || "", contact: info["راه تماس"] || info.contact || "", hero: c.heroTitle || c.tagline || "", heroText: c.heroText || "", cta: c.cta || "مشاهده‌ی محصولات",
  aboutTitle: c.aboutTitle || "درباره‌ی ما", aboutText: c.aboutText || "", features: c.features || [], cart: (S.opt?.feats || ["cart"]).includes("cart") };
const app = path.join(out, "app"); fs.mkdirSync(path.join(app, "src/components/react-bits"), { recursive: true });
const w = (f, t) => fs.writeFileSync(path.join(app, f), t);
w("package.json", JSON.stringify({ name: "site-app", private: true, type: "module", scripts: { build: "vite build" }, dependencies: { react: "18.3.1", "react-dom": "18.3.1" }, devDependencies: { vite: "5.4.11", "@vitejs/plugin-react": "4.3.4" } }, null, 2));
w("vite.config.js", 'import { defineConfig } from "vite";\nimport react from "@vitejs/plugin-react";\nexport default defineConfig({ plugins: [react()], build: { outDir: "../public", emptyOutDir: true, assetsDir: "assets" } });\n');
w("index.html", `<!doctype html>\n<html lang="fa" dir="rtl">\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${data.brand.replace(/[<&>"]/g, "")}</title><meta name="description" content="${(data.heroText || data.hero).replace(/[<&>"]/g, "").slice(0, 150)}"></head>\n<body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body>\n</html>\n`);
// Persian font bundled with the site (SIL OFL 1.1 allows it); no request to Google Fonts
for (const f of ["Vazirmatn.woff2", "OFL.txt"]) { const d = path.join(out, "app/public/assets/fonts", f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(__dirname, "../../site-builder/assets/fonts", f), d); }
w("src/site.json", JSON.stringify(data, null, 1));
w("src/main.jsx", 'import { createRoot } from "react-dom/client";\nimport App from "./App.jsx";\nimport "./styles.css";\ncreateRoot(document.getElementById("root")).render(<App />);\n');
const hasRB = preset !== "none";
w("src/App.jsx", `import { useEffect, useState } from "react";
import site from "./site.json";
${hasRB ? 'import BlurText from "./components/react-bits/BlurText.jsx";\nimport SpotlightCard from "./components/react-bits/SpotlightCard.jsx";' : 'const BlurText = ({ text, className }) => <p className={className}>{text}</p>;\nconst SpotlightCard = ({ children, className }) => <div className={"card " + (className || "")}>{children}</div>;'}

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
    <a className="skip" href="#main">رفتن به محتوا</a>
    <header className="bar"><strong className="brand">{site.brand}</strong>
      <nav aria-label="منوی اصلی"><a data-nav="home" href="#top">خانه</a><a data-nav="shop" href="#shop">محصولات</a>{site.cart && <a data-nav="cart" href="#cart">سبد خرید ({cart.length})</a>}<a data-nav="about" href="#about">درباره‌ی ما</a><a data-nav="contact" href="#contact">تماس</a></nav></header>
    <main id="main">
      <section className="hero" id="top"><div role="heading" aria-level="1" className="h1"><BlurText text={site.hero} className="hero-title" animateBy="words" delay={120} /></div><p className="lead">{site.heroText}</p><a className="btn" href="#shop">{site.cta}</a></section>
      <section aria-labelledby="ft"><h2 id="ft">چرا ما؟</h2><div className="grid">{site.features.map((f, i) => <SpotlightCard key={i} theme="light" className="item"><h3>{f.title}</h3><p>{f.text}</p></SpotlightCard>)}</div></section>
      <section id="shop" aria-labelledby="st"><h2 id="st">محصولات</h2><div className="grid">{products.map(p => <SpotlightCard key={p.id} theme="light" className="item"><h3>{p.name}</h3><p className="price">{p.price}</p>{site.cart && <button className="btn" data-add={p.id} onClick={() => setCart(c => [...c, p.id])}>افزودن به سبد</button>}</SpotlightCard>)}</div></section>
      {site.cart && <section id="cart" aria-labelledby="ct"><h2 id="ct">سبد خرید</h2>
        {cart.length === 0 ? <p>سبد خالی است.</p> : <ul>{cart.map((id, i) => <li key={i}>{find(id)?.name}</li>)}</ul>}
        <div className="form"><label htmlFor="on">نام</label><input id="on" value={name} onChange={e => setName(e.target.value)} autoComplete="name" />
        <label htmlFor="op">شماره‌ی تماس</label><input id="op" value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" dir="ltr" />
        <button className="btn" id="pay" onClick={pay}>ثبت سفارش</button><p id="paymsg" role="status" aria-live="polite">{msg}</p></div></section>}
      <section id="about" aria-labelledby="at"><h2 id="at">{site.aboutTitle}</h2><p>{site.aboutText}</p></section>
      <section id="contact" aria-labelledby="kt"><h2 id="kt">تماس با ما</h2>{site.contact && <p>{site.contact}</p>}
        <form className="form" onSubmit={send}><label htmlFor="n">نام</label><input id="n" name="n" required /><label htmlFor="c">راه تماس</label><input id="c" name="c" required /><label htmlFor="t">پیام</label><textarea id="t" name="t" required rows="4" /><button className="btn" type="submit">ارسال پیام</button><p role="status" aria-live="polite">{cmsg}</p></form></section>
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
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`);
console.log(`React app written to ${app} (preset ${preset}). Next: node apply-preset.js ${app} ${preset}; then npm install --ignore-scripts and npm run build inside it.`);
