# Docs site as a consumer — proposed definition for ROADMAP 1.6

Status: Proposed definition, waiting for owner approval (OD-1129-17). Not implemented.

Written 2026-12-05 on `run/r4-ai-small`. Research only. No product code changed.

## Purpose

ROADMAP row 1.6 says: "The docs site uses Azion UI exactly as an app does: its own doc
components and a consumer setup." The row says "Detail below (owner, 2026-11-20)", but no detail
paragraph exists in `ROADMAP.md`, and OD-1129-17 says the work starts only after the owner writes
the definition. The closest written intent is DECISIONS `PL-05` (2026-11-20, open): "`DocLayout`
and `DocMarkdown` replace its hand-built shell and Markdown pipeline, Do / Don't becomes
`doc-do-dont` [...] the site is set up with `webkit init` and the Vite plugin and built once in
CI against the packed packages." The root-cause review is
`packages/ui/docs/reviews/docs-site-architecture-2026-11-19.md` (written before the rename from
WebKit to Azion UI; its paths say `packages/webkit`).

This document proposes a definition the owner can approve, change or reject. It lists the facts,
the changes, the risks, a phased plan and the questions only the owner can answer.

## Proposed definition

"The docs site uses Azion UI exactly as an app does" means all of these are true and checked
by a machine:

1. **Resolves through the package.** `apps/docs` gets `@aziontech/ui`, `@aziontech/theme` and
   `@aziontech/icons` only through their `package.json#exports`, as a workspace dependency. No
   Vite alias, `tsconfig` path or `@source` line points into `packages/*`.
2. **Public paths only.** Every runtime import (`src/`, `plugins/`, `vite.config.ts`) is a
   specifier listed in the package's `exports`. No `@aziontech/ui/src/...`, no relative
   `../../packages/...`, no raw `.vue` file from the library's source tree.
3. **Shipped content through the package root.** Files the site reads as data (catalog, llms,
   examples, blocks, `docs/*.md`) are found from the installed package root
   (`@aziontech/ui/package.json`), and only if they are in the package's `files`. Anything else
   it reads from the repository (specs, root skills) is on one short, named allowlist.
4. **Set up by `init`.** Running `npx @aziontech/ui init --dry-run` in `apps/docs` plans nothing
   new, `azion-ui sync --check` reports no drift, and `azion-ui doctor` is clean. Any deviation
   from what `init` writes is listed, with its reason, in `apps/docs/README.md`.
5. **Linted like an app.** `apps/docs` uses the `azion-ui` ESLint `strict` preset, as
   `apps/demos` does, with zero findings.
6. **Doc components come from the library.** The shell, Markdown, code, outline and page parts a
   reader sees are the public `doc-*` components (option B below). A local component may exist,
   as in any app, only if it is built from public exports and does not duplicate a `doc-*`
   component.
7. **Builds from the packed packages.** CI builds a sample of docs routes against the tarballs
   that `pnpm pack` produces, in a clean directory, as `test:consume` does for a bare app.

### Doc components: two options

The phrase "its own doc components" reads two ways.

**Option A — doc components become app code.** Move the 21 `doc-*` components from
`packages/ui/src/components/docs/` into `apps/docs/src/components/` and stop exporting them.

- For: the library gets smaller (22 exports, 22 size budgets, 22 catalog entries, 42 llms files
  and 21 example folders go). The docs site owns its look.
- Against: it is a breaking change to the public API (`check-migrations`, `api-snapshot.json`,
  `MIGRATION_V6.md`). It breaks three in-library users: `ArticleBodySection` and its outline part
  import `DocProse` and `DocTableOfContents`; the blocks `shell/shell-docs` (and its `parts/`) and
  `view/view-template-browser/parts` import 20 different `doc-*` entries. The 2026-11-19 review
  says the `doc-*` set exists "so the same content could render in apps, the Azion docs and the
  site"; option A gives that up. It also contradicts `PL-05`.

**Option B — doc components stay a public `docs` category.** Keep the 21 `doc-*` components in
the library. The docs site renders through them (`DocLayout`, `DocMarkdown`, `DocCodeGroup`,
`DocTableOfContents`...). Missing pieces become new `doc-*` components through `/component-new`
(the review lists seven: `doc-do-dont`, `doc-api-table`, `doc-example`, `doc-block-preview`,
`doc-token-table`, `doc-color-explorer`, `doc-icon-gallery`).

- For: matches `PL-05` and the review. The site becomes the first real user of the `docs`
  category, so bugs show up there first. Other Azion docs sites can use the same parts. No API
  removal.
- Against: the library grows by up to seven components, each with a spec, tests, examples,
  catalog entry and size budget. Migration of the site is large (L).

**Recommendation: option B.** It is what the owner wrote in `PL-05` on the same day as the row,
it removes nothing public, and it makes "its own" mean "Azion UI's own doc components".

### Rules it must pass

| Check                     | Where                                                                             | Fails when                                                                                                                                             |
| ------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Consumer boundary test    | new `apps/docs/test/consumer-boundary.test.ts`, run by `pnpm test:docs`           | a runtime file references `packages/` by path; an `@aziontech/*` specifier is not in that package's `exports`; a repo read is not on the allowlist     |
| ESLint `strict` preset    | `apps/docs/eslint.config.js` (copy of the `apps/demos` setup)                     | any `azion-ui/*` finding, including `no-deep-internal-import` and `no-unknown-import`                                                                  |
| Setup is current          | the same test runs `azion-ui init --dry-run`, `sync --check`, `doctor`            | `init` would write or merge a file, `sync` reports drift, `doctor` reports a problem                                                                   |
| No duplicate of a `doc-*` | the same test                                                                     | `apps/docs/src` contains `innerHTML`/`v-html`, depends on `markdown-it` or `shiki`, or has a local shell, outline or Markdown renderer (option B only) |
| Packed build              | new CI job beside `consumer` in `governance.yml`, reusing `packWorkspace`         | the docs build of a route sample (`DOCS_ROUTES`) fails against the tarballs                                                                            |
| Rule text                 | new `.claude/rules/docs-site.md`, registered in `.claude/hooks/lib/standards.mjs` | n/a: states the definition above and points at the test                                                                                                |

A repo-wide `no-restricted-imports` rule is not enough on its own: most of the leaks are file
system paths in Vite plugins (`plugins/paths.ts`) and CSS `@source` lines, which ESLint does not
see. The test covers those; the lint covers templates and scripts.

## Current state

Facts checked on `run/r4-ai-small` (2026-12-05).

**How `apps/docs` resolves Azion UI.**

- `apps/docs/package.json` depends on `@aziontech/ui`, `@aziontech/theme` and `@aziontech/icons`
  as `workspace:*`. `node_modules/@aziontech/ui` is a symlink to `packages/ui`.
- `vite.config.ts` has one alias (`tailwindcss` to its CSS file) and no alias into
  `packages/ui/src`. `ssr.noExternal` lists the three packages, which is required because they
  ship `.vue` source.
- `tsconfig.json` has 10 `paths`, all for `virtual:docs-*` type files. None point into
  `packages/`.
- `packages/ui/package.json#exports` has 926 entries; 922 point at `./src/...` and 1 at a `dist`
  file. The package ships source, so "built package" and "workspace exports" resolve the same
  files today. There is no source alias to remove.
- 142 import lines in `apps/docs` use 68 distinct `@aziontech/ui/*` specifiers;
  every one is in `exports`.

**Where it goes around the package.**

- 30 relative path references into `packages/` across `apps/docs`:
  - `src/` (runtime): 9. `styles/full-utilities.css` (3 `@source` lines to `blocks`, `examples`,
    `catalog.json`), `styles/docs-utilities.css` (1), `lib/markdown-loaders.ts` (4 `?markdown`
    imports of `packages/ui/README.md` and three `docs/*.md`), and
    `components/foundation-demo.vue`, which imports the raw block
    `../../../../packages/ui/blocks/auth/auth-sign-in/auth-sign-in.vue`.
  - `plugins/` (build): 2 in `content.ts`, both into `packages/theme/src/tokens/`
    (`contrast-pairs.js`, `token-purpose.js`), which `@aziontech/theme` does not export.
  - `scripts/`: 4 (`build-logo-files.mjs` reads `packages/ui/src/svg/azion`; `check-lighthouse.mjs`
    and `test-smoke.mjs` read `packages/ui/src/test/a11y-*.json`).
  - `test/`: 15, including library internals such as
    `sidebar-menu/lib/menu-shape.ts` and `overlay/command/command-match.ts`.
- `plugins/paths.ts` builds every content path from the repository root: `REPO` (16 uses),
  `AZION_UI` (24), `THEME` (5), `CATALOG` (10), `LLMS` (9), `SPECS` (3), `SKILLS` (3). `SPECS`
  points at the root `.specs/` (272 files), which is not in the package's `files`.
- 10 virtual modules plus 3 prefixed ones (`virtual:docs-component:`, `virtual:docs-examples:`,
  `virtual:docs-block-files:`) in `plugins/docs-plugin.ts`. The example and block loaders
  `import()` 1,241 example `.vue` files and 928 block `.vue` files (79 blocks) by absolute path.
  `examples` and `blocks` are in `files` but have no entry in `exports`.

**Doc components.**

- Library: 21 folders in `packages/ui/src/components/docs/` (22 exports including
  `doc-steps-root`), all public, catalog category `docs` (22 entries), 22 entries in
  `.size-limit.json` (`doc-layout` 85.5 KB, `doc-markdown` 45 KB), 21 example folders, 42 files
  in `llms/components/`.
- The docs site uses 7 of them: `doc-page-header` (14 imports), `doc-prose` (6), `doc-card` (3),
  `doc-card-group` (3), `doc-agent-card`, `doc-hero`, `doc-table-of-contents` (1 each). It does
  not use `DocLayout` or `DocMarkdown`.
- Non-docs users: `ArticleBodySection` (2 files, relative imports inside the library) and the
  blocks `shell/shell-docs` and `view/view-template-browser` (9 files, 20 distinct `doc-*`
  entries). `apps/demos` uses none.
- The site's own components: 38 `.vue` files in `apps/docs/src/components/` (plus 34 route files
  in `src/pages/`). Several duplicate library parts: `docs-shell.vue`, `side-nav.vue`,
  `search-command.vue` (vs `DocLayout`), `table-of-contents.vue` (vs `DocTableOfContents`),
  `markdown-parts.vue` and `raw-html.vue` (vs `DocMarkdown`), `code-view.vue` (vs `CodeBlock` /
  `DocCodeGroup`). `innerHTML`/`v-html` appears in 2 files (4 uses). The app still depends on
  `markdown-it` and `shiki`. `styles/main.css` is 85 lines, most of it Shiki styling.

**Setup: a real app vs the docs site.**

`npx @aziontech/ui init` (`packages/ui/src/cli/commands/init.js`, plan in `cli/plan.js`
`planInit`) does, for a fresh app: add dependencies (`init/deps.js`); write `src/azion-ui.css`
(theme, fonts, `@aziontech/ui/styles`, `./azion-ui.sources.css`, `init/styles.js`); add
`azionUi()` from `@aziontech/ui/vite-plugin` to the Vite config; write `eslint.config.mjs` with
the `azion-ui` preset, `.stylelintrc.json`, `.stylelintignore`, `.prettierrc.json`
(`init/configs.js`); write `.mcp.json` (`init/mcp.js`); set up git hooks; run `sync`, which writes
the AGENTS.md block and the agent rules; patch `src/main.ts` with `import './azion-ui.css'` and
`import '@aziontech/icons'`. `GUIDELINES.md` adds one `ConfigProvider` at the app root.
`packages/ui/scripts/test-consume.mjs` checks this on a packed, bare app in CI (`governance.yml`
job `consumer`).

| Piece                  | Fresh app after `init`                      | `apps/demos`    | `apps/docs` today                                                                        |
| ---------------------- | ------------------------------------------- | --------------- | ---------------------------------------------------------------------------------------- |
| Style entry            | `src/azion-ui.css` + `azion-ui.sources.css` | same            | imports in `main.ts` and `styles/main.css`, `styles/all` plus `@source` into `packages/` |
| Vite plugin            | `azionUi()`                                 | yes             | no; own `tailwindPerSheet()` (R1-JMEM-1, build memory)                                   |
| ESLint                 | `azion-ui` preset                           | `strict` preset | root config only: 2 `azion-ui` rules                                                     |
| Stylelint, `.mcp.json` | written                                     | present         | absent                                                                                   |
| AGENTS.md block (sync) | written                                     | via repo        | absent                                                                                   |
| `ConfigProvider`       | at the root                                 | yes             | yes (`app.vue`; also in 2 local components)                                              |
| Built from tarballs    | yes (`test:consume`)                        | no              | no (`build:docs` uses the workspace)                                                     |

Running the `strict` preset on `apps/docs/src` in report-only mode today gives 59 findings in 31
of 111 files: `no-style-override` 29, `require-authoring-standards` 21, `no-unowned-element` 3,
`prefer-tree-shakeable-root` 2, `no-link-in-sentence` 2, `no-physical-direction` 1,
`require-composable-scope-cleanup` 1.

**Other consumers.** `apps/demos` is the model: `init` setup, `strict` lint, blocks copied with
`azion-ui add` and tracked in `azion-ui.blocks.json`. `apps/visual` has no `@aziontech/*`
dependency; it drives the built docs and demos with Playwright. `test-consume.mjs` packs theme,
icons and ui, installs them in a temp app, runs `init --yes` and builds.

## Changes

Sizes: S is up to 5 files, M up to 20, L more than 20 or a new component.

| #   | Change                                                                                                                                                                                        | Size             | Risk                                                         | Checked by                                                                   |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| 1   | Boundary test in report-only mode, with today's counts as a ceiling that only goes down; rule file `docs-site.md`                                                                             | S (3 files)      | Low                                                          | `pnpm test:docs`                                                             |
| 2   | `strict` ESLint preset in `apps/docs/eslint.config.js`; fix the 59 findings                                                                                                                   | M (about 32)     | Low to medium: `no-style-override` fixes can move pixels     | `pnpm --filter @aziontech/ui-docs lint`; visual suite on touched pages       |
| 3   | Remove the 9 runtime path references: `foundation-demo.vue` shows the block through an example or a copied block; `markdown-loaders.ts` and the `@source` lines resolve from the package root | S (4 files)      | Low                                                          | boundary test (runtime count 0)                                              |
| 4   | `plugins/paths.ts` finds `AZION_UI`, `THEME`, `CATALOG`, `LLMS` from the installed package (`import.meta.resolve('@aziontech/ui/package.json')`); `SPECS` and `SKILLS` go on the allowlist    | M (5 files)      | Medium: watch files and HMR of catalog and examples          | boundary test; `pnpm test:docs`; dev server edit of an example still reloads |
| 5   | `@aziontech/theme` exports `./contrast-pairs` and `./token-purpose` (or the catalog carries the data); `content.ts` imports them by name                                                      | S (3 files)      | Low: new public theme entries need a changelog line          | theme `check:package-lint`; boundary test                                    |
| 6   | Run `init` in `apps/docs`: style entry, `.mcp.json`, stylelint, AGENTS block; keep `styles/all` and `tailwindPerSheet()` as written deviations                                                | M (about 8)      | Medium: CSS order and the per-sheet Tailwind setup           | `init --dry-run` plans nothing; `sync --check`; `doctor`; smoke test         |
| 7   | Shell: `DocLayout` replaces `docs-shell`, `side-nav`, `search-command`, `table-of-contents`                                                                                                   | L (about 25)     | High: every page's baseline, route focus, search, skip link  | smoke test (hydration), visual suite, `test:shell`                           |
| 8   | Markdown and code: `DocMarkdown` and `CodeBlock`/`DocCodeGroup` replace `markdown-parts`, `raw-html`, `code-view`, the markdown-it and Shiki code; parity items in `DocMarkdown` first        | L (about 30)     | High: SSR parity, page weight, Do/Don't pairs (B28, RV-F-3)  | `doc-markdown.test.ts` parity tests; `check:docs-markdown`; size gate        |
| 9   | New `doc-*` components for what is still local (up to seven, per the 2026-11-19 review), each through `/component-new`                                                                        | L (7 × about 10) | Medium: API surface grows, budgets and catalog entries added | standard component gates; boundary test (no duplicate)                       |
| 10  | CI job: build a route sample of the docs against the packed tarballs                                                                                                                          | M (3 files)      | Medium: CI time and memory                                   | the job itself; heap budget                                                  |

Changes 7 to 9 are the option B work. Under option A they are replaced by one L change: move 21
components, their tests and examples into `apps/docs`, remove 22 exports, catalog entries, size
budgets and llms files, rewrite `ArticleBodySection` and two blocks, and record the removal in
the migration map.

## Risks

- **Dev server speed.** No alias exists, so removing one changes nothing. The package already
  resolves to source through the workspace symlink, so HMR on a library file stays as fast as
  today. Choosing a built (`dist`) package instead would make every library edit wait for a
  rebuild; this proposal does not choose that.
- **Docs build memory.** DECISIONS run R1 lane J-mem: the build runs with
  `--max-old-space-size=4096`, fails above a 3,000 MB live heap (`HEAP_BUDGET_MB`), measured
  1,727 MB, and relies on `tailwindPerSheet()` instead of the stock Tailwind plugin. Adopting
  init's `azionUi()` plugin or the stock Tailwind plugin for the build would undo that, so change
  6 keeps the per-sheet plugin. The packed-build job (change 10) installs real copies instead of
  symlinks; it builds a route sample through `DOCS_ROUTES` to stay well under the budget.
- **Virtual modules.** The loaders import examples and blocks by absolute path and register
  watch files. Resolving from the package root returns the same real path in the workspace (Vite
  follows symlinks), but a mistake breaks HMR silently. Change 4 needs a test that the resolved
  root equals `packages/ui` in the workspace.
- **SSR and prerender.** `ssr.noExternal` must keep the three packages. `DocLayout` and
  `DocMarkdown` must render the same on server and client; the smoke test already fails on
  hydration errors. The SSG ran out of heap once from a `Table` observer leak (M2.10 row 50), so
  measure the heap after changes 7 and 8.
- **Bundle budgets.** 22 `doc-*` entries are in `.size-limit.json`. `doc-layout` (85.5 KB) and
  `doc-markdown` (45 KB) become the docs site's critical path under option B; pages will ship the
  Markdown source and parser instead of pre-rendered HTML. `check:docs:editor-chunks` must still
  pass (A5-R5a). If page weight grows, pre-parse Markdown at build time.
- **llms and catalog.** 22 catalog entries and 42 `llms/components` files list the `doc-*`
  components; new ones under option B add entries; option A removes them and is a breaking change.
  The docs nav and search are built from the catalog, so both options touch `build-llms` output.
- **Visual baselines.** Changes 2, 7 and 8 change most docs page baselines. Use
  `apps/visual/scripts/compare-builds.mjs` to prove "no pixel change" where it is promised.

## Phased plan

Each phase is one or more PRs that can merge on their own.

- **Phase 0 — gate, report-only.** Change 1, plus the `strict` preset at `warn` in a separate
  report. Done when `pnpm test:docs` prints the boundary counts (9 runtime path references, 2
  plugin theme imports, 59 lint findings) and fails only if a count grows.
- **Phase 1 — app hygiene.** Changes 2 and 3. Done when lint runs the `strict` preset at error
  with zero findings and the runtime path count is 0.
- **Phase 2 — package root, not repo path.** Changes 4 and 5. Done when `src/`, `plugins/` and
  `vite.config.ts` hold no `packages/` path and every repo read is on the allowlist.
- **Phase 3 — consumer setup.** Change 6. Done when `init --dry-run`, `sync --check` and
  `doctor` are clean in `apps/docs` and the deviations are listed in its README.
- **Phase 4 — doc components (option B).** 4a shell (change 7), 4b Markdown and code (change 8),
  4c new `doc-*` components (change 9), in that order. Done when `markdown-it` and `shiki` are
  gone from `apps/docs/package.json`, no file uses `innerHTML`/`v-html`, and no local component
  duplicates a `doc-*` one.
- **Phase 5 — packed build.** Change 10. Done when the CI job builds the route sample from the
  tarballs and is listed for the required checks. The boundary test leaves report-only mode.

Phases 0 to 3 are small and fit before 1.5 (the visual review). Phase 4 is most of the work.

## Open questions for the owner

1. **Which reading of "its own doc components"?** Recommended: option B, the library's own
   `doc-*` components, as in `PL-05`.
2. **May the docs site keep local components?** The 2026-11-19 review says no `components/`
   folder at all. Recommended: allow them, as any app may, if they use only public exports, pass
   the `strict` preset and do not duplicate a `doc-*` component.
3. **Workspace source or built package?** Recommended: workspace `exports` (the package ships
   source; 922 of 926 entries point at `src`), plus the packed-build job for the published shape.
4. **Do `apps/docs/test/` and `apps/docs/scripts/` fall under the rule?** They hold 19 of the 30
   path references. Recommended: no; they are repository tooling. The rule covers `src/`,
   `plugins/` and `vite.config.ts`.
5. **Examples and blocks: content or API?** Recommended: content read from the installed package
   root (they are in `files`), with no new `./examples/*` or `./blocks/*` export. Copying 79
   blocks with `azion-ui add`, as the demos do, does not fit a site that shows the canonical
   source.
6. **Content outside the package (`.specs/`, root `skills/`, theme token data).** Recommended:
   theme data gets public exports (change 5); `.specs/` and `skills/` stay on a named allowlist
   as site content, and the packed-build job reads them from the checkout.
7. **Is the `DocLayout`/`DocMarkdown` move part of 1.6 or its own row?** Recommended: part of
   1.6 as phase 4, because `PL-05` names it; phases 0 to 3 can close first.
8. **Keep `styles/all` and `tailwindPerSheet()` instead of init's sources file and Vite plugin?**
   Recommended: yes, as written deviations. The site shows every component (A5-F18-5), and the
   per-sheet plugin is what keeps the build under its heap budget (R1-JMEM-1). `init` already
   accepts `styles/all` as a valid style entry.
9. **How often does the packed build run?** Recommended: on every PR that touches `packages/*`
   or `apps/docs`, with about 20 routes (home, one page of each type, one frame of each kind); the
   full build stays in the existing site job.
