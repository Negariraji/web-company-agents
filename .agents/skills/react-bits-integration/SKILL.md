---
name: react-bits-integration
description: Use when the client wants animated or interactive React components (hero backgrounds, text animations, cards, navigation, loaders) from the React Bits library. Finds the right item, respects the license, installs it from the official registry in the client's project, and checks motion, accessibility and weight.
---
# React Bits integration
Source: https://reactbits.dev (repository https://github.com/DavidHDev/react-bits). License: MIT + Commons Clause.

## License rule (read first)
You may use the components inside the client's application, website or product, including paid and commercial ones. You may NOT sell, sublicense or redistribute the components themselves, alone, in a bundle, a template pack or a ported version.
- Never copy React Bits source into this toolkit repository, the skills, the agents or any template we hand out. This skill stores names only.
- Install into the client's own project, and keep their license and copyright notice in `THIRD_PARTY_NOTICES.md` there.
- Pro items are paid. Never use one unless the client says they bought it.

## Steps
1. Decide if it is needed. The site-builder skill makes static HTML and needs no library. Use React Bits only when the spec asks for rich motion AND the project is (or the human approved making it) a React project. Write the choice and the new dependencies in design.md (ADR). New dependencies need human approval (autonomy policy).
2. Find candidates: `node scripts/find-reference.js "<need in plain words>"`. It prints name, category and the four variants. Never invent an item name. If the network allows, confirm the exact name in https://reactbits.dev/r/registry.json; otherwise write "name not verified against the registry" in your report.
3. Pick the variant that matches the project (JS or TS, plain CSS or Tailwind): `Name-TS-CSS`, `Name-TS-TW`, `Name-JS-CSS`, `Name-JS-TW`.
4. Inspect before installing: `npx shadcn@latest view https://reactbits.dev/r/<Name>-<VARIANT>.json`, then `npx shadcn@latest add <same url> --dry-run`. Read the paths, dependencies and the lockfile change. Install without `--dry-run` only after the dependencies are approved.
5. Make it safe and light: keep essential text visible without the effect; honor `prefers-reduced-motion` (stop or simplify the animation); keep the effect inside its section, never fixed to the whole viewport behind forms; keyboard focus order and visible focus; contrast on top of animated backgrounds; right-to-left pages must be checked in RTL; at most the number of heavy canvas or WebGL items the performance budget allows; give phones a still fallback.
6. Run checks (mandatory, with evidence): `node tools/run-skill.js <TASK-ID> react-bits-integration check-reference.js <project-dir>`, then the usual html-check, contrast and scan-unsafe skills on the built page.
7. Report: exact variants used, files and dependencies added, checks run, and what you did not verify.

## Quality bar
Every used item is a real registry item; the notice file exists; reduced motion is handled; no source of the library lives in the toolkit; dependencies were approved.

## Common mistakes
Copying component source into the toolkit repo. Using a Pro item. Fixed-position animated background under a form. Heavy WebGL on every section. Forgetting the notice file. Declaring an item that does not exist.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> react-bits-integration check-reference.js <project-dir>
    node tools/run-skill.js <TASK-ID> react-bits-integration find-reference.js "<what you need>"
guard-redistribution.js runs in CI and fails if any library component source appears in the toolkit. Exit code 0 is required.
