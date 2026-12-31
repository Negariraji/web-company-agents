#!/usr/bin/env node
// ساخت سایت از project/site.json. استفاده: node build-site.js site.json خروجی/
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs=require("fs"),path=require("path"),crypto=require("crypto");
const [,, inp, out="out"]=process.argv;
if(!inp){console.error("استفاده: node build-site.js site.json [خروجی]");process.exit(1)}
const S=Object.assign({tpl:"soft",info:{},img:{},pimg:{},blocks:[],accent:"",opt:{pages:["shop","about","contact"],feats:["cart","search"],custom:[],data:{}},products:[],out:{}},JSON.parse(fs.readFileSync(inp,"utf8")));
S.info["نام برند"]=S.info["نام برند"]||S.info.brand||"";S.info["راه تماس"]=S.info["راه تماس"]||S.info.contact||"";if(!S.info["نام برند"]){console.error("info.brand (نام برند) is required");process.exit(1)}
const live=()=>{},seo=()=>{};
const PAGES={shop:"محصولات",about:"درباره‌ی ما",news:"اخبار و اطلاعیه",faq:"سؤالات متداول",contact:"تماس با ما"};
const FEATS={cart:"سبد خرید",search:"جست‌وجوی محصول",gateway:"درگاه پرداخت",torob:"اتصال به ترب",emalls:"اتصال به ایمالز",basalam:"اتصال به باسلام",torobpay:"ترب‌پی",digipay:"دیجی‌پی",snapppay:"اسنپ‌پی",enamad:"اینماد",chat:"دکمه‌ی واتساپ/تلگرام"};

const HUEN={"سبز":"#7fbf78","آبی":"#7aa7e6","قرمز":"#e07a7a","بنفش":"#b394e0","نارنجی":"#f0a060","صورتی":"#e88aad"};
const HUE={"سبز":"#4f7a4a","آبی":"#2f5d9e","قرمز":"#b23a3a","بنفش":"#6b4a94","نارنجی":"#c96a2b","صورتی":"#c05a7e"};
const lum=c=>{let n=c.slice(1);if(n.length===3)n=n.replace(/./g,"$&$&");const v=[0,2,4].map(i=>parseInt(n.substr(i,2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
// قالب‌ها از assets/templates.json خوانده می‌شوند (فقط‌خواندنی؛ سازنده فقط در پوشه‌ی خروجی می‌نویسد)
const REG=JSON.parse(fs.readFileSync(path.join(__dirname,"..","assets","templates.json"),"utf8"));
const IDS=REG.templates.map(x=>x.id);
const T={};for(const x of REG.templates)T[x.id]={name:x.name,desc:x.desc,font:x.font,hero:x.hero,ink:x.ink,bg:x.palette.background,acc:x.palette.accent,dark:x.palette.primary,slots:x.slots,preview:x.preview};
// گام اول: نام قالب (REQ-003-01)
if(!IDS.includes(S.tpl)){console.error("قالب ناشناس: "+String(S.tpl).slice(0,40)+"\nمجاز: "+IDS.join(", "));process.exit(2)}
// رنگ‌ها: فقط hex بهنجارشده به CSS می‌رسد (REQ-003-03)
const warn=m=>console.error("هشدار: "+m);
const normHex=v=>{if(typeof v!=="string")return null;v=v.trim();if(!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v))return null;let n=v.slice(1).toLowerCase();if(n.length===3)n=n.replace(/./g,"$&$&");return "#"+n};
const rgbOf=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
const mix=(a,b,p)=>{const A=rgbOf(a),B=rgbOf(b);return "#"+A.map((v,i)=>Math.round(v*(1-p)+B[i]*p).toString(16).padStart(2,"0")).join("")};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const DARK="#1d0f11",best=c=>ratio(c,"#ffffff")>=ratio(c,DARK)?"#ffffff":DARK;
const repair=c=>{const to=best(c)==="#ffffff"?"#000000":"#ffffff";let k=c;for(let i=1;i<=10&&ratio(k,best(k))<4.5;i++)k=mix(c,to,i*.08);return k};
const lineOn=(c,bg,ink)=>{let k=c;for(let i=1;i<=12&&ratio(k,bg)<3;i++)k=mix(c,ink,i*.08);return k};
function palette(t){
 const P=S.palette&&typeof S.palette==="object"&&!Array.isArray(S.palette)?S.palette:{};
 const pick=(k,def)=>{if(P[k]!==undefined&&P[k]!==""){const n=normHex(P[k]);if(n)return n;warn("palette."+k+" نامعتبر است؛ رنگ پیش‌فرض قالب به کار رفت")}
  if(k==="accent"&&S.accent){const n=normHex((S.tpl==="night"?HUEN:HUE)[S.accent]||S.accent);if(n)return n;warn("accent نامعتبر است؛ رنگ پیش‌فرض قالب به کار رفت")}return def};
 const bg=pick("background",t.bg),prim0=pick("primary",t.dark),acc0=pick("accent",t.acc);
 const ink=ratio(t.ink,bg)>=4.5?t.ink:(ratio("#000000",bg)>=ratio("#ffffff",bg)?"#000000":"#ffffff");
 const primary=repair(prim0),accent=repair(acc0);
 return {bg,ink,primary,onPrimary:best(primary),accent,onAccent:best(accent),accentLine:lineOn(accent,bg,ink)}}
function build(){
 const c=S.content;if(!c||!c.features||!c.products)return;const list=S.products?.length?S.products.map(([name,price,spec])=>({name,price,spec})):c.products;const pal=palette(T[S.tpl]);if(S.tpl==="orizon")warn("چیدمان orizon در کار T-003-06 ساخته می‌شود؛ فعلاً با چیدمان soft ساخته شد");const t=Object.assign({},T[S.tpl],{bg:pal.bg,ink:pal.ink,acc:pal.accent,dark:pal.primary}),m=S.tpl==="orizon"?"soft":S.tpl,acc=pal.accent,onAcc=pal.onAccent;S.adm={acc,on:onAcc};const rootv=":root{--bg:"+pal.bg+";--ink:"+pal.ink+";--primary:"+pal.primary+";--on-primary:"+pal.onPrimary+";--accent:"+pal.accent+";--on-accent:"+pal.onAccent+";--accent-line:"+pal.accentLine+"}";
 const h=v=>String(v??"").replace(/[&<>"']/g,x=>"&#"+x.charCodeAt(0)+";");
 const brand=h(S.info["نام برند"]),contact=S.info["راه تماس"];
 // forma: still-life placeholders drawn as inline SVG (no photos, no external files)
 const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(11),f1=n=>n.toFixed(1);
 const berries=(x0,y0,cx,cy,x1,y1,n)=>{let s=`<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="#4a1f24" stroke-width="2.2" stroke-linecap="round"/>`;for(let i=1;i<=n;i++){const q=i/n,u=1-q,px=u*u*x0+2*u*q*cx+q*q*x1,py=u*u*y0+2*u*q*cy+q*q*y1,d=rnd()>.5?1:-1,l=16+rnd()*26,qx=px+d*l,qy=py-8-rnd()*l*.7;s+=`<path d="M${f1(px)} ${f1(py)}L${f1(qx)} ${f1(qy)}" stroke="#4a1f24" stroke-width="1.2" fill="none"/>`;for(let k=0;k<3;k++)s+=`<circle cx="${f1(qx+(rnd()-.5)*18)}" cy="${f1(qy+(rnd()-.5)*18)}" r="${f1(2.4+rnd()*2.6)}" fill="${rnd()>.35?"#8f2f3d":"#6d2230"}"/>`}return s};
 const speck=(id,x,y,w,hh,n)=>{let s=`<g clip-path="url(#${id})">`;for(let i=0;i<n;i++)s+=`<circle cx="${f1(x+rnd()*w)}" cy="${f1(y+rnd()*hh)}" r="${f1(.7+rnd()*1.5)}" fill="#8a6a58" opacity="${f1(.18+rnd()*.35)}"/>`;return s+"</g>"};
 const GR=`<linearGradient id="IDv" x1="0" x2="1"><stop offset="0" stop-color="#f8f1e6"/><stop offset=".55" stop-color="#e8dbca"/><stop offset="1" stop-color="#c9b8a3"/></linearGradient><linearGradient id="IDb" x1="0" x2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--acc) 72%,#fff)"/><stop offset=".5" style="stop-color:var(--acc)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--acc) 70%,#000)"/></linearGradient><linearGradient id="IDd" x1="0" x2="1"><stop offset="0" stop-color="#5a4643"/><stop offset="1" stop-color="#241a1a"/></linearGradient><radialGradient id="IDs" cx=".35" cy=".3"><stop offset="0" stop-color="#f8f0e5"/><stop offset="1" stop-color="#d4c3ae"/></radialGradient>`;
 const sv=(vb,aspect,inner,id)=>`<svg class="art" viewBox="${vb}" preserveAspectRatio="${aspect}" aria-hidden="true" focusable="false"><defs>${GR.replace(/ID/g,id)}</defs>${inner.replace(/ID/g,id)}</svg>`;
 const heroScene=()=>sv("0 0 560 560","xMinYMax meet",`<g fill="#7a4a42" opacity=".07"><ellipse transform="rotate(-38 450 110)" cx="450" cy="110" rx="76" ry="15"/><ellipse transform="rotate(-20 520 190)" cx="520" cy="190" rx="70" ry="13"/><ellipse transform="rotate(-52 380 60)" cx="380" cy="60" rx="58" ry="12"/><ellipse transform="rotate(-30 540 280)" cx="540" cy="280" rx="64" ry="12"/></g>
 <ellipse cx="280" cy="540" rx="290" ry="10" fill="#3b1218" opacity=".13"/><path d="M30 478H530L560 508H0Z" fill="#eee5d9"/><path d="M0 508H560V536H0Z" fill="#d2c5b5"/><path d="M0 508H560" stroke="#bfae9a" stroke-width="1"/>
 <ellipse cx="200" cy="494" rx="106" ry="9" fill="#3b1218" opacity=".16"/><ellipse cx="385" cy="494" rx="52" ry="7" fill="#3b1218" opacity=".16"/><ellipse cx="488" cy="494" rx="40" ry="6" fill="#3b1218" opacity=".16"/>
 <clipPath id="IDc"><path id="IDp" d="M200 268C240 268 262 292 262 322C262 352 242 365 250 380C280 392 298 415 298 432C298 470 255 492 200 492C145 492 102 470 102 432C102 415 120 392 150 380C158 365 138 352 138 322C138 292 160 268 200 268Z"/></clipPath>
 <use href="#IDp" fill="url(#IDv)"/>${speck("IDc",100,266,200,226,70)}<ellipse cx="200" cy="270" rx="25" ry="6" fill="#6b4a44"/>
 <path d="M330 340H440C440 382 415 402 385 402C355 402 330 382 330 340Z" fill="url(#IDb)"/><ellipse cx="385" cy="340" rx="55" ry="9" style="fill:color-mix(in srgb,var(--acc) 60%,#000)"/><rect x="375" y="400" width="20" height="86" fill="url(#IDb)"/><ellipse cx="385" cy="488" rx="36" ry="7" fill="url(#IDb)"/>
 <circle cx="488" cy="462" r="30" fill="url(#IDs)"/><clipPath id="IDk"><circle cx="488" cy="462" r="30"/></clipPath>${speck("IDk",458,432,60,60,26)}
 ${berries(200,270,250,120,360,70,9)}${berries(198,270,150,170,110,95,6)}${berries(204,270,290,210,420,190,6)}`,"h");
 const groupScene=()=>sv("0 0 640 440","xMidYMid slice",`<rect width="640" height="440" fill="url(#IDw)"/><linearGradient id="IDw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dccfbf"/><stop offset="1" stop-color="#ece2d4"/></linearGradient><rect y="372" width="640" height="68" fill="#e7dccd"/><path d="M0 372H640" stroke="#cdbda9"/>
 <g fill="#3b1218" opacity=".15"><ellipse cx="170" cy="376" rx="100" ry="8"/><ellipse cx="330" cy="376" rx="86" ry="7"/><ellipse cx="470" cy="376" rx="44" ry="6"/><ellipse cx="395" cy="386" rx="44" ry="5"/></g>
 <clipPath id="IDc"><path id="IDp" d="M138 190C138 176 150 168 170 168C190 168 202 176 202 190C202 210 186 214 218 238C250 262 262 300 262 320C262 352 222 374 170 374C118 374 78 352 78 320C78 300 90 262 122 238C154 214 138 210 138 190Z"/></clipPath>
 <use href="#IDp" fill="url(#IDv)"/>${speck("IDc",78,168,184,206,60)}<ellipse cx="170" cy="170" rx="31" ry="6" fill="#6b4a44"/>
 <path d="M300 268H360V280C384 284 408 300 408 324C408 352 384 372 330 372C276 372 252 352 252 324C252 300 276 284 300 280Z" fill="url(#IDb)"/><ellipse cx="330" cy="268" rx="30" ry="5" style="fill:color-mix(in srgb,var(--acc) 60%,#000)"/>
 <path d="M440 372V232C440 204 452 192 452 150V118H488V150C488 192 500 204 500 232V372Z" fill="url(#IDd)"/><ellipse cx="470" cy="118" rx="18" ry="4" fill="#1a1212"/>
 <path d="M355 352H435C435 374 418 384 395 384C372 384 355 374 355 352Z" fill="url(#IDv)"/><ellipse cx="395" cy="352" rx="40" ry="7" fill="#f4ecdf"/><ellipse cx="395" cy="353" rx="32" ry="4.5" fill="#d8c9b6"/>
 ${berries(170,170,120,90,70,40,8)}${berries(176,170,220,100,290,60,6)}`,"g");
 const pic=(k,cls,i=0)=>S.img[k]?`<div class="ph ${cls}"><img src="${S.img[k]}" alt="${h(k[0]==="p"?list[+k[1]]?.name:k[0]==="f"?c.features[+k[1]]?.title:S.info["نام برند"])}"></div>`:m==="forma"&&k==="f0"&&cls.includes("fm")?`<div class="ph ${cls}" aria-hidden="true">${groupScene()}</div>`:`<div class="ph ${cls} empty e${i%4}" aria-hidden="true"><i></i><b></b></div>`;
 const prod=(i,cls)=>{const u=S.pimg?.[norm(list[i].name)];return u?`<div class="ph ${cls}"><img src="${u}" alt="${h(list[i].name)}"></div>`:pic("p"+i,cls,i)};
 const fontq=t.font==="Vazirmatn"?"":`&family=${t.font}`;
 const nav=`<nav><a class="logo" href="#top">${brand}</a><a href="#about">درباره‌ی ما</a><a href="#shop">محصولات</a><a href="#contact">تماس</a></nav>`;
 const btn=`<a class="btn" href="#shop">${h(c.cta)}</a>`;
 const ar='<svg class="ar" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M11 11L3 3M3 9.5V3h6.5"/></svg>';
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
 if(m==="forma"){
  const ic=['<svg viewBox="0 0 44 44" aria-hidden="true" focusable="false"><ellipse cx="22" cy="13" rx="14" ry="5"/><path d="M8 13v7c0 2.8 6.3 5 14 5s14-2.2 14-5v-7"/><path d="M8 20v7c0 2.8 6.3 5 14 5s14-2.2 14-5v-7"/></svg>','<svg viewBox="0 0 44 44" aria-hidden="true" focusable="false"><path d="M9 35C9 19 19 9 36 9c0 16-9 26-23 26z"/><path d="M9 35L27 17"/></svg>','<svg viewBox="0 0 44 44" aria-hidden="true" focusable="false"><path d="M22 5c1 9 5 14 15 17-10 3-14 8-15 17-1-9-5-14-15-17 10-3 14-8 15-17z"/></svg>'];
  const words=String(c.heroTitle||"").trim().split(/\s+/),ht=words.length>1?h(words.slice(0,-1).join(" "))+' <span class="it">'+h(words[words.length-1])+"</span>":h(c.heroTitle);
  const thumbs=[0,1,2,3,4].map(i=>`<a href="#shop" aria-label="${h(list[i]?list[i].name:"محصولات")}">${list[i]?prod(i,"th"):`<div class="ph th empty e${i%4}" aria-hidden="true"><i></i><b></b></div>`}</a>`).join("");
  body=`<section class="fhero" id="top"><div class="fpanel"><div class="fin"><span class="lab">${h(c.tagline)}</span><h1>${ht}</h1><p>${h(c.heroText)}</p><div class="acts"><a class="btn" href="#shop">${h(c.cta)}${ar}</a><a class="lnk" href="#about">درباره‌ی ما</a></div></div></div><div class="fart">${S.img.hero?pic("hero","fimg"):heroScene()}</div></section>
 <section class="fstrip fr" aria-label="ویژگی‌ها"><div class="f3">${feats.map((f,i)=>`<article>${ic[i%3]}<div><h2 class="t">${h(f.title)}</h2><p>${h(f.text)}</p></div></article>`).join("")}</div></section>
 <section class="wrap fcol fr"><div class="cpic">${pic("f0","wide fm",0)}</div><div class="ctx"><span class="lab">کالکشن</span><h2>${h(c.bandTitle)}</h2><p>${h(c.bandText)}</p><a class="btn ghost" href="#shop">مشاهده‌ی همه${ar}</a><span class="dots" aria-hidden="true"><i class="on"></i><i></i><i></i></span></div></section>
 <div class="wrap fth fr">${thumbs}</div>
 <section class="wrap fban fr"><div class="fb"><div class="bowl" aria-hidden="true"></div><div class="bt"><span class="lab">مجموعه‌ی تازه</span><h2>${h(c.aboutTitle||c.bandTitle)}</h2><p class="clamp">${h(c.aboutText)}</p></div><a class="circ" href="#about" aria-label="${h(c.aboutTitle||"درباره‌ی ما")}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 12H5M11 6l-6 6 6 6"/></svg></a></div></section>
 <section id="shop" class="wrap fprods fr"><div class="shead"><div><span class="lab">محصولات</span><h2>برگزیده‌های ${brand}</h2></div><a class="btn ghost" href="#shop">همه‌ی محصولات${ar}</a></div><div class="prods">${list.slice(0,4).map((p,i)=>`<article>${prod(i,"card")}<h2 class="t">${h(p.name)}</h2><span>${h(p.price)}</span></article>`).join("")}</div></section>`;
 }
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
 forma:"",night:`.hero{background:radial-gradient(circle at 50% 0,#28324d,#0f1420 70%)}.dome{width:min(620px,100%);aspect-ratio:5/4;margin:44px auto 0;border-radius:999px 999px 0 0;border:1px solid ${acc}}small{color:${acc};letter-spacing:2px}.tall.arch{border-radius:999px 999px 8px 8px;border:1px solid ${acc}88}.prods article{border:1px solid ${acc}55;padding:12px;border-radius:30px;text-align:center}`})[m]+`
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
 const head=`<header class="bar"><nav><a class="logo" href="#home">${brand}</a>${links}${has("cart")?'<a href="#cart" data-nav="cart">سبد (<b id="n">۰</b>)</a>':""}</nav></header>`;
 body=head+`<main id="main" tabindex="-1"><div data-pg="home">${body}</div>${Object.entries(PG).map(([k,v])=>`<div data-pg="${k}" hidden><section class="wrap">${v}</section></div>`).join("")}</main>`;
 const seal=url(val("ft.enamad","url"),"trustseal.enamad.ir");
 const trust=(has("enamad")?(seal?ext(seal,"مشاهده‌ی نماد اعتماد"):'<span class="chip">جای نماد اعتماد (پس از دریافت از enamad.ir)</span>'):"")+(has("chat")?(wa?" "+ext("https://wa.me/"+wa,"واتساپ"):"")+(tg?" "+ext("https://t.me/"+tg,"تلگرام"):"")+(!wa&&!tg?'<span class="chip">واتساپ/تلگرام · تنظیم نشده</span>':""):"");
 const names=JSON.stringify(list.map((p,i)=>[String(p.name),String(p.price),i+1])).replace(/</g,"\\u003c");
 const js=`const P=${names},cart=[],$=s=>document.querySelector(s),on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
function show(p){const all=[...document.querySelectorAll("[data-pg]")];const found=all.some(e=>e.dataset.pg===p);all.forEach(e=>e.hidden=e.dataset.pg!==(found?p:"home"));document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("on",a.dataset.nav===p));const t=!found&&document.getElementById(p);if(t)t.scrollIntoView();else scrollTo(0,0)}
function draw(){const n=$("#n");if(n)n.textContent=cart.length.toLocaleString("fa-IR");const box=$("#items");if(!box)return;box.textContent=cart.length?"":"سبد خالی است.";cart.forEach((i,k)=>{const d=document.createElement("div");d.className="item row";const s=document.createElement("span");s.textContent=P[i][0]+" — "+P[i][1];const b=document.createElement("button");b.className="btn sm";b.textContent="حذف";b.onclick=()=>{cart.splice(k,1);draw()};d.append(s,b);box.append(d)})}
document.addEventListener("click",e=>{const add=e.target.closest("[data-add]");if(add){cart.push(+add.dataset.add);draw();add.textContent="اضافه شد ✓";return}const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();const k=a.getAttribute("href").slice(1);if(k==="main")$("#main").focus();else show(k)}});
const q=$("#q");if(q)q.oninput=()=>document.querySelectorAll("[data-name]").forEach(x=>x.hidden=!x.dataset.name.includes(q.value.trim()));
on("#send",()=>$("#sent").textContent=$("#cm").value.trim()?"این فرم هنوز به سرور وصل نیست و پیام ارسال نشد.":"اول پیام را بنویس.");
on("#pay",()=>$("#paymsg").textContent=cart.length?"این پیش‌نمایش است؛ سفارش فقط وقتی ثبت می‌شود که سایت با سرور اجرا شود.":"سبد خالی است.");
on("#chat",()=>$("#chatmsg").textContent=" نشانی واتساپ/تلگرام هنوز تنظیم نشده است.");
draw();
${m==="forma"?'if("IntersectionObserver"in window&&!matchMedia("(prefers-reduced-motion:reduce)").matches){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});document.documentElement.classList.add("fx");document.querySelectorAll(".fr").forEach(e=>io.observe(e))}':""}
if(location.protocol.startsWith("http"))(${apiClient})(${JSON.stringify({cart:has("cart"),news:pgs.includes("news")})});`;
 const extra=`[hidden]{display:none!important}.bar{background:${t.hero};position:relative;z-index:3}nav a.on{border-bottom:2px solid currentColor}button.btn{border:0;font:inherit;cursor:pointer}${m==="nature"?`button.btn{border:1px solid ${acc}}`:""}.field{display:block;width:100%;max-width:520px;font:inherit;padding:10px 14px;margin:0 0 12px;border-radius:12px;border:1px solid ${acc}88;background:#fff;color:#222}.item{border-bottom:1px solid #8884;padding:12px 0}.row{display:flex;justify-content:space-between;align-items:center;gap:12px}.chip{display:inline-block;border:1px dashed ${acc};border-radius:99px;padding:2px 14px;margin:4px;font-size:13px}main{min-height:60vh}`;
 const fcss=m==="forma"?`:root{--bg:${t.bg};--card:#fbf7f1;--blush:#eadccd;--acc:${acc};--on:${onAcc};--deep:color-mix(in srgb,var(--acc) 78%,#000);--ink:${t.ink};--mut:#5a4144;--line:color-mix(in srgb,var(--acc) 20%,transparent)}
body{font-weight:400;line-height:1.95}
h1,h2,.logo{font-family:Vazirmatn,Tahoma,sans-serif;font-weight:300;color:var(--deep);margin:0}
.vh,.skip:not(:focus){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip:focus{position:fixed;inset:10px 10px auto auto;z-index:50;background:var(--acc);color:var(--on);padding:8px 20px;border-radius:99px}
a:focus-visible,button:focus-visible,summary:focus-visible,.field:focus-visible{outline:3px solid var(--acc);outline-offset:3px;border-radius:14px}
.fpanel a:focus-visible,.fb a:focus-visible{outline-color:var(--on)}main:focus{outline:none}
.bar{background:var(--bg);border-bottom:1px solid var(--line)}
nav{max-width:1240px;padding:14px 28px;gap:4px 26px;font-size:14.5px}
nav .logo{font-size:27px;font-weight:700;margin:0;margin-inline-end:auto;color:var(--deep);padding:4px 0}.lat nav .logo{letter-spacing:.34em;font-weight:500;font-size:22px}
nav a:not(.logo){padding:10px 4px;color:var(--ink)}nav a:not(.logo):hover{color:var(--acc)}nav a.on{border-bottom:2px solid var(--acc)}
nav a[data-nav=cart]{border:1px solid var(--acc);border-radius:99px;padding:6px 18px;color:var(--deep)}nav a[data-nav=cart].on{background:var(--acc);color:var(--on)}
.lab{display:flex;align-items:center;gap:12px;font-size:13px;font-weight:500;margin:0 0 18px;color:var(--mut);font-family:inherit;line-height:1.6}.lab:before{content:"";width:28px;height:1px;background:currentColor;flex:none}
.btn,button.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:46px;padding:6px 28px;font-size:14.5px;font-weight:500;background:var(--acc);color:var(--on);border:1px solid var(--acc);border-radius:99px;cursor:pointer;transition:background .25s,color .25s,transform .25s}
.btn:hover{transform:translateY(-2px)}.btn .ar{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;flex:none}
.btn.ghost,button.btn.ghost,.btn.sm,button.btn.sm{background:transparent;color:var(--deep)}.btn.ghost:hover,.btn.sm:hover{background:var(--acc);color:var(--on)}.btn.sm,button.btn.sm{min-height:38px;padding:2px 20px;font-size:13.5px;border-color:var(--acc)}
.lnk{display:inline-flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid currentColor;font-size:14px}.lnk .ar{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:1.4}
.ph{border-radius:28px}
/* hero */
.fhero{position:relative;display:flex;min-height:clamp(540px,45vw,680px);background:radial-gradient(90% 100% at 20% 30%,#f9f4ec,var(--bg) 60%,#ecdfcf);overflow:hidden}
.fpanel{position:relative;z-index:2;flex:none;width:min(56%,820px);background:var(--acc);color:var(--on);border-top-left-radius:64% 82%;border-bottom-left-radius:10% 12%;display:flex;align-items:center}
.fin{padding:72px clamp(28px,6vw,100px) 110px;max-width:640px}.fin .lab{color:var(--on);opacity:.92}
.fin h1{font-size:clamp(38px,5vw,74px);line-height:1.3;font-weight:200;color:var(--on);margin:0 0 22px}.fin h1 .it{font-weight:700}
.fin p{font-size:17px;max-width:27em;margin:0 0 34px;opacity:.94}
.fin .btn{background:var(--bg);color:var(--deep);border-color:var(--bg)}.fin .btn:hover{background:#fff}.fin .lnk{margin-inline-start:26px}.acts{display:flex;align-items:center;flex-wrap:wrap;gap:12px 0}
.fart{position:absolute;inset:0 auto 0 0;width:58%;z-index:1}.fart>.art{width:100%;height:100%;display:block;overflow:visible}.fart .fimg{position:absolute;inset:0;border-radius:0}
.fin>*{animation:rise .9s cubic-bezier(.2,.7,.2,1) both}.fin>:nth-child(2){animation-delay:.1s}.fin>:nth-child(3){animation-delay:.2s}.fin>:nth-child(4){animation-delay:.3s}.fart>.art{animation:fade 1.2s .2s both}
@keyframes rise{from{opacity:0;translate:0 22px}}@keyframes fade{from{opacity:0}}
/* strip */
.fstrip{background:var(--card);border-bottom:1px solid var(--line)}.f3{max-width:1160px;margin:auto;display:grid;grid-template-columns:repeat(3,1fr);padding:30px 24px}
.fstrip article{display:flex;gap:18px;align-items:flex-start;padding:6px 30px}.fstrip article+article{border-inline-start:1px solid var(--line)}.fstrip svg{width:44px;height:44px;flex:none;fill:none;stroke:var(--acc);stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}
.fstrip h2.t{font-size:16px;font-weight:600;margin:2px 0 2px;color:var(--deep)}.fstrip p{margin:0;font-size:14px;color:var(--mut);line-height:1.8}
/* collection */
.fcol{display:grid;grid-template-columns:1.3fr .8fr;gap:clamp(28px,7vw,100px);align-items:center;padding-block:clamp(56px,8vw,104px) clamp(28px,4vw,48px)}
.fcol .ph{aspect-ratio:16/11;border-radius:30px;box-shadow:0 30px 50px -34px #4a1c2299}.fcol .art,.fm .art{width:100%;height:100%;display:block}
.fcol h2,.fprods h2,.fb h2{font-size:clamp(30px,3.8vw,50px);line-height:1.35;margin:0 0 14px}.fcol p{color:var(--mut);font-size:16px;margin:0 0 26px}
.dots{display:flex;gap:10px;margin-top:34px}.dots i{width:9px;height:9px;border-radius:50%;border:1.5px solid var(--acc)}.dots i.on{background:var(--acc)}
.fth{display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(10px,1.8vw,22px);padding-block:12px clamp(44px,6vw,72px)}.fth a{display:block;aspect-ratio:4/3;border-radius:34px 16px 34px 16px}.fth a:nth-child(even){border-radius:16px 34px 16px 34px}.fth .ph{width:100%;height:100%;border-radius:inherit}
/* banner */
.fban{padding-block:0 clamp(48px,6vw,84px)}
.fb{position:relative;display:flex;align-items:center;gap:clamp(18px,3vw,44px);background:var(--acc);color:var(--on);border-radius:30px;min-height:200px;overflow:hidden;padding:30px clamp(24px,4vw,56px)}
.bowl{position:absolute;inset:-14% -3% -30% auto;width:clamp(150px,26%,340px);background:radial-gradient(70% 60% at 62% 38%,#fbf6ee,#e7dac9 62%,#cdb9a2);border-top-left-radius:100% 90%;border-bottom-left-radius:100% 100%;transform:rotate(6deg)}.bowl:after{content:"";position:absolute;inset:16% 12% 30% 22%;border-radius:50%;background:radial-gradient(#d9c9b5,#efe4d5);opacity:.9}
.bt{position:relative;flex:1;margin-inline-start:clamp(150px,27%,340px)}.fb h2{color:var(--on);font-weight:300;margin-bottom:6px}.fb .lab{color:var(--on);margin-bottom:10px}.fb p{margin:0;max-width:34em;font-size:15px;opacity:.92}.clamp{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.circ{position:relative;flex:none;width:68px;height:68px;border:1.5px solid var(--on);border-radius:50%;display:grid;place-items:center;color:var(--on);margin-inline-start:clamp(8px,2vw,28px);transition:background .25s,color .25s}.circ:before{content:"";position:absolute;inset-inline-end:calc(100% + clamp(18px,3vw,44px));top:-30px;bottom:-30px;width:1px;background:var(--on);opacity:.45}.circ svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}.circ:hover{background:var(--on);color:var(--acc)}
/* products */
.fprods{padding-block:clamp(8px,2vw,24px) clamp(56px,8vw,100px)}.shead{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:30px;flex-wrap:wrap}.shead h2{margin:0}
.prods{gap:26px}.prods article{background:var(--card);border-radius:30px;padding:16px;text-align:center}.prods .ph.card{aspect-ratio:4/5;border-radius:999px 999px 22px 22px}.prods h2.t{font-size:18px;font-weight:600;margin:14px 0 0;color:var(--deep)}.prods article>span{color:var(--mut);font-size:15px}.prods article p{font-size:14px;color:var(--mut);margin:0}
[data-pg=home] .prods{grid-template-columns:repeat(2,1fr);gap:28px 34px}[data-pg=home] .prods article{display:grid;grid-template-columns:minmax(0,.62fr) minmax(0,1fr);grid-template-rows:1fr auto auto 1fr;column-gap:clamp(16px,3vw,36px);text-align:start;padding:18px}[data-pg=home] .prods .ph{grid-column:1;grid-row:1/5}[data-pg=home] .prods h2.t{grid-column:2;grid-row:2;align-self:end;margin:0;font-size:20px}[data-pg=home] .prods article>span{grid-column:2;grid-row:3;font-size:16px;color:var(--acc);font-weight:600}
/* inner pages */
[data-pg]:not([data-pg=home]) .wrap{padding-block:clamp(44px,6vw,80px)}[data-pg]:not([data-pg=home]) h1{font-size:clamp(34px,5vw,60px);margin-bottom:34px;padding-bottom:22px;position:relative}[data-pg]:not([data-pg=home]) h1:after{content:"";position:absolute;inset-inline-start:0;bottom:0;width:64px;height:4px;border-radius:99px;background:var(--acc)}
.item{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px 24px;margin:0 0 14px}.item h2.t{margin:0 0 6px;color:var(--deep);font-size:19px;font-weight:600}.item p{margin:0 0 8px;color:var(--ink)}details.item summary{cursor:pointer;font-weight:600;color:var(--deep);padding:4px 0}details.item[open] summary{margin-bottom:8px}
.field{background:#fffdf9;border:1px solid var(--acc);border-radius:16px;padding:12px 16px;color:var(--ink)}.field::placeholder{color:var(--mut);opacity:1}
.chip{border-color:var(--acc);color:var(--deep)}
.split .ph{aspect-ratio:4/3}
/* footer */
.ffoot{background:var(--card);border-top:1px solid var(--line);padding:0;text-align:start}.fg{display:grid;grid-template-columns:1fr 1.1fr 1fr;gap:clamp(24px,5vw,72px);align-items:center;padding-block:56px}.ffoot h2.lab{font-size:13px;font-weight:500;color:var(--deep);margin-bottom:14px}.ffoot p{color:var(--mut);margin:0 0 12px;font-size:15px}.ffoot .clamp{-webkit-line-clamp:4}.ffoot .lnk{color:var(--deep)}.fdeco{aspect-ratio:16/9}.ffoot .btn.sm{margin:2px 0}.ffoot .chip{margin-inline:0 6px}
/* placeholders from css shapes */
.empty{background:linear-gradient(165deg,#efe4d6,#e2d1be)}.empty:before{content:"";position:absolute;inset-inline:12%;bottom:0;height:68%;background:var(--acc);border-radius:999px 999px 0 0}.e1:before{inset-inline:20% 8%;height:56%}.e2:before{inset-inline:6% 24%;height:62%;opacity:.88}.e3:before{background:#3b2a2a;height:74%}
.empty i{width:48%;height:40%;left:26%;bottom:9%;border-radius:50% 50% 46% 46%;background:radial-gradient(circle at 34% 28%,#fbf5ec,#e3d5c3 68%,#c9b8a3);box-shadow:0 18px 22px -14px #2d0d1099}
.empty b{width:16%;right:14%;top:auto;bottom:9%;background:radial-gradient(circle at 35% 30%,#f8f0e5,#cbb9a4);border-radius:50%;aspect-ratio:1}
.e1 i{width:28%;height:58%;left:36%;border-radius:38% 38% 14% 14%/16% 16% 10% 10%}.e1 i:after{content:"";position:absolute;left:28%;right:28%;top:-20%;height:26%;background:inherit;border-radius:6px 6px 0 0}.e2 i{width:62%;height:26%;left:19%;bottom:11%;border-radius:0 0 999px 999px;background:linear-gradient(#f3eadf,#d9c8b4)}.e3 i{width:36%;height:50%;left:32%;border-radius:40% 40% 18% 18%;background:linear-gradient(100deg,#5a4643,#241a1a)}
.ph img{transition:transform .8s cubic-bezier(.2,.7,.2,1)}
/* reveal */
.fx .fr{opacity:0;translate:0 26px;transition:opacity .9s ease,translate .9s cubic-bezier(.2,.7,.2,1)}.fx .fr.in{opacity:1;translate:none}
@media(max-width:960px){.fhero{flex-direction:column;min-height:0}.fpanel{width:100%;border-radius:0 0 0 0;border-bottom-left-radius:55% 18%;border-top-left-radius:0}.fin{padding:48px 24px 92px;max-width:none}.fart{position:relative;inset:auto;width:100%;height:340px;margin-top:-56px;z-index:3}.fart>.art{width:100%}.f3{grid-template-columns:1fr;padding:18px 24px}.fstrip article{padding:14px 4px}.fstrip article+article{border-inline-start:0;border-top:1px solid var(--line)}.fcol{grid-template-columns:1fr}.fg{grid-template-columns:1fr}.fdeco{display:none}[data-pg=home] .prods{grid-template-columns:1fr}.fth{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding-inline:24px}.fth a{flex:0 0 42%;scroll-snap-align:start}}
@media(max-width:640px){nav{padding:10px 18px;gap:0 14px}nav .logo{flex:1 0 100%;font-size:24px}nav a:not(.logo){padding:8px 2px;font-size:14px}.fb{flex-wrap:wrap;padding:26px 22px 26px}.bt{margin-inline-start:96px;flex:1 1 100%}.bowl{width:84px}.circ{margin:0;width:56px;height:56px;order:3}.circ:before{display:none}.prods{grid-template-columns:1fr 1fr;gap:14px}.prods article{padding:10px;border-radius:22px}.fin h1{font-size:40px}.fin .lnk{margin-inline-start:18px}.fth a{flex-basis:56%}.fcol .ph{aspect-ratio:4/3}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}.fx .fr{opacity:1;translate:none}html{scroll-behavior:auto}}`:"";
 const foot=m==="forma"?`<footer id="contact" class="ffoot"><div class="wrap fg"><div><h2 class="lab">درباره‌ی برند</h2><p class="clamp">${h(c.aboutText)}</p><a class="lnk" href="#about">بیشتر بخوانید${ar}</a></div><div class="ph fdeco empty e0" aria-hidden="true"><i></i><b></b></div><div><h2 class="lab">در تماس باشید</h2><p>${h(c.tagline)}</p>${contact&&contact!=="نامشخص"?`<p>تماس: <bdi>${h(contact)}</bdi></p>`:""}<div>${trust}</div></div></div></footer>`:`<footer id="contact"><h2>${brand}</h2><p>${h(c.tagline)}</p>${contact&&contact!=="نامشخص"?`<p>تماس: <bdi>${h(contact)}</bdi></p>`:""}<div>${trust}</div></footer>`;
 S.site=`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${brand} | ${h(c.tagline)}</title><meta name="description" content="${desc}"><style>${rootv}${css}${extra}${fcss}</style></head><body${m==="forma"?` class="forma${/^[\x20-\x7e]+$/.test(S.info["نام برند"])?" lat":""}"`:""}>${m==="forma"?'<a class="skip" href="#main">رفتن به محتوا</a>':""}${body}${foot}<script>${js}<\/script></body></html>`;
 // تصویر پیش‌فرض هر جایگاه: SVG ساخته‌شده، بدون عکس و بدون متن (REQ-003-04)
 const NS="http"+"://www.w3.org/2000/svg"; // XML namespace name, not a request
 const sid=S.tpl,mk=(W,H,body)=>`<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${mix(pal.bg,acc,.14)}"/>${body}</svg>`;
 const plain=(W,H)=>{const r=Math.min(W,H),g=`<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(pal.bg,acc,.12)}"/><stop offset="1" stop-color="${mix(pal.bg,acc,.38)}"/></linearGradient>`;return mk(W,H,`<defs>${g}</defs><rect width="${W}" height="${H}" fill="url(#g)"/><circle cx="${Math.round(W*.72)}" cy="${Math.round(H*.36)}" r="${Math.round(r*.2)}" fill="${mix(acc,pal.bg,.15)}" opacity=".85"/><ellipse cx="${Math.round(W*.34)}" cy="${H}" rx="${Math.round(W*.46)}" ry="${Math.round(H*.5)}" fill="${acc}" opacity=".7"/><ellipse cx="${Math.round(W*.8)}" cy="${H}" rx="${Math.round(W*.3)}" ry="${Math.round(H*.32)}" fill="${mix(acc,pal.ink,.35)}" opacity=".8"/>`)};
 const scene=(W,H,sc)=>mk(W,H,sc.replace('<svg class="art"',`<svg x="0" y="0" width="${W}" height="${H}"`).replace(/var\(--acc\)/g,acc));
 const ART={plain,"still-life":(W,H)=>scene(W,H,heroScene()),group:(W,H)=>scene(W,H,groupScene())};
 const brandPlain=brand; // escaped at build time (design, template library)
 S.slotOut=T[sid].slots.map(x=>{const svg=ART[x.art||"plain"](x.width,x.height),file=sid+"-"+x.id+"-"+crypto.createHash("sha256").update(svg).digest("hex").slice(0,8)+".svg";return {file,svg,reg:{id:x.id,label:x.label,aspect:x.aspect,width:x.width,height:x.height,defaultAlt:x.defaultAlt.replace("{brand}",()=>brandPlain),defaultSrc:"/assets/slots/"+file}}});
 S.registry={template:{id:sid,name:T[sid].name},slots:S.slotOut.map(x=>x.reg),preview:T[sid].preview};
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
const w=(f,t)=>{if(/^data\/slots(\.json|\/|$)/.test(f.replace(/\\/g,"/")))throw new Error("builder never writes data/slots");const p=path.join(out,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t)};
for(const f of ["server.js","admin.html","README.md"]){let t=fs.readFileSync(path.join(here,f),"utf8");
 if(f==="admin.html"&&S.adm){const e=x=>String(x).replace(/[&<>"']/g,y=>"&#"+y.charCodeAt(0)+";");t=t.replace(/\/\*acc\*\/[\s\S]*?\/\*\/acc\*\//,()=>`/*acc*/--acc:${S.adm.acc};--on:${S.adm.on};/*/acc*/`).replace(/<!--BRAND-->[\s\S]*?<!--\/BRAND-->/,()=>e(S.info["نام برند"])).replace("<title>پنل مدیریت</title>",()=>`<title>مدیریت ${e(S.info["نام برند"])}</title>`)}
 w(f,t)}
w("public/index.html",S.site);
{const sd=path.join(out,"public/assets/slots");if(fs.existsSync(sd))for(const n of fs.readdirSync(sd))if(/^[a-z]+-[a-z]+-[0-9a-f]{8}\.svg$/.test(n))fs.unlinkSync(path.join(sd,n));
for(const x of S.slotOut)w("public/assets/slots/"+x.file,x.svg);w("registry.json",JSON.stringify(S.registry,null,1))}
for(const f of ["Vazirmatn.woff2","OFL.txt"]){const d=path.join(out,"public/assets/fonts",f);fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(path.join(__dirname,"..","assets","fonts",f),d)}
const c=S.content,list=S.products.length?S.products.map(([name,price,spec])=>({name,price,spec})):c.products;
w("data/products.json",JSON.stringify(list.map((p,i)=>({id:i+1,name:String(p.name),price:String(p.price||""),spec:String(p.spec||""),img:S.pimg[norm(p.name)]||S.img["p"+i]||""})),null,1));
const news=String(S.opt.data?.["pg.news"]?.text||"").split("\n").filter(x=>x.trim()).map(t=>({title:"",text:t.trim()}));
w("data/news.json",JSON.stringify([...news,...(S.blocks||[]).filter(b=>b.page==="news").map(b=>({title:b.title||"",text:b.text}))].map((n,i)=>({id:i+1,...n})),null,1));
w("package.json",JSON.stringify({name:"shop-site",version:"1.0.0",private:true,scripts:{start:"node server.js"},engines:{node:">=18"}},null,1));
console.log("ساخته شد:",out);
