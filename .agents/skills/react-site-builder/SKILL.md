---
name: react-site-builder
description: Use when a site should look richer than plain HTML (animated hero text, spotlight cards) and the human approved a React project. Writes a Vite + React front end from project/site.json, adds animated components from the official React Bits registry, and keeps token use low because the agent never reads or writes component code.
---
# React site builder
Same input as the site-builder skill (`project/site.json`), richer output. The agent writes only the JSON (about 1 KB); scripts do the rest. That is why it uses far fewer tokens than writing components by hand.

## When to use
Use it when the spec asks for a more polished or animated look and a human approved React and the extra dependencies in design.md (ADR). For simple sites keep using site-builder.

## Steps
1. Write or reuse `project/site.json` (same keys as site-builder). Optional: `"accent"`.
2. Build the project: `node tools/run-skill.js <TASK-ID> react-site-builder build-react-site.js project/site.json project/out --preset shop` (preset `none` = no library, plain elements).
3. Dependencies: the base packages (react, react-dom, vite, @vitejs/plugin-react) and anything a preset needs must be in `.agents/approved-deps.json`. If not, stop and ask the human: list the names in your report. Never edit that file yourself.
4. Add the animated components: `node tools/run-skill.js <TASK-ID> react-site-builder apply-preset.js project/out/app shop`. It downloads from the official registry, installs exact versions without install scripts, writes `THIRD_PARTY_NOTICES.md` and a lock file with hashes.
5. Build: `cd project/out/app && npm install --ignore-scripts && npm run build` (writes `project/out/public`). Run the site with `ADMIN_PASSWORD=... node project/out/server.js` for the tests.
6. Checks with evidence: html-check and contrast on the built page, scan-unsafe on `project/out/app/src`, react-bits-integration check-reference.js on `project/out/app`, dependency-hygiene check-deps.js on `project/out/app/package.json`, and the Playwright a11y and e2e tests.
7. Report: preset used, dependencies added, checks, what you did not verify.

## Presets (layout + components)
| preset | for | page sections | React Bits items |
|---|---|---|---|
| shop | online shop | hero, why us, products, cart, about, contact | BlurText, SpotlightCard |
| company | company site | hero, numbers (site.json content.stats), services, about, contact | BlurText, SpotlightCard, CountUp, StarBorder |
| portfolio | portfolio | hero, works (content.works), skills, about, contact | BlurText, SpotlightCard, StarBorder |
| cafe | cafe or restaurant | hero, menu with prices, cart, about, contact | BlurText, SpotlightCard |
| none | no library | the shop layout with plain elements (or `--layout`) | none |
Pick the preset from the interview (type of business). Optional content keys: `content.stats` = [{value, label}], `content.works` = [{title, text}].

## Rules
- Never copy library code into the toolkit repository (license). The library code exists only inside the generated project.
- Do not hand-edit files in `project/out`; change site.json or the preset and rebuild.
- Do not read component source unless a check fails. Read the error first.

## Quality bar
Essential text visible without the effect; reduced motion respected (the library items and our CSS do it); keyboard focus visible; contrast 4.5:1; right-to-left; the same end-to-end tests as the HTML site pass.

## Common mistakes
Installing packages that nobody approved. Using a Tailwind variant in a project without Tailwind (presets use the JS-CSS variant). Editing generated files. Forgetting the notice file.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> react-site-builder build-react-site.js project/site.json project/out --preset shop
    node tools/run-skill.js <TASK-ID> react-site-builder apply-preset.js project/out/app shop
Exit code 3 means a dependency is not approved yet: stop and ask a human. Exit code 5 means the official registry could not be read: say so, do not copy components from anywhere else.
