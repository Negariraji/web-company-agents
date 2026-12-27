#!/usr/bin/env node
// ساخت سایت از project/site.json. استفاده: node build-site.js site.json خروجی/
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs=require("fs"),path=require("path");
const [,, inp, out="out"]=process.argv;
if(!inp){console.error("استفاده: node build-site.js site.json [خروجی]");process.exit(1)}
const S=Object.assign({tpl:"soft",info:{},img:{},pimg:{},blocks:[],accent:"",opt:{pages:["shop","about","contact"],feats:["cart","search"],custom:[],data:{}},products:[],out:{}},JSON.parse(fs.readFileSync(inp,"utf8")));
S.info["نام برند"]=S.info["نام برند"]||S.info.brand||"";S.info["راه تماس"]=S.info["راه تماس"]||S.info.contact||"";if(!S.info["نام برند"]){console.error("info.brand (نام برند) is required");process.exit(1)}
const live=()=>{},seo=()=>{};
const PAGES={shop:"محصولات",about:"درباره‌ی ما",news:"اخبار و اطلاعیه",faq:"سؤالات متداول",contact:"تماس با ما"};
const FEATS={cart:"سبد خرید",search:"جست‌وجوی محصول",gateway:"درگاه پرداخت",torob:"اتصال به ترب",emalls:"اتصال به ایمالز",basalam:"اتصال به باسلام",torobpay:"ترب‌پی",digipay:"دیجی‌پی",snapppay:"اسنپ‌پی",enamad:"اینماد",chat:"دکمه‌ی واتساپ/تلگرام"};

const HUEN={"سبز":"#7fbf78","آبی":"#7aa7e6","قرمز":"#e07a7a","بنفش":"#b394e0","نارنجی":"#f0a060","صورتی":"#e88aad"};
const HUE={"سبز":"#4f7a4a","آبی":"#2f5d9e","قرمز":"#b23a3a","بنفش":"#6b4a94","نارنجی":"#c96a2b","صورتی":"#c05a7e"};
const T={
 soft:{name:"نرم و ارگانیک",desc:"مبلمان، دکوراسیون، کافه",c:["#adb292","#f0eade","#452d17","#2f2620"],font:"Lalezar",hero:"#adb292",bg:"#f0eade",ink:"#452d17",acc:"#452d17",dark:"#2f2620"},
 nature:{name:"طبیعی مینیمال",desc:"آرایشی، مراقبت پوست، محصولات طبیعی",c:["#d9d0c3","#f4f2ee","#8a6f55","#1f1c19"],font:"Markazi+Text",hero:"#d9d0c3",bg:"#f4f2ee",ink:"#1f1c19",acc:"#8a6f55",dark:"#b9a894"},
 mono:{name:"مد تک‌رنگ",desc:"پوشاک، مد، کفش",c:["#e4e2de","#f5f4f2","#888888","#0b0b0b"],font:"Vazirmatn",hero:"#e4e2de",bg:"#f5f4f2",ink:"#0b0b0b",acc:"#0b0b0b",dark:"#0b0b0b"},
 night:{name:"تیره‌ی لوکس",desc:"جواهر، عطر، خدمات خاص",c:["#0f1420","#1a2133","#c9a45c","#f3ead8"],font:"Amiri",hero:"#0f1420",bg:"#151b2a",ink:"#f3ead8",acc:"#c9a45c",dark:"#0a0e17"}};
function build(){
 const c=S.content;if(!c||!c.features||!c.products)return;const list=S.products?.length?S.products.map(([name,price,spec])=>({name,price,spec})):c.products;if(!T[S.tpl]){console.error("قالب ناشناس: "+S.tpl+"\nمجاز: "+Object.keys(T).join(", "));process.exit(2)}const t=T[S.tpl],m=S.tpl,acc=(S.tpl==="night"?HUEN:HUE)[S.accent]||S.accent||t.acc;
 const h=v=>String(v??"").replace(/[&<>"']/g,x=>"&#"+x.charCodeAt(0)+";");
 const brand=h(S.info["نام برند"]),contact=S.info["راه تماس"];
 const pic=(k,cls,i=0)=>S.img[k]?`<div class="ph ${cls}"><img src="${S.img[k]}" alt="${h(k[0]==="p"?list[+k[1]]?.name:k[0]==="f"?c.features[+k[1]]?.title:S.info["نام برند"])}"></div>`:`<div class="ph ${cls} empty e${i%4}" aria-hidden="true"><i></i><b></b></div>`;
 const prod=(i,cls)=>{const u=S.pimg?.[norm(list[i].name)];return u?`<div class="ph ${cls}"><img src="${u}" alt="${h(list[i].name)}"></div>`:pic("p"+i,cls,i)};
 const fontq=t.font==="Vazirmatn"?"":`&family=${t.font}`;
 const nav=`<nav><a class="logo" href="#top">${brand}</a><a href="#about">درباره‌ی ما</a><a href="#shop">محصولات</a><a href="#contact">تماس</a></nav>`;
 const btn=`<a class="btn" href="#shop">${h(c.cta)}</a>`;
 const prods=`<section id="shop" class="wrap rev"><h2>${m==="mono"?"برگزیده‌ها":"محصولات"}</h2><div class="prods">${list.slice(0,4).map((p,i)=>`<article>${prod(i,"card")}<h2 class="t">${h(p.name)}</h2><span>${h(p.price)}</span></article>`).join("")}</div></section>`;
 const feats=c.features.slice(0,3);
 let body="";
 if(m==="soft")body=`<header class="hero" id="top">${nav}<div class="stage">${pic("hero","main")}<h1 class="giant">${brand}</h1><aside>${[0,1,2].map(i=>`<a href="#shop">${list[i]?prod(i,"mini"):""}<small>${h(list[i]?.name)}</small></a>`).join("")}</aside><div class="lead"><p>${h(c.tagline)}</p>${btn}</div></div></header>
 <section id="about" class="wrap intro rev"><h2>${h(c.heroTitle)}</h2><p>${h(c.aboutText)}</p></section>
 <section class="wrap tri rev">${feats.map((f,i)=>`<article>${pic("f"+i,"tall",i+1)}<div><h2 class="t">${h(f.title)}</h2><a class="btn sm" href="#shop">خرید</a></div><p>${h(f.text)}</p></article>`).join("")}</section>
 <div class="band"><div class="marq" aria-hidden="true"><span>${(h(c.tagline)+" // ").repeat(8)}</span></div><div class="wrap split rev">${pic("f0","tall",2)}<div><h2>${h(c.bandTitle)}</h2><p>${h(c.bandText)}</p>${btn}</div></div></div>${prods}`;
 if(m==="nature")body=`<header class="hero" id="top">${nav}<div class="wrap split"><div><h1>${h(c.heroTitle)}</h1><p>${h(c.heroText)}</p>${btn}</div>${pic("hero","arch")}</div></header>
 <div id="about">${feats.map((f,i)=>`<section class="wrap split rev ${i%2?"flip":""}">${pic("f"+i,"wide",i)}<div><em>${["۰۱","۰۲","۰۳"][i]}</em><h2 class="t">${h(f.title)}</h2><p>${h(f.text)}</p></div></section>`).join("")}</div>${prods}
 <div class="band"><div class="wrap rev"><h2>${h(c.bandTitle)}</h2><p>${h(c.bandText)}</p>${btn}</div></div>`;
 if(m==="mono")body=`<div class="top">${h(c.tagline)}</div><header class="hero" id="top">${nav}<div class="stage"><h1 class="giant">${brand}</h1>${pic("hero","main")}<p class="side">${h(c.heroTitle)}</p><div class="lead">${btn}</div></div></header>
 <div class="band cats">${feats.map((f,i)=>`<article>${pic("f"+i,"thumb",i)}<div><h2 class="t">${h(f.title)}</h2><p>${h(f.text)}</p><a href="#shop">مشاهده ←</a></div></article>`).join("")}</div>
 <section id="about" class="wrap split big rev"><div><small>${h(c.heroText)}</small><h2>${h(c.bandTitle)}</h2><p>${h(c.aboutText)}</p>${btn}</div>${pic("f0","tall",1)}</section>${prods}`;
 if(m==="night")body=`<header class="hero" id="top">${nav}<div class="wrap center"><small>${h(c.tagline)}</small><h1>${h(c.heroTitle)}</h1><p>${h(c.heroText)}</p>${btn}${pic("hero","dome")}</div></header>
 <section id="about" class="wrap center rev"><h2>${h(c.aboutTitle)}</h2><p>${h(c.aboutText)}</p></section>
 <section class="wrap tri rev">${feats.map((f,i)=>`<article>${pic("f"+i,"tall arch",i)}<h2 class="t">${h(f.title)}</h2><p>${h(f.text)}</p></article>`).join("")}</section>${prods}
 <div class="band"><div class="wrap center rev"><h2>${h(c.bandTitle)}</h2><p>${h(c.bandText)}</p>${btn}</div></div>`;
 const FACE="@font-face{font-family:'Vazirmatn';src:url('assets/fonts/Vazirmatn.woff2') format('woff2');font-weight:100 900;font-display:swap}";
const css=FACE+`*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:${t.bg};color:${t.ink};font:16px/2 Vazirmatn,Tahoma,sans-serif;overflow-x:hidden}
h1,h2,.giant,em,.logo{font-family:'${t.font.replace("+"," ")}',Vazirmatn,serif;line-height:1.35;margin:0 0 16px}${m==="mono"?"h1,h2,.giant,.logo{font-weight:900}":""}
h1{font-size:clamp(40px,7vw,84px)}h2{font-size:clamp(30px,4.5vw,52px)}h2.t{margin:12px 0 2px;font-size:20px}a{color:inherit;text-decoration:none}p{margin:0 0 18px}
.wrap{max-width:1160px;margin:auto;padding:64px 24px}nav{display:flex;gap:28px;align-items:center;max-width:1160px;margin:auto;padding:22px 24px;flex-wrap:wrap;position:relative;z-index:3}nav .logo{font-size:30px;margin:0 0 0 auto}
.btn{display:inline-block;background:${acc};color:${m==="night"?"#10131c":"#fff"};padding:10px 30px;border-radius:${m==="mono"?"0":"99px"};transition:transform .25s}.btn:hover{transform:translateY(-3px)}.btn.sm{padding:2px 18px}
.ph{overflow:hidden;position:relative;border-radius:${m==="mono"?"0":"26px"}}.ph img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .7s}article:hover .ph img{transform:scale(1.07)}
.empty{background:linear-gradient(150deg,color-mix(in srgb,${acc} 22%,${t.bg}),color-mix(in srgb,${acc} 62%,${t.bg}))}.empty i,.empty b{position:absolute;display:block}
.empty i{width:66%;height:46%;left:17%;bottom:16%;border-radius:48% 48% 26% 26%;background:${acc};box-shadow:0 30px 40px -20px #0008}.empty b{width:34%;aspect-ratio:1;right:12%;top:10%;border-radius:50%;background:#fff5}
.e1 i{width:34%;height:66%;left:33%;border-radius:40px 40px 14px 14px}.e2 i{width:56%;height:56%;left:22%;border-radius:50%}.e3 i{width:50%;height:62%;left:25%;border-radius:999px 999px 0 0}
.wide{aspect-ratio:4/3}.tall{aspect-ratio:3/4}.card{aspect-ratio:1}.thumb{width:110px;height:140px;flex:none}
.split{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}.split.flip>:first-child{order:2}.tri{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.tri article div:not(.ph){display:flex;justify-content:space-between;align-items:center}
.prods{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}.center{text-align:center}.center>p{max-width:620px;margin-inline:auto}
.band{background:${t.dark};color:${m==="nature"?t.ink:"#f4eee2"};padding-block:24px}.hero{background:${t.hero};position:relative}
footer{padding:44px 24px;text-align:center;border-top:1px solid #8884}em{font-style:normal;font-size:58px;color:${acc};display:block;margin:0}
@supports(animation-timeline:view()){.rev{animation:up linear both;animation-timeline:view();animation-range:entry 0% entry 35%}@keyframes up{from{translate:0 60px}}}
`+({soft:`.stage{max-width:1160px;margin:auto;height:600px;position:relative}.main{position:absolute;width:56%;height:78%;right:18%;top:8%;border-radius:48% 48% 34% 34%}.giant{position:absolute;right:0;width:82%;text-align:center;top:22%;font-size:clamp(70px,17vw,220px);color:#f0eade;pointer-events:none;text-shadow:0 8px 30px #0003}
aside{position:absolute;left:24px;top:10px;display:grid;gap:12px}aside a{background:#f0eade;padding:8px;border-radius:22px;text-align:center}.mini{width:112px;height:92px;border-radius:16px}.lead{position:absolute;bottom:30px;left:170px}
.intro{display:grid;grid-template-columns:1fr 1fr;gap:40px}.marq{overflow:hidden;white-space:nowrap;font-size:40px;font-weight:700;opacity:.85;direction:ltr}.marq span{display:inline-block;animation:m 30s linear infinite}@keyframes m{to{translate:-50% 0}}`,
 nature:`.hero{background:linear-gradient(115deg,#efe9df,#d9d0c3 55%,#c4b7a5)}.arch{aspect-ratio:4/5;border-radius:999px 999px 8px 8px;box-shadow:0 40px 60px -30px #4a3b2a99}.ph{border-radius:6px}.hero h1{font-weight:500}.btn{background:transparent;color:${t.ink};border:1px solid ${acc}}.btn:hover{background:${acc};color:#fff}.prods article{text-align:center;background:#ebe7e0;padding:14px}.band{padding-block:40px}`,
 mono:`.top{background:#0b0b0b;color:#fff;font-size:13px;text-align:center;padding:4px}.stage{max-width:1160px;margin:auto;height:640px;position:relative}.giant{position:absolute;inset:14% 0 auto;text-align:center;font-size:clamp(84px,24vw,310px);line-height:1;white-space:nowrap}
.main{position:absolute;bottom:0;left:31%;width:38%;height:94%;border-radius:999px 999px 0 0;filter:grayscale(1)}.main.empty{background:#0000}.main.empty b{display:none}.main.empty i{width:38%;left:31%;height:78%;bottom:0;background:linear-gradient(#777c,#222c)}
.side{position:absolute;right:24px;top:6%;max-width:180px;letter-spacing:1px}.lead{position:absolute;bottom:40px;right:24px}.empty{filter:grayscale(1)}
.cats{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;padding:28px max(24px,(100% - 1112px)/2)}.cats article{display:flex;gap:16px;align-items:center}.big h2{font-size:clamp(48px,8vw,100px);line-height:1.15}`,
 night:`.hero{background:radial-gradient(circle at 50% 0,#28324d,#0f1420 70%)}.dome{width:min(620px,100%);aspect-ratio:5/4;margin:44px auto 0;border-radius:999px 999px 0 0;border:1px solid ${acc}}small{color:${acc};letter-spacing:2px}.tall.arch{border-radius:999px 999px 8px 8px;border:1px solid ${acc}88}.prods article{border:1px solid ${acc}55;padding:12px;border-radius:30px;text-align:center}`})[m]+`
@media(max-width:760px){.split,.tri,.intro,.cats{grid-template-columns:1fr}.prods{grid-template-columns:1fr 1fr}.split.flip>:first-child{order:0}aside,.side{display:none}.stage{height:460px}.main{width:80%;right:10%;left:10%}.giant{width:100%}.lead{left:24px;right:24px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;
 const O=S.opt,has=k=>O.feats.includes(k),pgs=O.pages;
 const badPg=(pgs||[]).filter(k=>!Object.prototype.hasOwnProperty.call(PAGES,k));if(badPg.length){console.error("صفحه‌ی ناشناس در site.json: "+badPg.join(", ")+"\nمجاز: "+Object.keys(PAGES).join(", "));process.exit(2)}
 const desc=h(String(c.heroText||c.tagline||"").slice(0,155));
 const soon=a=>a.filter(has).map(k=>`<span class="chip">${FEATS[k].replace("اتصال به ","")} · به‌زودی</span>`).join("");
 const D=O.data||{},val=(k,n)=>String(D[k]?.[n]||"").trim();
 const url=(u,host)=>{u=String(u||"").trim();return /^https:\/\/[^\s"'<>]+$/.test(u)&&(!host||new URL(u).hostname.endsWith(host))?u:""};
 const ext=(u,label,cls="btn sm")=>`<a class="${cls}" href="${h(u)}" target="_blank" rel="noopener">${label}</a>`;
 const paras=t=>String(t||"").split("\n").filter(x=>x.trim()).map(x=>`<p>${h(x)}</p>`).join("");
 const added=k=>(S.blocks||[]).filter(b=>b.page===k).map(b=>`<article class="item">${b.title?`<h2 class="t">${h(b.title)}</h2>`:""}${paras(b.text)}</article>`).join("");
 const news=val("pg.news","text").split("\n").filter(x=>x.trim()).map(x=>`<article class="item"><p>${h(x)}</p></article>`).join("")+added("news");
 const faqs=val("pg.faq","text").split("\n").filter(x=>x.trim()).map(x=>{const i=x.search(/[?؟]/);return i>0?{q:x.slice(0,i+1),a:x.slice(i+1)}:{q:x,a:""}});
 const faq=(faqs.length||added("faq")?faqs:c.faq||[]).map(x=>`<details class="item"><summary>${h(x.q)}</summary><p>${h(x.a)}</p></details>`).join("")+added("faq");
 const shops=[["torob","ترب"],["emalls","ایمالز"],["basalam","باسلام"]].filter(([k])=>has(k)).map(([k,n])=>url(val("ft."+k,"url"))?ext(url(val("ft."+k,"url")),"ما در "+n):`<span class="chip">${n} · به‌زودی</span>`).join(" ");
 const about=val("pg.about","text")?paras(val("pg.about","text")):added("about")?"":`<p>${h(c.aboutText)}</p>`;
 const wa=val("ft.chat","wa").replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\D/g,"").replace(/^0/,"98"),tg=val("ft.chat","tg").replace(/[^\w]/g,""),insta=val("pg.contact","insta").replace(/[^\w.]/g,""),map=url(val("pg.contact","map"));
 const PG={
  shop:`<h1>محصولات</h1>${paras(val("pg.shop","text"))}${added("shop")}${has("search")?'<input class="field" id="q" type="search" placeholder="جست‌وجوی محصول" aria-label="جست‌وجوی محصول">':""}<div class="prods">${list.map((p,i)=>`<article data-name="${h(p.name)}">${prod(i,"card")}<h2 class="t">${h(p.name)}</h2>${p.spec?`<p>${h(p.spec)}</p>`:""}<span>${h(p.price)}</span>${has("cart")?`<br><button class="btn sm" data-add="${i}">افزودن به سبد</button>`:""}</article>`).join("")}</div><p>${shops}</p>`,
  about:`<h1>${h(c.aboutTitle||"درباره‌ی ما")}</h1>${about}${added("about")}<div class="split">${pic("f1","wide",1)}${pic("f2","wide",2)}</div>`,
  news:`<h1>اخبار و اطلاعیه‌ها</h1>${news||"<p>هنوز خبری ثبت نشده است.</p>"}`,
  faq:`<h1>سؤالات متداول</h1>${faq}`,
  contact:`<h1>تماس با ما</h1>${contact&&contact!=="نامشخص"?`<p><bdi>${h(contact)}</bdi></p>`:""}${paras(val("pg.contact","text"))}${added("contact")}<p>${insta?ext("https://instagram.com/"+insta,"اینستاگرام"):""} ${map?ext(map,"نقشه"):""}</p><input class="field" id="cn" placeholder="نام" aria-label="نام"><textarea class="field" id="cm" rows="4" placeholder="پیام" aria-label="پیام"></textarea><button class="btn" id="send">ارسال</button><p id="sent" role="status"></p>`};
 (O.custom||[]).forEach((p,i)=>PG["c"+i]=`<h1>${h(p.name)}</h1>${paras(p.text)}${added(p.name)}`);
 if(has("cart"))PG.cart=`<h1>سبد خرید</h1><div id="items"></div><input class="field" id="on" placeholder="نام" aria-label="نام"><input class="field" id="op" placeholder="شماره‌ی تماس" aria-label="شماره‌ی تماس" inputmode="tel"><button class="btn" id="pay">ثبت سفارش</button><p id="paymsg" role="status"></p>${has("gateway")?"<p><small>پرداخت آنلاین هنوز به درگاه وصل نیست.</small></p>":""}<p>${soon(["torobpay","digipay","snapppay"])}</p>`;
 const links=[["home","خانه"],...pgs.map(k=>[k,PAGES[k]]),...(O.custom||[]).map((p,i)=>["c"+i,h(p.name)])].map(([k,n])=>`<a href="#${k}" data-nav="${k}">${n}</a>`).join("");
 body=body.replace(/<nav>[\s\S]*?<\/nav>/,"").replace(/<section id="shop"[\s\S]*?<\/section>/,m=>has("cart")?m.replace(/<span>([^<]*)<\/span><\/article>/g,"<span>$1</span></article>"):m);
 const head=`<div class="bar"><nav><a class="logo" href="#home">${brand}</a>${links}${has("cart")?'<a href="#cart" data-nav="cart">سبد (<b id="n">۰</b>)</a>':""}</nav></div>`;
 body=head+`<main><div data-pg="home">${body}</div>${Object.entries(PG).map(([k,v])=>`<div data-pg="${k}" hidden><section class="wrap">${v}</section></div>`).join("")}</main>`;
 const seal=url(val("ft.enamad","url"),"trustseal.enamad.ir");
 const trust=(has("enamad")?(seal?ext(seal,"مشاهده‌ی نماد اعتماد"):'<span class="chip">جای نماد اعتماد (پس از دریافت از enamad.ir)</span>'):"")+(has("chat")?(wa?" "+ext("https://wa.me/"+wa,"واتساپ"):"")+(tg?" "+ext("https://t.me/"+tg,"تلگرام"):"")+(!wa&&!tg?'<span class="chip">واتساپ/تلگرام · تنظیم نشده</span>':""):"");
 const names=JSON.stringify(list.map((p,i)=>[String(p.name),String(p.price),i+1])).replace(/</g,"\\u003c");
 const js=`const P=${names},cart=[],$=s=>document.querySelector(s),on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
function show(p){const all=[...document.querySelectorAll("[data-pg]")];const found=all.some(e=>e.dataset.pg===p);all.forEach(e=>e.hidden=e.dataset.pg!==(found?p:"home"));document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("on",a.dataset.nav===p));const t=!found&&document.getElementById(p);if(t)t.scrollIntoView();else scrollTo(0,0)}
function draw(){const n=$("#n");if(n)n.textContent=cart.length.toLocaleString("fa-IR");const box=$("#items");if(!box)return;box.textContent=cart.length?"":"سبد خالی است.";cart.forEach((i,k)=>{const d=document.createElement("div");d.className="item row";const s=document.createElement("span");s.textContent=P[i][0]+" — "+P[i][1];const b=document.createElement("button");b.className="btn sm";b.textContent="حذف";b.onclick=()=>{cart.splice(k,1);draw()};d.append(s,b);box.append(d)})}
document.addEventListener("click",e=>{const add=e.target.closest("[data-add]");if(add){cart.push(+add.dataset.add);draw();add.textContent="اضافه شد ✓";return}const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();show(a.getAttribute("href").slice(1))}});
const q=$("#q");if(q)q.oninput=()=>document.querySelectorAll("[data-name]").forEach(x=>x.hidden=!x.dataset.name.includes(q.value.trim()));
on("#send",()=>$("#sent").textContent=$("#cm").value.trim()?"این فرم هنوز به سرور وصل نیست و پیام ارسال نشد.":"اول پیام را بنویس.");
on("#pay",()=>$("#paymsg").textContent=cart.length?"این پیش‌نمایش است؛ سفارش فقط وقتی ثبت می‌شود که سایت با سرور اجرا شود.":"سبد خالی است.");
on("#chat",()=>$("#chatmsg").textContent=" نشانی واتساپ/تلگرام هنوز تنظیم نشده است.");
draw();
if(location.protocol.startsWith("http"))(${apiClient})(${JSON.stringify({cart:has("cart"),news:pgs.includes("news")})});`;
 const extra=`[hidden]{display:none!important}.bar{background:${t.hero};position:relative;z-index:3}nav a.on{border-bottom:2px solid currentColor}button.btn{border:0;font:inherit;cursor:pointer}${m==="nature"?`button.btn{border:1px solid ${acc}}`:""}.field{display:block;width:100%;max-width:520px;font:inherit;padding:10px 14px;margin:0 0 12px;border-radius:12px;border:1px solid ${acc}88;background:#fff;color:#222}.item{border-bottom:1px solid #8884;padding:12px 0}.row{display:flex;justify-content:space-between;align-items:center;gap:12px}.chip{display:inline-block;border:1px dashed ${acc};border-radius:99px;padding:2px 14px;margin:4px;font-size:13px}main{min-height:60vh}`;
 S.site=`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${brand} | ${h(c.tagline)}</title><meta name="description" content="${desc}"><style>${css}${extra}</style></head><body>${body}<footer id="contact"><h2>${brand}</h2><p>${h(c.tagline)}</p>${contact&&contact!=="نامشخص"?`<p>تماس: <bdi>${h(contact)}</bdi></p>`:""}<div>${trust}</div></footer><script>${js}<\/script></body></html>`;
 live("dev",S.site);seo();
}
// runs inside the built site, only when a server is serving it
function apiClient(O){
 const post=async(u,b)=>{const r=await fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});const j=await r.json();if(!r.ok)throw new Error(j.error);return j};
 const make=(t,txt,cls)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
 fetch("/api/products").then(r=>r.json()).then(list=>{P.splice(0,P.length,...list.map(p=>[p.name,p.price,p.id]));cart.length=0;draw();
  document.querySelectorAll(".prods").forEach(box=>{const home=!!box.closest('[data-pg="home"]');box.textContent="";(home?list.slice(0,4):list).forEach((p,i)=>{const a=make("article");a.dataset.name=p.name;const ph=make("div",0,"ph card"+(p.img?"":" empty e"+i%4));if(p.img){const m=make("img");m.src=p.img;m.alt=p.name;ph.append(m)}else ph.append(make("i"),make("b"));a.append(ph,make("h2",p.name,"t"));if(p.spec&&!home)a.append(make("p",p.spec));a.append(make("span",p.price));if(O.cart&&!home){const b=make("button","افزودن به سبد","btn sm");b.dataset.add=i;a.append(make("br"),b)}box.append(a)})})}).catch(()=>{});
 if(O.news)fetch("/api/news").then(r=>r.json()).then(list=>{const s=document.querySelector('[data-pg="news"] section');s.textContent="";s.append(make("h1","اخبار و اطلاعیه‌ها"));list.forEach(n=>{const a=make("article",0,"item");if(n.title)a.append(make("h2",n.title,"t"));a.append(make("p",n.text));s.append(a)});if(!list.length)s.append(make("p","هنوز خبری ثبت نشده است."))}).catch(()=>{});
 const msg=(s,t)=>document.querySelector(s).textContent=t;
 const send=document.querySelector("#send");if(send)send.onclick=()=>post("/api/messages",{name:$("#cn").value,text:$("#cm").value}).then(()=>{$("#cm").value="";msg("#sent","پیام ثبت شد.")},e=>msg("#sent",e.message));
 const pay=document.querySelector("#pay");if(pay)pay.onclick=()=>post("/api/orders",{name:$("#on").value,phone:$("#op").value,items:cart.map(i=>P[i][2])}).then(j=>{cart.length=0;draw();msg("#paymsg","سفارش شماره‌ی "+j.id.toLocaleString("fa-IR")+" ثبت شد. پرداختی انجام نشده است.")},e=>msg("#paymsg",e.message));
}
const norm=v=>String(v||"").replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[\s‌_-]+/g,"").toLowerCase();

build();
if(!S.site){console.error("ساخت نشد: content.json ناقص است (کلیدهای features و products لازم است)");process.exit(2)}
const here=process.env.BE||path.join(__dirname,"..","assets","backend");
const w=(f,t)=>{const p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t)};
for(const f of ["server.js","admin.html","README.md"])w(f,fs.readFileSync(path.join(here,f),"utf8"));
w("public/index.html",S.site);
for(const f of ["Vazirmatn.woff2","OFL.txt"]){const d=path.join(out,"public/assets/fonts",f);fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(path.join(__dirname,"..","assets","fonts",f),d)}
const c=S.content,list=S.products.length?S.products.map(([name,price,spec])=>({name,price,spec})):c.products;
w("data/products.json",JSON.stringify(list.map((p,i)=>({id:i+1,name:String(p.name),price:String(p.price||""),spec:String(p.spec||""),img:S.pimg[norm(p.name)]||S.img["p"+i]||""})),null,1));
const news=String(S.opt.data?.["pg.news"]?.text||"").split("\n").filter(x=>x.trim()).map(t=>({title:"",text:t.trim()}));
w("data/news.json",JSON.stringify([...news,...(S.blocks||[]).filter(b=>b.page==="news").map(b=>({title:b.title||"",text:b.text}))].map((n,i)=>({id:i+1,...n})),null,1));
w("package.json",JSON.stringify({name:"shop-site",version:"1.0.0",private:true,scripts:{start:"node server.js"},engines:{node:">=18"}},null,1));
console.log("ساخته شد:",out);
