// tools/orchestrator/agent-runtime.js - starts one agent. The orchestrator does not care which tool runs it.
// Set AGENT_RUNNER to a command template; {agent}, {task} and {prompt_file} are replaced. The command must exit 0 on success and may print:
//   COST_USD: 0.42     PR_URL: https://...     NEEDS_HUMAN: <question>
// Examples (check your own tool's command line before using them):
//   AGENT_RUNNER='claude -p "$(cat {prompt_file})"'          (Claude Code, one agent per call)
//   AGENT_RUNNER='bash tools/orchestrator/examples/fake-runner.sh {agent} {task}'   (demo, no AI)
// Without AGENT_RUNNER nothing is started (dry run): the brief is written to project/dispatch/ for you to hand to an agent.
const fs = require("fs"), cp = require("child_process");
function runAgent(agent, { task, prompt, timeoutMs = 3600e3 }) {
  // ids come from files that agents write: never let them reach the shell as code
if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,60}$/.test(agent) || (task && !/^[A-Za-z0-9][A-Za-z0-9._-]{0,60}$/.test(task))) return Promise.resolve({ ok: false, summary: `refused: unsafe agent or task id (${JSON.stringify([agent, task])})`, costUsd: 0 });
  fs.mkdirSync("project/dispatch", { recursive: true });
  const file = `project/dispatch/${task || agent}__${agent}.md`;
  fs.writeFileSync(file, `Agent: ${agent}\nTask: ${task || "-"}\n\n${prompt}\n\nRules: follow AGENTS.md; run your skill scripts with tools/run-skill.js; add your report to docs/status/reports.md with a "Skills run:" line; never edit specs/*/gates.yaml.\nIf you need a human decision, end your output with NEEDS_HUMAN: <question>.\n`);
  const tpl = process.env.AGENT_RUNNER;
  if (!tpl) return Promise.resolve({ dryRun: true, ok: true, summary: `brief written to ${file}`, costUsd: 0 });
  const q = s => "'" + String(s).replace(/'/g, "'\\''") + "'";
  const cmd = tpl.replace(/\{agent\}/g, q(agent)).replace(/\{task\}/g, q(task || "")).replace(/\{prompt_file\}/g, q(file));
  return new Promise(res => {
    const p = cp.spawn("bash", ["-c", cmd], { env: { ...process.env, AGENT: agent, TASK: task || "" } }); let out = "";
    const timer = setTimeout(() => p.kill(), timeoutMs);
    p.stdout.on("data", d => (out += d)); p.stderr.on("data", d => (out += d));
    p.on("close", code => { clearTimeout(timer);
      const g = re => (out.match(re) || [])[1];
      res({ ok: code === 0, summary: out.trim().split("\n").slice(-1)[0] || (code === 0 ? "done" : `exit ${code}`), fullOutput: out,
        costUsd: Number(g(/COST_USD:\s*([\d.]+)/) || 0), prUrl: g(/PR_URL:\s*(\S+)/), needsHuman: g(/NEEDS_HUMAN:\s*(.+)/) }); });
  });
}
module.exports = { runAgent };
