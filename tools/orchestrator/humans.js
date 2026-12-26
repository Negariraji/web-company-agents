// tools/orchestrator/humans.js - gates and notifications. Humans answer by editing gates.yaml or merging a pull request; they are not reachable from code.
const fs = require("fs"), path = require("path");
function gateApproved(specDir, g) { const f = path.join(specDir, "gates.yaml"); return fs.existsSync(f) && new RegExp("^" + g + ":\\s*\\{", "m").test(fs.readFileSync(f, "utf8")); }
function notify(who, message) {
  fs.mkdirSync("docs/status", { recursive: true });
  fs.appendFileSync("docs/status/notifications.md", `- ${new Date().toISOString()} to ${who}: ${message}\n`); console.log(`[notify ${who}] ${message}`);
}
module.exports = { gateApproved, notify };
