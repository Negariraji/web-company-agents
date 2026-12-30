# ADR 0005: template library as a read-only registry file, client palette applied as validated CSS variables

Status: proposed (approved when G2 is approved)   Task: T-003-02-design   Spec: 003 (REQ-003-01, 03, 04)

## Context
Today the five templates are an object `T` inside build-site.js (name, desc, palette fields, font) and the layout is five code blocks `if(m==="soft")...`. The accent colour is checked by `SAFE_COLOR` (which still allows names and `rgb()/hsl()`), primary and background cannot be set by the client, and an unknown template name is checked only after content is read. The spec asks for exactly six templates, per-template slot lists with Persian labels and default alt text, three client colours that can never inject CSS, and template files that a build never changes.

## Options
A. Keep `T` in code and add fields. One file, but the library (data) and the build logic are mixed; a test cannot checksum "the template library" without checksumming the builder.
B. A data file `assets/templates.json` (palette, font, slots, preview layout) read by the builder; layout code stays in build-site.js, one function per template id.
C. One folder per template with its own HTML/CSS files. Cleanest for many templates, but a large refactor of 250 lines of dense code for no new requirement.

## Decision
B. Data only in the file, layout in code; the builder reads the file and never writes anywhere except the output folder. A checksum test over `assets/templates.json` and `assets/backend/**` before and after a build proves REQ-003-03.
- The unknown-name check moves to the start of the run (before content is read): exit code 2, message lists the six ids.
- Client palette (`site.json` key `palette: {primary, accent, background}`): each value must match `^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$`, is normalised to six lowercase hex digits and is the only thing that reaches the CSS; anything else is replaced by the template default (warning on stderr, exit code stays 0). The old `accent` key (Persian hue names, `SAFE_COLOR`) stays for existing sites and goes through the same normalisation.
- Contrast is repaired, not only reported (design.md "Palette"). Derived tokens `--ink`, `--on-primary`, `--on-accent`, `--accent-line` are computed by the builder with the existing `lum()`.
- Values are emitted once as a `:root{...}` custom-property block; the new template orizon uses only variables; the five existing templates keep their constants (the same resolved values) until a later task moves them, so this change does not rewrite their CSS.
Would change if: templates become many or are edited by non-developers (then option C).

## Consequences
- Adding a template = one entry in templates.json plus one layout function; the admin section and the server read the slot list from the build output `registry.json` (the active template only), so they never need the library.
- The library lives in `.agents/skills/site-builder/assets/` which has no owner in ownership.yaml (open ownership issue in design.md).
- Two ways to give an accent (`accent` and `palette.accent`) exist for a while; `palette` wins when both are given.
