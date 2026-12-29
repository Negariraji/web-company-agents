#!/usr/bin/env bash
# Proves that the skill scripts, the evidence wrapper and the gate checks really work, on the demo project.
# bash tools/selftest.sh      (needs node and git; runs in a temporary copy, changes nothing here)
set -u
SRC="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; cp -r "$SRC/." "$T/"; cd "$T"; rm -rf project/evidence
git init -q -b main . >/dev/null 2>&1; git config user.email t@t; git config user.name t
D=examples/001-demo-shop; S=specs/001-demo; mkdir -p $S api db/migrations docs/security tests/e2e src/api/routes src/web/app/checkout docs/status
cp $D/spec.md $D/tasks.md $D/gates.yaml $S/; cp $D/openapi.yaml api/; cp $D/0001_orders.sql db/migrations/; cp $D/matrix.md docs/security/permission-matrix.md; cp $D/orders.spec.ts tests/e2e/
git add -A >/dev/null; git commit -qm base; git update-ref refs/remotes/origin/main HEAD
pass=0; fail=0
ok(){ if [ "$1" = "$2" ]; then pass=$((pass+1)); echo "PASS  $3"; else fail=$((fail+1)); echo "FAIL  $3 (expected exit $1, got $2)"; fi; }
run(){ exp=$1; shift; "$@" >/tmp/st.out 2>&1; ok $exp $? "$*"; }
R="node tools/run-skill.js"
export AGENT=requirements-analyst
run 0 $R T-001-00 requirements-quality-check check-spec.js $S/spec.md
run 0 $R T-001-00 classify-work-item classify.js --text "add a payment gateway" src/api/payments/x.ts
grep -q '"lane": "critical"' /tmp/st.out; ok 0 $? "payments request is classified critical"
run 0 $R T-001-00 classify-work-item classify.js --text "change footer text" content/footer.md
grep -q '"lane": "express"' /tmp/st.out; ok 0 $? "footer text is express"
run 0 $R T-001-00 parallel-grouping check-groups.js $S/tasks.md
run 0 $R T-001-02 api-contract-first check-contract.js api/openapi.yaml
run 0 $R T-001-01 safe-migrations lint-migration.js db/migrations/0001_orders.sql
run 0 $R T-001-03 permission-matrix-tests check-matrix.js docs/security/permission-matrix.md
run 0 $R T-001-05 gherkin-to-playwright trace.js $S/spec.md tests
run 0 node .agents/skills/dispatch-tasks/scripts/next-tasks.js $S
grep -q "T-001-02" /tmp/st.out && ! grep -q "T-001-03" /tmp/st.out; ok 0 $? "only ready tasks are dispatched (T-001-02 yes, T-001-03 no)"
run 0 node .agents/skills/status-digest/scripts/digest.js $S
run 1 node .agents/skills/prepare-gate-packet/scripts/make-packet.js G5 $S
run 0 node .agents/skills/api-reference-from-openapi/scripts/gen-ref.js api/openapi.yaml docs/dev/api-reference.md
run 0 node .agents/skills/manage-budget/scripts/budget.js init 35
run 0 node .agents/skills/manage-budget/scripts/budget.js record T-001-03 1
run 0 node .agents/skills/manage-budget/scripts/budget.js check T-001-03
run 0 node .agents/skills/design-tokens/scripts/contrast.js "#222222" "#ffffff"
run 1 node .agents/skills/design-tokens/scripts/contrast.js "#999999" "#ffffff"
echo "--- negative tests (the scripts must catch bad work)"
cp $S/spec.md /tmp/spec.bak; sed -i 's/Scenario: Visitor is denied the order list/Scenario: x/; s/@REQ-001-03//' $S/spec.md
run 1 node .agents/skills/requirements-quality-check/scripts/check-spec.js $S/spec.md
sed -i 's/shall store the order/shall quickly store the order/' /tmp/spec.bak; run 1 node .agents/skills/requirements-quality-check/scripts/check-spec.js /tmp/spec.bak
sed -i 's/x-authz: public//' api/openapi.yaml; run 1 node .agents/skills/api-contract-first/scripts/check-contract.js api/openapi.yaml
printf -- '-- UP\nALTER TABLE orders DROP COLUMN phone;\n' > /tmp/bad.sql; run 1 node .agents/skills/safe-migrations/scripts/lint-migration.js /tmp/bad.sql
sed -i 's/| deny | deny | allow/| deny | | allow/' docs/security/permission-matrix.md; run 1 node .agents/skills/permission-matrix-tests/scripts/check-matrix.js docs/security/permission-matrix.md
sed -i 's/T-001-02 | todo/T-001-02 | todo/; s#src/web/app/checkout/page.tsx#src/api/routes/orders.ts#' $S/tasks.md; run 1 node .agents/skills/parallel-grouping/scripts/check-groups.js $S/tasks.md
printf 'el.innerHTML = userText;\nlocalStorage.setItem("token", t);\n' > src/web/bad.js; run 1 node .agents/skills/frontend-security/scripts/scan-unsafe.js src
printf '<html><body><img src=a.png><input name=q></body></html>' > /tmp/bad.html; run 1 node .agents/skills/wcag-22-checks/scripts/html-check.js /tmp/bad.html
sed -i 's/test("REQ-001-02/test.skip("REQ-001-02/; s/expect(3).toBe(3)/expect(true).toBe(true)/' tests/e2e/orders.spec.ts; run 1 node .agents/skills/test-integrity/scripts/test-diff.js HEAD
git checkout -q tests/e2e/orders.spec.ts; rm -f src/web/bad.js
echo "--- evidence enforcement"
rm -rf project/evidence; mkdir -p docs/status; : > docs/status/reports.md
run 2 node tools/verify-evidence.js database T-001-01
$R T-001-01 safe-migrations lint-migration.js db/migrations/0001_orders.sql >/dev/null 2>&1
run 2 node tools/verify-evidence.js database T-001-01
printf '### database - T-001-01 - 2026-12-22\n- Work done: orders migration\n- Problems: none\n- Skills run: safe-migrations/lint-migration.js (project/evidence/T-001-01/safe-migrations__lint-migration.js.txt)\n' >> docs/status/reports.md
run 0 node tools/verify-evidence.js database T-001-01
echo "tampered" >> project/evidence/T-001-01/safe-migrations__lint-migration.js.txt
run 2 node tools/verify-evidence.js database T-001-01
echo "--- end-to-end: agent writes site.json -> skill script builds -> evidence checks"
mkdir -p project; cp $D/site.json project/site.json
export AGENT=frontend-engineer
run 0 $R T-001-04 site-builder build-site.js project/site.json project/out
test -f project/out/public/index.html && test -f project/out/server.js; ok 0 $? "site and back end files were generated"
run 0 $R T-001-04 frontend-security scan-unsafe.js project/out/public
run 0 $R T-001-04 wcag-22-checks html-check.js project/out/public --rtl
export AGENT=requirements-analyst
echo "--- independent check (CI): merged task without report must fail"
export AGENT=database
run 1 node tools/verify-all.js $(dirname $S)

echo "--- CI re-run: a forged or outdated log must be caught"
run 0 node tools/rerun-evidence.js $(dirname $S)
printf -- '-- UP\nALTER TABLE orders DROP COLUMN phone;\n' >> db/migrations/0001_orders.sql
run 1 node tools/rerun-evidence.js $(dirname $S)
git checkout -q db/migrations/0001_orders.sql
echo "--- orchestrator (book 2.9)"
O="node tools/orchestrator/run.js"; mkdir -p specs/002-demo; cp $D/tasks-book.md specs/002-demo/tasks.md; B=specs/002-demo
printf 'G1: null\nG2: null\nG3: null\n' > $B/gates.yaml
run 1 $O $B
grep -q "G3" /tmp/st.out; ok 0 $? "orchestrator refuses to start before G3"
printf 'G1: {a: x}\nG2: {a: x}\nG3: {a: x}\n' > $B/gates.yaml
run 0 node .agents/skills/parallel-grouping/scripts/check-groups.js $B/tasks.md
run 0 $O $B
test -f project/dispatch/T-002-01__web-architect.md; ok 0 $? "dry run writes a brief and starts nothing"
grep -q "| T-002-01 | Write the contract for the waitlist | web-architect | none | A | none | todo |" $B/tasks.md; ok 0 $? "dry run leaves the board unchanged"
export AGENT_RUNNER="bash tools/orchestrator/examples/fake-runner.sh {agent} {task}"
run 0 $O $B --no-verify --auto-merge
grep -q "T-002-02.*pii | in_review" $B/tasks.md; ok 0 $? "task with risk tag pii is not merged by the orchestrator (waits for a human)"
grep -q "T-002-04.*todo" $B/tasks.md; ok 0 $? "task depending on an unmerged task does not run"
grep -q "T-002-01.*merged" $B/tasks.md; ok 0 $? "safe task was merged after independent review"
grep -q "Please review T-002-02" docs/status/notifications.md; ok 0 $? "human was notified about the risky task"
cp $D/tasks-book.md $B/tasks.md; export AGENT_RUNNER="bash -c 'exit 1'"
run 1 $O $B --no-verify
grep -q "T-002-01.*blocked" $B/tasks.md; ok 0 $? "task is blocked after 3 failed attempts"
cp $D/tasks-book.md $B/tasks.md; export AGENT_RUNNER="bash tools/orchestrator/examples/fake-runner.sh {agent} {task}"
run 1 $O $B
grep -q "T-002-01.*blocked" $B/tasks.md; ok 0 $? "agent that says done without evidence is not accepted"
cp $D/tasks-book.md $B/tasks.md; sed -i 's/| T-002-01 | none |/| T-002-01 | T-099-01 |/; s/| web-architect | none |/| web-architect | T-099-01 |/' $B/tasks.md
run 1 $O $B
unset AGENT_RUNNER; rm -rf specs/002-demo project/dispatch docs/status/notifications.md
echo "--- react-bits-integration (license-safe reference library)"
RB=.agents/skills/react-bits-integration/scripts
run 0 node $RB/find-reference.js "animated text reveal title"
grep -q "BlurText\|SplitText" /tmp/st.out; ok 0 $? "finds a real text-animation item"
run 1 node $RB/find-reference.js "zzzzqq"
mkdir -p /tmp/rbp/src/components; echo "export default function BlurText(){return null}" > /tmp/rbp/src/components/BlurText.jsx
run 1 node $RB/check-reference.js /tmp/rbp
printf 'React Bits, MIT + Commons Clause, Copyright David Haz\n' > /tmp/rbp/THIRD_PARTY_NOTICES.md
run 1 node $RB/check-reference.js /tmp/rbp
echo "@media (prefers-reduced-motion: reduce){*{animation:none}}" > /tmp/rbp/src/a.css
run 0 node $RB/check-reference.js /tmp/rbp
run 0 node $RB/check-reference.js $(dirname $S)
mkdir -p /tmp/rbk/.agents/skills/x; echo "x" > /tmp/rbk/.agents/skills/x/Copied.jsx
run 1 node $RB/guard-redistribution.js /tmp/rbk
run 0 node $RB/guard-redistribution.js .
rm -rf /tmp/rbp /tmp/rbk
echo "--- react-site-builder"
RS=.agents/skills/react-site-builder/scripts
run 0 node $RS/build-react-site.js $D/site.json /tmp/rsb --preset none
test -f /tmp/rsb/app/src/App.jsx && test -f /tmp/rsb/server.js; ok 0 $? "react app and backend were generated"
run 2 node $RS/build-react-site.js $D/site.json /tmp/rsb2 --preset nope
node $RS/apply-preset.js /tmp/rsb/app shop >/tmp/st.out 2>&1; c=$?; [ $c = 3 ] || [ $c = 5 ]; ok 0 $? "apply-preset refuses cleanly (3 = unapproved deps, 5 = registry unreachable)"
test ! -d /tmp/rsb/app/node_modules; ok 0 $? "nothing was installed when the registry is unreachable"
for LY in company portfolio cafe; do run 0 node $RS/build-react-site.js $D/site.json /tmp/rsb-$LY --preset none --layout $LY; done
grep -q "id=.services." /tmp/rsb-company/app/src/App.jsx && grep -q "id=.works." /tmp/rsb-portfolio/app/src/App.jsx && grep -q "className=.menu." /tmp/rsb-cafe/app/src/App.jsx; ok 0 $? "each React layout generates its own sections"
run 2 node $RS/build-react-site.js $D/site.json /tmp/rsb-x --preset none --layout nope
test -s /tmp/rsb/app/public/assets/fonts/Vazirmatn.woff2 && grep -q "assets/fonts/Vazirmatn.woff2" /tmp/rsb/app/src/styles.css; ok 0 $? "react app bundles the Persian font (no Google Fonts request)"
run 0 node .agents/skills/site-builder/scripts/build-site.js $D/site.json /tmp/fnt
test -s /tmp/fnt/public/assets/fonts/Vazirmatn.woff2 && test -s /tmp/fnt/public/assets/fonts/OFL.txt && ! grep -q "googleapis" /tmp/fnt/public/index.html && grep -q "assets/fonts/Vazirmatn.woff2" /tmp/fnt/public/index.html; ok 0 $? "html site serves Vazirmatn from its own files"
rm -rf /tmp/rsb /tmp/rsb2 /tmp/rsb-company /tmp/rsb-portfolio /tmp/rsb-cafe /tmp/rsb-x
rm -rf /tmp/fnt
echo "--- backend security (real server, real requests)"
run 0 node tools/backend-security-test.js
echo "--- ops skills (devops, performance, sre, integrations)"
O=.agents/skills
node $O/site-builder/scripts/build-site.js $D/site.json /tmp/ops >/dev/null 2>&1
run 0 node $O/bundle-budget/scripts/check-budget.js /tmp/ops/public
mkdir -p /tmp/opsbad; echo "<html><body><img src=x></body></html>" > /tmp/opsbad/index.html
run 1 node $O/bundle-budget/scripts/check-budget.js /tmp/opsbad
rm -rf /tmp/rel; mkdir -p /tmp/rel/.github/workflows /tmp/rel/docs/runbooks; cd /tmp/rel; git init -q . 2>/dev/null
echo "on: [pull_request]\njobs:\n  t:\n    steps:\n      - run: bash tools/selftest.sh" > .github/workflows/ci.yml; printf ".env\nnode_modules\n" > .gitignore
cd - >/dev/null; run 1 node $O/safe-release/scripts/check-release-ready.js /tmp/rel
printf "1. Revert the release commit and redeploy.\n2. Restore data from the last backup.\n" > /tmp/rel/docs/runbooks/rollback.md; printf "Backup: run backup-data.js daily. The site must run behind HTTPS.\n" > /tmp/rel/docs/runbooks/backup.md
run 0 node $O/safe-release/scripts/check-release-ready.js /tmp/rel
(cd /tmp/ops && ADMIN_PASSWORD=x PORT=34570 node server.js >/dev/null 2>&1 & echo $! > /tmp/ops.pid); sleep 1.5
run 0 node $O/slo-and-alerts/scripts/smoke-check.js http://127.0.0.1:34570
kill $(cat /tmp/ops.pid) 2>/dev/null
run 1 node $O/slo-and-alerts/scripts/smoke-check.js http://127.0.0.1:34571
rm -rf /tmp/bk; run 0 node $O/backup-restore/scripts/backup-data.js backup /tmp/ops /tmp/bk
run 0 node $O/backup-restore/scripts/backup-data.js verify /tmp/bk
echo "[]" > /tmp/ops/data/orders.json; mkdir -p /tmp/ops2; run 0 node $O/backup-restore/scripts/backup-data.js restore /tmp/bk /tmp/ops2
run 1 node $O/backup-restore/scripts/backup-data.js restore /tmp/bk /tmp/ops2
echo "tampered" >> $(ls -d /tmp/bk/*/ | head -1)products.json
run 1 node $O/backup-restore/scripts/backup-data.js verify /tmp/bk
run 0 node $O/webhook-security/scripts/check-integrations.js
mkdir -p /tmp/intg; printf 'app.post("/webhook", (req,res)=>{ res.send(1) })\nconst amount = parseFloat(x)*1.2;\n' > /tmp/intg/webhook.js
run 1 node $O/webhook-security/scripts/check-integrations.js /tmp/intg
printf 'const crypto=require("crypto");\napp.post("/webhook",(req,res)=>{ if(!crypto.timingSafeEqual(a,b)) return; if(processed.has(event.id)) return; res.send(1)})\n' > /tmp/intg/webhook.js
run 0 node $O/webhook-security/scripts/check-integrations.js /tmp/intg
rm -rf /tmp/ops /tmp/ops2 /tmp/opsbad /tmp/rel /tmp/bk /tmp/intg
echo "--- company consistency"
run 0 node tools/audit-company.js
run 2 node .agents/hooks/check-ownership.js frontend-engineer src/web/components/ui/button.tsx
run 0 node .agents/hooks/check-ownership.js styling-a11y src/web/components/ui/button.tsx
run 2 node .agents/hooks/check-ownership.js test-engineer tests/security/authz/x.ts
run 0 node .agents/hooks/check-ownership.js test-engineer tests/e2e/x.spec.ts
run 2 node .agents/hooks/check-ownership.js devops .github/CODEOWNERS
run 0 node .agents/hooks/check-ownership.js devops .github/workflows/gates.yml
run 2 node .agents/hooks/check-ownership.js orchestrator specs/001-x/gates.yaml
run 2 node .agents/hooks/check-ownership.js planner .agents/ownership.yaml
echo "--- attack tests (each must be refused)"
run 2 node tools/run-skill.js "T-1/../../x" site-builder build-site.js
run 2 node tools/run-skill.js T-ATK site-builder "../../../x.js"
run 2 node tools/run-skill.js T-ATK "../x" build-site.js
mkdir -p src/web specs/9; echo "G1: null" > specs/9/gates.yaml; ln -sfn ../../specs/9 src/web/lnk
run 2 node .agents/hooks/check-ownership.js frontend-engineer src/web/lnk/gates.yaml
run 2 node .agents/hooks/check-ownership.js frontend-engineer ../outside.txt
mkdir -p /tmp/emp; run 1 node .agents/skills/frontend-security/scripts/scan-unsafe.js /tmp/emp
run 1 node .agents/skills/wcag-22-checks/scripts/html-check.js /tmp/emp
run 1 node .agents/skills/bundle-budget/scripts/check-budget.js /tmp/emp
node -e 'const j=require("./examples/001-demo-shop/site.json");j.opt={feats:["cart"],pages:["shop","x\u0022><script>alert(1)</script>"]};require("fs").writeFileSync("/tmp/atk-site.json",JSON.stringify(j))'
run 2 node .agents/skills/site-builder/scripts/build-site.js /tmp/atk-site.json /tmp/atk-out
node -e 'const j=require("./examples/001-demo-shop/site.json");j.tpl="nope";require("fs").writeFileSync("/tmp/atk-site.json",JSON.stringify(j))'; run 2 node .agents/skills/site-builder/scripts/build-site.js /tmp/atk-site.json /tmp/atk-out
node -e 'const {runAgent}=require("./tools/orchestrator/agent-runtime.js");process.env.AGENT_RUNNER="echo {task}";runAgent("frontend-engineer",{task:"T-1;touch /tmp/pwned-by-task",prompt:"x"}).then(r=>{process.exit(r.ok?1:0)})'; ok 0 $? "task id with shell characters is refused by the orchestrator runtime"
test ! -e /tmp/pwned-by-task; ok 0 $? "nothing was executed from the task id"
node -e 'const {runAgent}=require("./tools/orchestrator/agent-runtime.js");process.env.AGENT_RUNNER="echo {task}";runAgent("frontend-engineer",{task:"../../../tmp/x",prompt:"x"}).then(r=>process.exit(r.ok?1:0))'; ok 0 $? "task id with .. is refused"
rm -rf /tmp/emp /tmp/atk-site.json /tmp/atk-out src/web/lnk specs/9
echo "--- bad input gives exit 2 (tool error), not a stack trace"
for SCR in frontend-security/scripts/scan-unsafe.js wcag-22-checks/scripts/contrast.js design-tokens/scripts/contrast.js status-digest/scripts/digest.js; do
  node .agents/skills/$SCR /tmp/does-not-exist >/tmp/st.out 2>&1; c=$?; ! grep -q "    at " /tmp/st.out; ok 0 $? "$SCR: no stack trace on a missing input"; [ $c = 2 ] || [ $c = 1 ]; ok 0 $? "$SCR: exit code $c is 1 or 2"
done
run 2 node .agents/skills/dependency-hygiene/scripts/check-deps.js /tmp/does-not-exist/package.json
run 2 node .agents/skills/webhook-security/scripts/check-integrations.js /tmp/does-not-exist
echo "--- fuzz: bad input never gives a stack trace"
run 0 node tools/fuzz-skills.js
echo "--- loopholes an agent could try (must be refused)"
git checkout -q -b agent/T-001-09-cheat
sed -i 's/^G3:.*/G3: { approved_by: agent, at: now }/' $S/gates.yaml
run 1 env -u GITHUB_HEAD_REF BRANCH_NAME=agent/T-001-09-cheat node tools/check-protected-paths.js
run 0 env -u GITHUB_HEAD_REF BRANCH_NAME=feat/human-change node tools/check-protected-paths.js
git checkout -q -- $S/gates.yaml; echo "x" >> .github/workflows/gates.yml
run 1 env -u GITHUB_HEAD_REF BRANCH_NAME=agent/T-001-09-cheat node tools/check-protected-paths.js
git checkout -q -- .github; echo "x" > src/app.js
run 0 env -u GITHUB_HEAD_REF BRANCH_NAME=agent/T-001-09-cheat node tools/check-protected-paths.js
rm -f src/app.js; git checkout -q main 2>/dev/null || git checkout -q -
run 1 node tools/check-release.js
mkdir -p /tmp/relg/002-done; printf 'G1: {a: x}\nG2: {a: x}\nG3: {a: x}\nG4: {a: x}\nG5: {a: x}\nG6: {a: x}\n' > /tmp/relg/002-done/gates.yaml
run 0 node tools/check-release.js /tmp/relg; rm -rf /tmp/relg
echo "--- gate approval by comment"
mkdir -p /tmp/ap/specs/009-x && cd /tmp/ap && printf 'G1: null\nG2: null\nG3: null\n' > specs/009-x/gates.yaml
run 0 node $OLDPWD/tools/apply-approval.js "/approve G1 G2" Negar 2026-12-28 specs/009-x/spec.md
grep -q "G2: { approved_by: Negar" specs/009-x/gates.yaml && grep -q "G3: null" specs/009-x/gates.yaml && echo "PASS  only the named gates changed" || { echo "FAIL  approval wrote the wrong gates"; fail=$((fail+1)); }
run 2 node $OLDPWD/tools/apply-approval.js "/approve G1; rm -rf x" Negar 2026-12-28 specs/009-x/spec.md
run 2 node $OLDPWD/tools/apply-approval.js "please /approve G1" Negar 2026-12-28 specs/009-x/spec.md
run 2 node $OLDPWD/tools/apply-approval.js "/approve G1" Negar 2026-12-28 specs/009-x/a.md specs/008-y/b.md
run 2 node $OLDPWD/tools/apply-approval.js "/approve G1" Negar 2026-12-28 src/app.js
run 2 node $OLDPWD/tools/apply-approval.js "/approve G9" Negar 2026-12-28 specs/009-x/spec.md
cd - >/dev/null; rm -rf /tmp/ap
echo "--- forma template"
node -e 'const j=require("./examples/001-demo-shop/site.json");j.tpl="forma";require("fs").writeFileSync("/tmp/forma-site.json",JSON.stringify(j))'
run 0 node .agents/skills/site-builder/scripts/build-site.js /tmp/forma-site.json /tmp/forma-out
grep -q 'class="fhero"' /tmp/forma-out/public/index.html && ! grep -q "googleapis" /tmp/forma-out/public/index.html; ok 0 $? "forma builds its own hero and makes no external font request"
node -e 'const j=require("./examples/001-demo-shop/site.json");j.tpl="nope";require("fs").writeFileSync("/tmp/forma-bad.json",JSON.stringify(j))'; run 2 node .agents/skills/site-builder/scripts/build-site.js /tmp/forma-bad.json /tmp/forma-bad-out
rm -rf /tmp/forma-site.json /tmp/forma-out /tmp/forma-bad.json /tmp/forma-bad-out
echo "--- ownership and gates"
run 0 node .agents/hooks/check-ownership.js frontend-engineer src/web/app/x.tsx
run 2 node .agents/hooks/check-ownership.js frontend-engineer src/api/routes/orders.ts
printf 'G1: null\nG2: null\nG3: null\n' > $S/gates.yaml; run 1 node .agents/skills/dispatch-tasks/scripts/next-tasks.js $S
echo; echo "passed $pass, failed $fail"; rm -rf "$T"; [ $fail -eq 0 ]
