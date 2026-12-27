#!/usr/bin/env node
// react-site-builder: node apply-preset.js <app-dir> <preset>
// Fetches the preset's items from the OFFICIAL React Bits registry (https://reactbits.dev/r/<Name>-<Variant>.json) into <app-dir>/src/components/react-bits,
// installs their dependencies with exact versions and no install scripts, writes THIRD_PARTY_NOTICES.md and react-bits.lock.json.
// Refuses to install a dependency that a human has not approved in .agents/approved-deps.json. Needs the network.
process.on("uncaughtException", e => { console.error("TOOL ERROR (bad or missing input): " + (e.code || e.name) + " - " + String(e.message).split("\n")[0] + "\nCheck the arguments in the Run section of this skill's SKILL.md. Exit code 2 means the check could not run; exit code 1 means it ran and found a problem."); process.exit(2); }); // guard
const fs = require("fs"), path = require("path"), https = require("https"), cp = require("child_process"), crypto = require("crypto");
const [app, preset] = process.argv.slice(2); if (!app || !preset) { console.error("usage: apply-preset.js <app-dir> <preset>"); process.exit(2); }
const presets = JSON.parse(fs.readFileSync(path.join(__dirname, "../references/presets.json"), "utf8")).presets, p = presets[preset];
if (!p) { console.error("unknown preset " + preset); process.exit(2); }
if (!p.items.length) { console.log("preset has no items; nothing to do"); process.exit(0); }
const approvedFile = fs.existsSync(".agents/approved-deps.json") ? ".agents/approved-deps.json" : null;
const approved = approvedFile ? JSON.parse(fs.readFileSync(approvedFile, "utf8")).approved : [];
const get = url => new Promise((res, rej) => { const r = https.get(url, { timeout: 20000, headers: { "User-Agent": "web-company-agents" } }, x => { if (x.statusCode !== 200) { rej(new Error(url + " -> HTTP " + x.statusCode)); x.resume(); return; } let d = ""; x.setEncoding("utf8"); x.on("data", c => { d += c; if (d.length > 2e6) { r.destroy(new Error("too large")); } }); x.on("end", () => res(d)); }); r.on("error", rej); r.on("timeout", () => r.destroy(new Error("timeout " + url))); });
(async () => {
  const items = [];
  for (const it of p.items) {
    const id = `${it.name}-${it.variant}`; let j;
    try { j = JSON.parse(await get(`https://reactbits.dev/r/${id}.json`)); } catch (e) { console.error(`could not read ${id} from the official registry: ${e.message}`); process.exit(5); }
    if (j.name !== id || !Array.isArray(j.files) || !j.files.length) { console.error(`${id}: the registry answer has a different shape than expected (name=${j.name})`); process.exit(5); }
    if ((j.registryDependencies || []).length) { console.error(`${id}: needs other registry items (${j.registryDependencies.join(", ")}); add them to the preset first`); process.exit(5); }
    items.push({ id, j });
  }
  const deps = [...new Set(items.flatMap(({ j }) => (j.dependencies || []).map(d => d.replace(/(?<=.)@[^@/]*$/, ""))))];
  const unapproved = deps.filter(d => !approved.includes(d));
  if (unapproved.length) { console.error("These packages are not approved yet: " + unapproved.join(", ") + "\nAsk a human to approve them (add to .agents/approved-deps.json in a pull request), then run this again. Nothing was installed."); process.exit(3); }
  const dest = path.join(app, "src/components/react-bits"); fs.mkdirSync(dest, { recursive: true }); const lock = [];
  for (const { id, j } of items) for (const f of j.files) {
    const base = path.basename(f.path || f.target || ""); if (!/^[A-Za-z0-9_.-]+\.(jsx?|tsx?|css)$/.test(base) || typeof f.content !== "string" || f.content.length > 3e5) { console.error(`${id}: unexpected file ${f.path}`); process.exit(5); }
    fs.writeFileSync(path.join(dest, base), f.content); lock.push({ item: id, file: base, sha256: crypto.createHash("sha256").update(f.content).digest("hex") });
  }
  if (deps.length) { const r = cp.spawnSync("npm", ["install", "--save-exact", "--ignore-scripts", ...deps], { cwd: app, stdio: "inherit" }); if (r.status !== 0) process.exit(r.status || 1); }
  fs.writeFileSync(path.join(app, "react-bits.lock.json"), JSON.stringify({ source: "https://reactbits.dev/r/", items: lock }, null, 1));
  fs.writeFileSync(path.join(app, "THIRD_PARTY_NOTICES.md"), `# Third-party notices\n\nThis site uses components from React Bits (https://reactbits.dev, https://github.com/DavidHDev/react-bits), Copyright (c) David Haz.\nLicense: MIT + Commons Clause. The components may be used inside this website or product, including commercially.\nThey may not be sold, sublicensed or redistributed on their own, in a bundle or as a ported version.\n\nItems used: ${items.map(i => i.id).join(", ")}\nThe full license text is at https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md\n`);
  console.log(`installed ${items.length} item(s): ${items.map(i => i.id).join(", ")}; dependencies: ${deps.join(", ") || "none"}`);
})();
