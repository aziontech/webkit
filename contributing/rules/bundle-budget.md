---
paths:
  - 'packages/ui/.size-limit*.json'
  - 'packages/ui/scripts/check-*size*.mjs'
  - 'packages/ui/scripts/*-budget*.json'
  - 'packages/ui/scripts/llms-size-baseline.json'
  - 'packages/ui/docs/reviews/size-budgets-v6.md'
  - 'scripts/build-budgets.json'
---

# Rule: bundle budget — every entry has a size limit, tree-shaking stays intact

A design system is imported into every consumer, so its size is the consumer's size. This rule keeps each public entry under a **declared budget** and keeps the package **tree-shakeable**, so a component cannot bloat unnoticed and importing one component cannot drag in the whole catalog.

## The rule

> Each public export path has a **`size-limit` budget**. CI fails when an entry exceeds its budget (a `quality ratchet`: the budget only ratchets down). The **standalone `<name>-root`** and per-sub-component paths stay tree-shakeable: importing the root pulls in nothing else (see [`compound-api.md`](./compound-api.md)).

```jsonc
// packages/ui/.size-limit.json (excerpt — budgets are measured gzip + headroom)
[
  { "name": "button", "path": "src/components/action/button/button.vue", "limit": "2.5 KB" },
  { "name": "table-root", "path": "src/components/data/table/table.vue", "limit": "48 KB" }
]
```

- **Tree-shaking is the reason the `-root` export exists.** The compound path (`./table` → `index.ts`) retains every sub-component via `Object.assign`; the `./table-root` path resolves straight to the root `.vue` so a root-only consumer pulls in nothing else (see [`compound-api.md`](./compound-api.md)). The budget is measured against the tree-shakeable path.
- **No external positioning/animation libs**: the biggest bundle regressions come from `floating-ui` / `gsap` / motion runtimes, which are already forbidden (see [`dependencies.md`](./dependencies.md)). This rule is the backstop that catches a size regression from any source.
- **CSS is budgeted too.** An app's stylesheet holds the Tailwind classes of the Azion UI files it imports: `src/azion-ui.sources.css` lists them (written by the Vite plugin `@aziontech/ui/vite-plugin` or `npx @aziontech/ui css`), and neither `@aziontech/theme` nor `@aziontech/ui/styles` scans the package. `.size-limit-css.json` budgets the gzipped CSS of fixture apps (Button only; a console screen's set of components). A component that grows its classes grows every app that imports it.
- **Budgets ratchet down, never up.** Raising a limit requires a written reason in the PR; the default move when an entry grows is to make it smaller, not to raise the ceiling. The reasons for a release's raises are also kept in the repo, one `Budget-raise:` line per entry: the 6.0 raises are in [`size-budgets-v6.md`](../../packages/ui/docs/reviews/size-budgets-v6.md), and the PR that merges 6.0 into `main` pastes its lines into the PR body.
- **A component branch touches only its own entry.** A new component adds its own `.size-limit.json` entry; a change that grows its own entry puts one `Budget-raise:` line in the PR body. A branch never raises another entry's limit and never edits `size-budgets-v6.md`: when a merge moves another entry over its budget, the integrator settles it on the base with `pnpm sync:base` and records the line there (decision SRC-1). In the branch gate profile (`--profile branch`) the `size` gate only warns.

## Build time and build size

What it costs to build and ship the repository is budgeted the same way as what a consumer downloads. [`scripts/build-budgets.json`](../../scripts/build-budgets.json) holds one `goal` (what was measured) and one `limit` per entry, and **a limit is at most 20% over its goal** (`headroom` 1.2, decision BB-1):

| Entry                                                                                         | Goal (2026-12-16)                                          | Limit                             | Checked by                          |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------- | ----------------------------------- |
| Docs build, whole                                                                             | 32.3 s                                                     | 38.7 s                            | `apps/docs/scripts/build.mjs`       |
| Docs client and server bundles                                                                | 24.5 s                                                     | 29.4 s                            | `apps/docs/scripts/build.mjs`       |
| Docs pages (measured on the GitHub runner)                                                    | 10.2 s (2026-12-22)                                        | 12.2 s                            | `apps/docs/scripts/build.mjs`       |
| Demos build                                                                                   | 13.7 s                                                     | 16.4 s                            | `scripts/timed.mjs`                 |
| The gates side by side, full uncached run (not the browser gate, which runs alone after them) | 192 s                                                      | 230 s                             | `packages/ui/scripts/run-gates.mjs` |
| Docs deploy (reported, the network sets it)                                                   | 528 s                                                      | 633 s                             | `apps/docs/scripts/deploy.mjs`      |
| Docs `dist`                                                                                   | 379.4 MB (2026-12-22), 9,105 files, 502 pages (2026-12-19) | 455.2 MB, 10,926 files, 602 pages | `apps/docs/scripts/check-dist.mjs`  |
| Docs first-paint and full stylesheet                                                          | 57.1 / 188.6 KB gzip                                       | 60 / 226.3 KB gzip                | `apps/docs/scripts/check-dist.mjs`  |
| Docs largest script (the editor's TypeScript worker)                                          | 1,462 KB gzip                                              | 1,754.4 KB gzip                   | `apps/docs/scripts/check-dist.mjs`  |

- **Times are relative to the machine.** Each check first times a fixed reference workload ([`scripts/lib/build-budgets.mjs`](../../scripts/lib/build-budgets.mjs), `calibration.hostMs` on the shared host) and multiplies the limit by that time over `hostMs`, never by less than 1 and never by more than `maxFactor`, like the render budgets of `perf-budgets.json`. A slow or busy machine moves the limit with it; a build fails only when it got slower than the machine.
- **A build over its limit fails.** The docs build writes no build stamp, so `deploy.mjs` will not ship it.
- **Faster is recorded.** When a build gets faster or smaller, lower its goal and limit in the same PR, so the next regression is measured from the new figure.
- **A raise names what grew**, with a `Budget-raise:` line in the PR body and a DECISIONS row, as for the bundle budgets above.

## Markdown page budget

The Markdown an agent reads is budgeted in characters (`String.length`), like a bundle is in bytes (decision LEAN-8). The limits follow the tools agents read with: Claude Code's web-fetch reads about 48,000 characters whole and WebFetch truncates at 100,000; a package page is read offline with `Read` or `cat`, or returned by the MCP into the agent's context.

The generator splits a page at its **target** (decision LEAN-14): every page it writes lands at or under its target, and the limit is the gate's hard ceiling for a page that cannot.

| Page                                                                                                                                       | Target | Limit   |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ------- |
| Package page (`llms/components/`, `llms/blocks/`, `llms/foundations/`, `llms/composables/`, `blocks.md`, `components.md`, the group pages) | 20,000 | 40,000  |
| Package foundation topic page (`llms/foundations/<slug>/<topic>.md`)                                                                       | 20,000 | 40,000  |
| Package `llms/llms.txt`, and the site `/llms.txt` (with its Brand and content section)                                                     | 30,000 | 50,000  |
| Site component or block page (the package page, with the component's examples inlined)                                                     | 40,000 | 48,000  |
| Site split code page (`/components/<name>/examples.md`, `/blocks/<group>/<id>/code.md`, `/blocks/<group>/<id>/code-<n>.md`)                | —      | 100,000 |
| Package split page (`llms/components/<name>/api.md` and `examples.md`, `llms/blocks/<group>/<id>/api.md`)                                  | —      | 100,000 |

- **Split the code, not the guidance.** A block page never inlines code: its files live on `<id>/code.md` (inlined on the site, listed in the package), and past 100,000 characters `code.md` becomes an index of `code-1.md`, `code-2.md`… that each hold whole files. A component moves its examples to `<name>/examples.md` when the package page passes 20,000 or the site page with its examples inlined passes 40,000; the same file then exists in both trees, so the site still mirrors the package.
- **Move reference, keep the standard sections.** Usage, When to use, When not to use, Do, Don't, Common mistakes and Related always stay on the page, and so do the standard sections every page reads the same way: States and Accessibility on a component and a block page, and v-model, Right-to-left, Responsive and Internationalization on a component page (decision LEAN-20). A page those sections push over its target is fixed in its source (a tighter spec or `guidelines.md` that keeps every rule), never by moving them. A package block page over 20,000 moves sections to `<id>/api.md` in this order, stopping when it fits: Data (with Live on API v6, as names), Building blocks (as names), Copy, the Files list (`code.md` lists every file), the Variants summaries (the page keeps their names), Asked as, the rest of Data; each moved section keeps its heading and a link. A package component page over 20,000 moves its examples (above), then the API of its parts, then its own props, events and slots (the page keeps their names and the part imports, and links the rest), then its overview, then Schema mapping, ui options and Assets to `<name>/api.md`, stopping when it fits. A component purpose over 900 characters keeps its lead sentences in the blockquote and the rest as a paragraph after the facts. A foundation page over 20,000 moves its largest H2 sections to `foundations/<slug>/<topic>.md` until it is at most 15,000 (a moved section over 20,000 splits again by H3, and an H3 group over 20,000 by H4); `llms-full.txt` keeps the unsplit text.
- **`llms.txt` stays an index.** It keeps the title, the purpose blockquote (the one place the package version appears), the intro, Foundations and Patterns, and one line per block and component group that names its items and links the index page that carries each item's one-line purpose and Preview mark. A topic is listed once: a pattern that has a foundation page of the same name is the Working steps link on that foundation's line. A pattern links its skill as the package ships it (`../skills/<skill>/SKILL.md`); the site `/llms.txt` links the same file at `/skills/<skill>/SKILL.md`, which the docs site serves.
- **An index page over its target splits per group.** `components.md` or `blocks.md` over 20,000 keeps one section per group with the item names and moves the entries to `components-<group>.md` or `blocks-<group>.md` (a name no component, block or page can take); `llms.txt` links each group page.
- **Shrink the outliers at the source.** Compact the sub-component tables, drop what the lean page leaves out, and move a type dump to a link to its file before splitting the API; a page over 20,000 with at least three H2s opens with an "On this page" list of them, and every page keeps its frontmatter, title, purpose, import and tag-class line in the first 2,000 characters.
- **`llms-full.txt`, `llms-full-site.txt` and `catalog.json` are exempt**: they are bulk dumps, never fetched whole.
- **The baseline only shrinks, and it is empty.** `scripts/llms-size-baseline.json` records each page over its limit with its size; since 2026-12-19 it holds none, and `test/standards/llms-size.test.mjs` keeps it empty. A new page over its limit fails; a recorded page fails when it grows more than 2% past its recorded size; a recorded page now under its limit, or gone, fails until its entry is removed. The gate lists a page over its target as a warning, and that list stays empty: the generator splits there, and `test/llms/llms.test.mjs` fails a generated page over its target.
- **`llms/` is derived**, so the gate only warns on a component or block branch (`--profile branch`) and blocks on the base and in integration (decision SRC-1).

## Hard prohibitions

- Do not add a public export without a `size-limit` entry.
- Do not raise a budget to make a failing check pass without a written justification in the PR.
- Do not justify a raise with a merge alone; name the feature that grew, or shrink the entry.
- Do not raise another entry's budget, or edit `size-budgets-v6.md`, on a component or block branch; that is settled on the base after merge.
- Do not break tree-shaking (e.g. a side-effect at module top level, or importing the compound `index.ts` from the root `.vue`).
- Do not raise a build-time or build-size limit above 1.2 times its goal, or raise a goal without a measurement and a DECISIONS row.
- Do not introduce a dependency to solve a problem CSS + tokens already solve (see [`dependencies.md`](./dependencies.md)).
- Do not let an agent-read Markdown page pass its character limit, or add a page to `llms-size-baseline.json`; split its code or move its reference, never cut its guidance.

## Enforcement

- **`check-size.mjs`** ([`packages/ui/scripts/check-size.mjs`](../../packages/ui/scripts/check-size.mjs)) is the size gate, active as the **Bundle budget** step of the `build` job in [`governance.yml`](../../.github/workflows/governance.yml) and as the `size` gate of `node scripts/run-gates.mjs`, so a local run catches an overage before CI does. The stock `size-limit` presets cannot compile `.vue` source, so the gate builds each budgeted entry itself with Vite + `@vitejs/plugin-vue` (vue externalized, minified) and fails on any entry whose gzipped output exceeds its budget. Entries not yet in `.size-limit.json` remain gated by review. **`check-css-size.mjs`** (same gate and `check:size` step) builds each `.size-limit-css.json` fixture app with the stylesheet `azion-ui init` writes and the Azion UI Vite plugin, and fails when its gzipped CSS exceeds the budget.
- **`check-complete.mjs`** ([`packages/ui/scripts/check-complete.mjs`](../../packages/ui/scripts/check-complete.mjs), the `complete` gate and the `toolkit` job) fails a root component with no `.size-limit.json` entry; today's unbudgeted components are listed in [`complete-baseline.json`](../../packages/ui/scripts/complete-baseline.json), which only shrinks. **`check-size-ratchet.mjs`** (same gate and job) compares every limit with the PR's merge base (on a push the commit it was pushed over, locally the base branch) and fails a raise unless the PR body or `size-budgets-v6.md` has its own line `Budget-raise: <name> <old> → <new> …` whose new limit covers the entry's limit; one line no longer covers every raised entry. A raise whose only reason is a merge ("each side fit its own budget", "the lanes landed together") fails too, for lines in the PR body or under the `## Raises after audit 6` heading of the record: a merge adds no feature, so the line names what grew or the entry shrinks.
- **`package-size.test.mjs`** ([`packages/ui/test/standards/package-size.test.mjs`](../../packages/ui/test/standards/package-size.test.mjs), the `toolkit` tests) runs `npm pack --dry-run` and fails when the package's unpacked or packed size, or an asset folder, exceeds [`package-size-budget.json`](../../packages/ui/scripts/package-size-budget.json) (the generated `types/` and AI bundle are excluded), or when a dev-only file (test, `.figma.ts`, source map, snapshot, fixture) ships. The budget is the measured size plus about 2% (decision F12-PS-2); it ratchets down like every other budget. The block and component pages under `llms/` name the shipped `blocks/` and `examples/` files instead of repeating their code (F12-PS-1); the docs site serves the same pages with the code inline.
- **`sideEffects`** is declared once at the package root (`["**/*.css", "src/styles/katex.js"]`: a stylesheet, and the module that imports the KaTeX stylesheet for the lazy formula renderer) so bundlers can tree-shake (see [`compound-api.md`](./compound-api.md)).
- **[`validate-references.mjs`](../hooks/validate-references.mjs)** blocks any forbidden positioning/animation dependency at write time.
- **Build budgets**: `apps/docs/scripts/build.mjs` fails a docs build over a time limit; `scripts/timed.mjs` wraps the demos build; `run-gates.mjs` fails a full uncached run over `gates-total`, timed until the side-by-side gates end (the browser gate then runs alone and reports its own time); `check-dist.mjs` (`pnpm check:dist`) fails a docs `dist` over a size limit. [`build-budgets.test.mjs`](../../packages/ui/test/standards/build-budgets.test.mjs) (the `toolkit` tests) fails a limit over 1.2 times its goal.

- **Markdown page budget**: [`check-llms-size.mjs`](../../packages/ui/scripts/check-llms-size.mjs) (`check:llms-size`, the derived `llms-size` gate and a step of the `toolkit` job, advisory on a pull request) measures every page of `packages/ui/llms/`, and every site component and block page with its code inlined and the site `/llms.txt` with its Brand and content section, from the library's inline build (`buildLlms(catalog, { inline: true })`, which `apps/docs/test/llms-pages.test.ts` holds byte for byte equal to what the docs plugin serves), and fails against [`llms-size-baseline.json`](../../packages/ui/scripts/llms-size-baseline.json) as above; `--targets` lists the pages over their target, `--prune` trims the baseline on the base. Pinned both ways in [`llms-size.test.mjs`](../../packages/ui/test/standards/llms-size.test.mjs).

## Why this rule exists

`GOVERNANCE_NEXT_STEPS.md` flagged the absence of bundle-size tracking: nothing measured whether a component grew, and nothing verified that importing `<Button>` did not pull in the rest of the catalog. Because the package is consumed as source and leads with a compound (non-tree-shakeable) path, a size regression was invisible until it landed in the consumer. A per-entry budget that only ratchets down turns bundle size into a required check instead of a periodic audit.
