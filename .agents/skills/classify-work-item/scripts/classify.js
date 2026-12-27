#!/usr/bin/env node
// classify-work-item: node classify.js --text "request" [file ...]   -> prints JSON {lane,tags,reason}
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path");
const args = process.argv.slice(2); let text = "";
const files = []; for (let i = 0; i < args.length; i++) { if (args[i] === "--text") text = args[++i] || ""; else files.push(args[i]); }
const y = fs.readFileSync(path.join(__dirname, "..", "rules.yaml"), "utf8");
const list = k => { const m = y.match(new RegExp("^" + k + ":\\s*\\[(.*)\\]", "m")); return m ? m[1].split(",").map(s => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean) : []; };
const rx = g => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*\//g, "\u0001").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0001/g, "(.*/)?").replace(/\u0000/g, ".*") + "$");
const crit = list("critical_if_touches"), kw = list("critical_if_keywords");
const exp = (y.match(/only_paths:\s*\[(.*?)\]/) || [, ""])[1].split(",").map(s => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
const maxFiles = Number((y.match(/max_files:\s*(\d+)/) || [, 3])[1]);
const tags = new Set(), why = [];
const t = text.toLowerCase();
const tagMap = { auth: ["login", "password", "permission", "role", "sign in", "ورود", "رمز"], payments: ["payment", "refund", "checkout", "gateway", "پرداخت", "درگاه", "اقساط"], pii: ["personal data", "waitlist", "phone", "address", "اطلاعات شخصی", "شماره"], migration: ["migration", "schema"] };
for (const [tag, ws] of Object.entries(tagMap)) if (ws.some(w => t.includes(w))) tags.add(tag);
const hitK = kw.filter(k => t.includes(k.toLowerCase()));
const hitP = files.filter(f => crit.some(g => rx(g).test(f)));
let lane = "standard";
if (hitK.length || hitP.length || tags.size) { lane = "critical"; why.push(hitK.length ? "keywords: " + hitK.join(", ") : hitP.length ? "critical paths: " + hitP.join(", ") : "risk tags: " + [...tags].join(", ")); }
else if (/new (page|route|endpoint)|add (a )?(page|endpoint)|صفحه‌ی جدید/.test(t)) { lane = "feature"; why.push("new page or endpoint"); }
else if (files.length && files.length <= maxFiles && files.every(f => exp.some(g => rx(g).test(f)))) { lane = "express"; why.push(`<= ${maxFiles} files, only css/content/markdown`); }
else why.push("default");
if (hitP.length) tags.add("path-critical");
console.log(JSON.stringify({ lane, tags: [...tags], reason: why.join("; ") }, null, 1));
