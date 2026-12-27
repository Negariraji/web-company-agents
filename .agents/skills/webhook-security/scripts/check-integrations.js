#!/usr/bin/env node
// webhook-security / idempotency / stripe-checkout: node check-integrations.js [dir ...]   default: integrations src/api/services src/api/jobs
// Static checks on payment and webhook code. If there is no such code, it says so and passes (nothing is connected, and the site must not claim otherwise).
const fs = require("fs"), path = require("path");
const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ["integrations", "src/api/services", "src/api/jobs"].filter(fs.existsSync);
const files = []; const walk = p => { if (!fs.existsSync(p)) return; for (const n of fs.readdirSync(p)) { if (["node_modules", ".git"].includes(n)) continue; const q = path.join(p, n), s = fs.statSync(q); s.isDirectory() ? walk(q) : /\.(js|mjs|ts|tsx)$/.test(n) && files.push(q); } };
dirs.forEach(walk);
if (!files.length) { console.log("OK: no integration code found; no payment or webhook is connected (the site must not claim one is)"); process.exit(0); }
const bad = [];
for (const f of files) { const t = fs.readFileSync(f, "utf8");
  if (/sk_(live|test)_[A-Za-z0-9]{8,}|whsec_[A-Za-z0-9]{8,}|(secret|api[_-]?key|token)\s*[:=]\s*["'][A-Za-z0-9/+_-]{16,}["']/i.test(t)) bad.push(`${f}: hard-coded secret (use the secret store / environment)`);
  const isHook = /webhook/i.test(f) || /(app|router)\.(post|use)\([^)]*webhook/i.test(t) || /url\s*===?\s*["'][^"']*webhook/i.test(t);
  if (isHook) { if (!/timingSafeEqual|constructEvent|verifySignature|verify_signature|createHmac/.test(t)) bad.push(`${f}: webhook handler without signature verification`); if (!/idempoten|event\.id|eventId|processed|already/i.test(t)) bad.push(`${f}: webhook handler without idempotency (the same event may arrive twice)`); if (/===?\s*req\.headers\[["'][^"']*signature/i.test(t)) bad.push(`${f}: signature compared with === (use timingSafeEqual)`); }
  if (/\b(price|amount|total)\w*\s*[:=][^;\n]*(parseFloat|toFixed|\*\s*1\.\d)/i.test(t)) bad.push(`${f}: money handled as a floating point number (use integer minor units)`);
}
if (bad.length) { console.error("INTEGRATION PROBLEMS:\n" + bad.join("\n")); process.exit(1); } console.log(`OK: ${files.length} integration file(s) checked`);
