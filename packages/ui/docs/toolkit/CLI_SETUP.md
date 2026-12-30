# Azion UI CLI: set up an app and keep it current

What `init` and `sync` write, their options, Nuxt and the contract between Azion UI and an app. Read it when
you set up an app, change its options or update its agent files. The other commands are in
[`CLI.md`](./CLI.md).

## What `init` does

The plan is computed by reading your project first, then applied without ever clobbering your files — each step either writes something absent, merges/appends behind a marker, patches once behind an idempotency check, or just advises.

On a TTY (and without `--yes`), `init` first asks about the optional pieces — install the icon font? wire the entry imports automatically? — one Y/n question each, and what the project builds when that is not set yet. Piped/CI runs never prompt: they take the defaults (everything on) minus any `--no-*` flag.

1. **Dependencies** recorded in `package.json` — `@aziontech/ui`, `@aziontech/theme`, `@aziontech/icons` (unless `--no-icons`), plus dev tooling peers (`eslint`, `stylelint`, `vue-eslint-parser`, `@typescript-eslint/parser`, `postcss-html`, `postcss-scss`, and `husky` in a git repository). A dependency you already declare (in `dependencies` or `devDependencies`) is compared by semver: one at a compatible or newer range (`eslint@^9` or `^10`, `tailwindcss@^4.9.0`, `workspace:*`) is kept and printed as `kept`; only one older than Azion UI needs (`tailwindcss@^3`) is raised, printed with the version it replaced. `init` never downgrades. The ESLint plugin and Stylelint config ship inside `@aziontech/ui` (subpaths); the MCP server is its own package, `@aziontech/ui-mcp`, which the `.mcp.json` entry runs through `npx`, so nothing else is added to `package.json`. It does not run an install — do that with your package manager.
2. **`eslint.config.mjs`** (flat, ESM) wiring the Azion UI preset — or a merge snippet if an ESLint config already exists. It starts with a global `ignores` for build output (`node_modules/`, `dist/`, `dist-ssr/`, `coverage/`, `.vite/`, `.nuxt/`, `.output/`, `.next/`, `.svelte-kit/`, `storybook-static/`), so `eslint .` and `report` never lint the compiled bundle, and it turns `azion-ui/require-authoring-standards` off for root tool configs (`*.config.{js,cjs,mjs,ts,cts,mts}`): the comment and construction standards govern your app code, not the `vite.config.ts` a scaffolder wrote. A fresh project lints clean.
3. **`.stylelintrc.json`** extending the Azion UI config, with the `.vue` / `.scss` custom syntaxes wired — or a merge snippet if a Stylelint config already exists — and **`.stylelintignore`** with the same build-output folders (advised, not overwritten, when you already have one).
   Next to it, **`.prettierrc.json`**: the options the copied blocks are formatted with (`semi: false`, `singleQuote`, `printWidth: 100`, `trailingComma: "none"`, `singleAttributePerLine`, `vueIndentScriptAndStyle`), so a format run does not restyle every block you `add`. Written only when the app has no Prettier config (no `.prettierrc*`, `prettier.config.*` or `prettier` key in `package.json`); otherwise `init` prints the options and keeps yours.
4. **`src/azion-ui.css`** — the one CSS entry: `@import '@aziontech/theme'` (tokens + Tailwind v4 + fonts) and `@import '@aziontech/ui/styles'`, which registers Azion UI's source with Tailwind so its component classes compile. Both resolve by package name — no `../node_modules` path in your CSS (the `@source` ships inside the package and resolves relative to it, so hoisting/workspace layouts can't break it).
5. **`.mcp.json`** — the `azion-ui` MCP server (`npx -y @aziontech/ui-mcp@^<major>`, the major of the installed Azion UI, since every Azion UI package shares one version) merged in (other servers untouched); a v5 entry that still runs the removed `azion-ui-mcp` bin of `@aziontech/ui`, or an unpinned `@aziontech/ui-mcp`, is pointed at the pinned range.
6. **`prepare` script + `.husky/pre-commit`** — lint on commit, added only in a git repository (or where `.husky/pre-commit` already exists). Outside one, `init` adds no hook at all (no `husky` dependency, no `prepare`, no `.husky/`) and prints one line: after `git init`, run `init` again to add it. The hook lints the app source only, so a build never breaks the next commit: `src/` in a Vite app (`npx eslint src`, `npx stylelint "src/**/*.{css,scss,vue}" --allow-empty-input`), the `srcDir` in a Nuxt app (`app/`, the folder the config names, or the project root as `npx eslint .` and `"./**/*.{css,scss,vue}"`, where the ESLint `ignores` and `.stylelintignore` keep `.nuxt/` and `.output/` out). A hook an older `init` wrote (the whole tree, or `src/` in a Nuxt app) is rewritten in place to the app's folder, keeping your own lines. Activation depends on git:
   - **a git repository with husky installed** — `init` runs husky itself (`core.hooksPath = .husky/_`);
   - **a git repository, husky not installed yet** — the install runs `prepare` (husky), which activates the hooks;
   - **a `.husky/pre-commit` you kept, outside a git repository** — `init` says husky cannot activate it until `git init` and `npx husky`;
   - **a project below the git root** (a monorepo package) — `init` prints the `"prepare": "cd <root> && husky <path>/.husky"` form husky needs there.

   `init` also lists any stylesheet under `src/` with raw colours (hex, `rgb()`, `hsl()` — a starter template's `style.css` usually has them): the hook's stylelint rejects them, so replace them with tokens or delete the starter stylesheet before the first commit.

7. **Agent files in `.agents/`** — the `rules/*.md` templates for what the project builds ([app type](#app-type-which-rules-are-copied)), every `agents/*.md` template and the whole folder of every skill (its `SKILL.md` and every Markdown file beside it, such as `references/<topic>.md`), derived from the templates directory itself so a new template or reference file ships automatically (a non-Markdown file in a skill folder is not shipped), copied via the same policy as `sync` (see below): on a fresh project every file is missing, so `init` copies each of them — each stamped with a provenance marker so a later `sync` can tell a pristine copy from one you have edited.
   `.agents/` is the one real copy, read by any coding agent (Codex, Cursor, Copilot, Gemini CLI, Claude Code). When the project uses Claude Code (it has `.claude/` or `CLAUDE.md`), or with `--claude`, `init` also writes the **Claude Code adapter**: a short pointer file in `.claude/skills/<name>/SKILL.md` and `.claude/agents/<name>.md` for each skill and agent (a skill's reference files stay in `.agents/` only; the skill names them by their path beside `SKILL.md`) (the same frontmatter, and a body that says to read the `.agents/` file), plus a fenced `@AGENTS.md` import in `CLAUDE.md`. Rules are not copied to `.claude/`; `AGENTS.md` points at `.agents/rules/`.
8. **`AGENTS.md` block** — kept in a fenced block (`<!-- @aziontech/ui:start -->` … `<!-- @aziontech/ui:end -->`) that is replaced in place on every `init` run, so template updates reach a project that already ran `init` once. A pre-fence legacy marker (`<!-- @aziontech/ui -->`) from an older `init` is migrated into the fence automatically; a fragment duplicated at more than one position (however it got that way) is repaired down to a single fenced block.
9. **CSS scan list** — `src/azion-ui.sources.css`, one `@source` per Azion UI file the app imports (the components plus what they import), so the app's stylesheet holds only their classes; `src/azion-ui.css` imports it. An existing `vite.config` gets `azionUi()` from `@aziontech/ui/vite-plugin`, which rewrites the list on every dev start, build and import change (a changed file is read again once it settles, so a half-written file never shrinks the list); with no Vite config, `init` says to run `npx @aziontech/ui css` after changing imports. An `index.html` whose `<html>` has no `lang`, or an empty one (create-vue writes `lang=""`), gets `lang="en"`, since `check --url` fails a page without it; a language the app set is kept.
10. **CI workflow** — `.github/workflows/azion-ui.yml`, so every pull request runs the checks a screen needs before it is done: `azion-ui check --strict`, the type check (the app's `type-check` script when it has one, since `vue-tsc --noEmit` checks nothing under a create-vue root `tsconfig.json` that only lists references; else `vue-tsc --noEmit` in TypeScript apps) and the build (when `package.json` has a `build` script), with the app's own package manager (the `packageManager` field, else the lockfile, else npm) and its Node version (`.nvmrc` or `.node-version`, else 24). An existing file is never overwritten (`KEEP`); an app below the repository root gets a note to add the checks to the root workflow instead, since GitHub runs only the root's workflows. `--no-ci` skips it.
11. **Entry wiring** — `import './azion-ui.css'` and `import '@aziontech/icons'` prepended once to `src/main.*`; skipped when already imported, `--no-entry` prints the imports instead of editing the file. The starter stylesheet of a `create-vite` app (`src/style.css`, `import './style.css'`) or a `create-vue` app (`src/assets/main.css` + `base.css`, `import './assets/main.css'`) is removed when it is byte-for-byte the template's, and its import line becomes `import './azion-ui.css'`: its global rules (body margin and colours, `#app` width) fight the theme. A starter you edited, or one another file imports (a Cypress support file), is left in place with a note.

Feature-scoped setup is deliberately **not** part of `init`. A component that needs one-time app wiring (e.g. toast: `.use(ToastPlugin)` on `createApp()` — the plugin mounts the region automatically) declares it in its catalog entry's `setup` field, surfaced by the MCP's `get_component` / `get_best_practices` — so it is wired **just-in-time at first use**, by you or your AI, instead of preloading unused code for everyone. `doctor` backstops it mechanically (see below).

## `init` options

| Flag                | Effect                                                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `--dry-run`         | Print the plan; write nothing.                                                                                                                |
| `--strict`          | Strict ESLint preset (default): every rule is an error except the heuristics, which warn.                                                     |
| `--recommended`     | Recommended preset: the same levels, without `no-unowned-element`.                                                                            |
| `-y`, `--yes`       | Accept every default; never prompt (CI / scripted runs).                                                                                      |
| `--no-icons`        | Skip `@aziontech/icons` (the icon font) and its entry import.                                                                                 |
| `--no-entry`        | Do not edit `src/main.*`; print the imports to add instead.                                                                                   |
| `--no-ci`           | Do not write `.github/workflows/azion-ui.yml`.                                                                                                |
| `--claude`          | Also write the Claude Code adapter (`.claude/` pointers, `CLAUDE.md`). Written anyway when the project already has `.claude/` or `CLAUDE.md`. |
| `--surface <types>` | What the project builds: `app`, `site`, `docs`, several with commas, or `all`. See [app type](#app-type-which-rules-are-copied).              |
| `-h`, `--help`      | Show the help.                                                                                                                                |

Unknown flags are rejected (so a typo'd `--dryrun` never becomes a real write run).

### App type: which rules are copied

Each rule names the kinds of app it serves in its frontmatter (`surfaces: [app, docs]`), with the words
of `create --template` and the catalog's `surface`:

| Type   | The project builds                                   | Rules it does not need                                                                              |
| ------ | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `app`  | a console, a sign-in, any product with its own state | `azion-ui-sections`, `azion-ui-site-pages`                                                          |
| `site` | a marketing site                                     | `azion-ui-api-data`, `azion-ui-generative-ready`, `azion-ui-keyboard`, `azion-ui-navigation-levels` |
| `docs` | a documentation site                                 | `azion-ui-api-data`, `azion-ui-sections`, `azion-ui-site-pages`                                     |

Every other rule serves all three. A project can be several: it gets the rules of each. Skills and
agents are always copied whole. A rule that is not copied stays in
`node_modules/@aziontech/ui/rules/`, and the `AGENTS.md` block says so.

Where the type comes from, first match wins:

1. `--surface` on `init` or `sync`; `create` sets it from `--template`.
2. `.agents/azion-ui.json`, where the last choice is kept. Commit it with the other agent files.
3. A question, when `init` runs in a terminal. It suggests the type of the layouts the app imports
   (`ConsoleLayout`, `SiteLayout`, `DocLayout`).
4. Otherwise every rule is copied, and `init`, `sync` and `doctor` say that no type is set.

```bash
npx @aziontech/ui sync --surface app,docs   # change the type later
```

Changing the type copies the rules it now needs and deletes the ones it no longer needs. A rule you
edited is never deleted.

## `sync` — reconcile the agent files and the `AGENTS.md` block

```bash
npx @aziontech/ui sync [--check] [--dry-run] [--force] [--json] [--claude] [--surface <types>]
```

`init` copies the agent files once, skip-if-exists — an upstream update to a rule/skill/agent never reaches a project that already ran `init`, and there is no way to tell a pristine copy from one you edited on purpose. `sync` fixes both: every file `init`/`sync` writes into `.agents/` (and each `.claude/` pointer) carries one inert HTML-comment **provenance marker** —

```
<!-- azion-ui-sync source=rules/azion-ui-imports.md version=5.0.0 sha256=2751a3a2f303ad21 -->
```

— placed on line 1 for a file with no frontmatter, or as the first line after the closing `---` of a YAML frontmatter block (skills/agents), so it is never mistaken for a frontmatter key. `sha256` is the first 16 hex chars of a hash of the file's own body (the marker line removed, `\r\n` normalized to `\n`). It's an HTML comment specifically because that is inert in rendered Markdown, adds no YAML key for an agent tool to validate, and works identically whether or not the file has frontmatter.

Comparing that hash to a freshly computed one is how `sync` classifies every bundle file, and the same policy decides what it does about each:

| State                 | Meaning                                                                                               | Action (default)                                      | Action (`--force`)      |
| --------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------- |
| `missing`             | not present in the project yet                                                                        | **COPY** (write, stamped)                             | same                    |
| `current`             | marker present, body unchanged since stamped, template unchanged since                                | nothing                                               | same                    |
| `stale`               | marker present, body unchanged since stamped, but the **template** has since changed                  | **UPDATE** (rewrite, stamped)                         | same                    |
| `modified`            | marker present, but the body no longer matches its own marker hash (you edited it)                    | **SKIP** (left alone, reported)                       | **STAMP** (overwritten) |
| `unstamped-identical` | no marker, but the body is byte-identical to the template (a pre-`sync` copy)                         | **STAMP** (marker added, content otherwise unchanged) | same                    |
| `unstamped-different` | no marker, and the body differs from the template                                                     | **SKIP** (left alone, reported)                       | **STAMP** (overwritten) |
| `retired`             | an `azion-ui-*` file with a marker, unedited, that Azion UI no longer ships                           | **DELETE**                                            | same                    |
| `unused`              | an unedited rule for a kind of app this project is not ([app type](#app-type-which-rules-are-copied)) | **DELETE**                                            | same                    |
| `orphan`              | an edited file that Azion UI no longer ships                                                          | **ORPHAN** (reported only)                            | same, **never deleted** |
| `kept`                | an edited rule for a kind of app this project is not                                                  | **KEEP** (reported only)                              | same, **never deleted** |

The `AGENTS.md` block (and, with the Claude Code adapter, the `CLAUDE.md` import) is tracked separately (it isn't one file among many; it's the one fenced block `init` already replaces wholesale — see above), with its own three drift states — `missing`, `legacy` (a pre-fence marker that needs migrating), `stale` (the fence exists but its body no longer matches the current template) — each printed as **FENCE**; `current` prints nothing.

**`drift`** — the condition `--check`'s exit code reports — is true when anything is `missing`, `stale`, `retired`, `unused` or `orphan`, or a fenced block is anything but `current`. A `modified` or `kept` file is **not** drift: it is a deliberate local edit, reported so you know about it, never touched without `--force`.

If a marker's `sha256` is hand-edited while the body stays pristine, the recomputed body hash no longer matches the (tampered) marker hash, so the file classifies as `modified` — indistinguishable from, and treated the same as, a genuine local edit. That's deliberate: there's no way to tell "the body changed" from "the marker changed" from content alone, and `modified` is the safe side to err on — sync never overwrites either without `--force`.

### Flags

| Flag                | Effect                                                                                               |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| `--check`           | Apply nothing. Print the state table. **Exit 1 if `drift`, else exit 0.** The CI gate.               |
| `--dry-run`         | Apply nothing. Print what would happen. Always exits 0 (unless an internal error — exit 2).          |
| `--force`           | Also overwrite `modified` / `unstamped-different` files with the current stamped template.           |
| `--surface <types>` | Change what the project builds, then reconcile. See [app type](#app-type-which-rules-are-copied).    |
| `--json`            | Print `{ drift, surfaces, fragment, entries: [{ rel, path, state, action }] }` instead of the table. |
| `--claude`          | Also write the Claude Code adapter (written anyway when `.claude/` or `CLAUDE.md` exists).           |

Exit codes: **0** nothing to do / applied successfully; **1** only from `--check` when `drift` is true; **2** an internal error (e.g. a malformed file it could not read) — the state table is not to be trusted if you see this.

Sample output (default run, applying):

```
@aziontech/ui sync
project: /path/to/app
rules for: app

COPY   .agents/rules/azion-ui-strings.md (missing)
UPDATE .agents/rules/azion-ui-imports.md (stale)
SKIP   .agents/rules/azion-ui-styling.md (modified)
DELETE .agents/rules/azion-ui-props.md (retired) — Azion UI no longer ships it
FENCE  AGENTS.md (fragment stale)

4 action(s), 40 current, fragment stale, drift: yes
```

`sync` touches only `.agents/{rules,skills,agents}`, `AGENTS.md` and, with the Claude Code adapter, `.claude/{skills,agents}` and `CLAUDE.md` — never `.husky`, `.mcp.json`, `package.json`, or anything else `init` wired.

Consumers are expected to keep their `.agents/` files (and `.claude/` pointers) **committed**, and to run `sync --check` in CI (it is read-only and exits non-zero on drift) so an upstream Azion UI update is caught instead of silently going stale.

## Nuxt

The CLI and the `AGENTS.md` block describe a Vite single-page app: `src/main.*`, `src/App.vue`,
`src/azion-ui.css`, `vite.config` and a router file. A Nuxt app meets the same contract in other
files. `<src>` is the app's `srcDir` (`app/` in Nuxt 4, the project root in Nuxt 3).

| Vite SPA                                              | Nuxt                                                                                                                                                                        |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/App.vue` around `RouterView`                     | `<src>/app.vue` with `ConfigProvider` around `<NuxtLayout><NuxtPage /></NuxtLayout>`; `<src>/layouts/default.vue` holds the console layout and renders `<slot />`           |
| A route outside the layout (a create flow, sign in)   | one layout per shell (`layouts/create.vue` with `top-bar/top-bar-creation`, `layouts/auth.vue`), each with its own bar and `<main>`; `definePageMeta({ layout: 'create' })` |
| A catch-all route and an error boundary               | `<src>/error.vue` rendering `state/state-error-page` from `error.statusCode`. It replaces `app.vue`, so it mounts `ConfigProvider` and `<NuxtLayout>` itself                |
| `src/main.*`: `.use(ToastPlugin)`, `@aziontech/icons` | a plugin in `<src>/plugins/`: `nuxtApp.vueApp.use(ToastPlugin)` and `import '@aziontech/icons'`                                                                             |
| `import './azion-ui.css'` at the entry                | `css: ['~/azion-ui.css']` in `nuxt.config`, the file in `<src>`                                                                                                             |
| `azionUi()` in `vite.config`                          | `vite: { plugins: [tailwindcss(), azionUi()], ssr: { noExternal: ['@aziontech/ui'] } }` in `nuxt.config`; the plugin writes `<src>/azion-ui.sources.css`                    |
| `add` into the views folder, plus a route entry       | `add <block-id>` copies into `<src>/views`, outside `pages/`; the file under `pages/` is the routed page that feeds the block, and there is no route entry to add           |
| `<html lang>` and `data-theme` in `index.html`        | `app.head.htmlAttrs` in `nuxt.config`, or `useHead({ htmlAttrs: { lang } })` when the locale can change                                                                     |
| Focus on the `h1` or the first field after navigation | one handler for every route (a plugin on the `page:finish` hook, or the layout), not an `onMounted` in each page                                                            |

<!-- snippet: partial -->

```ts
import tailwindcss from '@tailwindcss/vite'
import azionUi from '@aziontech/ui/vite-plugin'

export default defineNuxtConfig({
  css: ['~/azion-ui.css'],
  app: { head: { htmlAttrs: { lang: 'en' } } },
  vite: {
    plugins: [tailwindcss(), azionUi()],
    ssr: { noExternal: ['@aziontech/ui'] }
  }
})
```

Server rendering:

- Leave `now` unset on `ConfigProvider`, or pass one fixed moment the server and the browser share;
  never `Date.now()` in setup.
- `useCollection` takes `url: { adapter: routerAdapter(useRouter()) }`; its saved preferences are
  read after mount, so the server and the browser render the same first page.
- `CodeEditor` renders its plain editor on the server and upgrades in the browser.

What the commands do in a Nuxt app. A `nuxt.config.ts` (or `.js`, `.mjs`, `.mts`) at the app root
makes `init`, `add`, `css`, `doctor` and `check` treat the app as Nuxt and resolve `<src>`: the
`srcDir` of the config when it is a string literal (the config is read as text, never run), else
`app/` when that folder exists (Nuxt 4), else the project root (Nuxt 3).

- **`init`** writes `<src>/azion-ui.css` and `<src>/azion-ui.sources.css` (the `@source not` lines
  point at the guidance files from `<src>`), lists stylesheets with raw colours under `<src>`, adds
  `@tailwindcss/vite` instead of `@tailwindcss/postcss` and writes no `postcss.config.mjs`, and
  prints the icons plugin instead of editing an entry. It edits `nuxt.config` with a text edit,
  never by running it: it adds the two imports, `'~/azion-ui.css'` (first in an existing `css`
  array, or a new `css` entry), the page language (`app: { head: { htmlAttrs: { lang: 'en' } } }`,
  since `check --url` fails a page whose `<html>` has no `lang`) and the `vite` entry above. A
  config that already sets `htmlAttrs.lang` keeps it; one with an `app` entry of its own is left
  as it is, and `init` prints the line to add. `--dry-run` prints the edit as a diff.
  It edits only a config whose default export is one plain object literal
  (`export default defineNuxtConfig({ … })` or `export default { … }`) of `key: value` entries;
  a spread, a shorthand, a method, a `css` that is not an array, an existing `vite` entry, a
  division or code after the export make it leave the file as it is and print the lines to merge,
  with the reason. The steps that do not depend on the framework apply as before:
  `eslint.config.mjs`, `.stylelintrc.json`, `.mcp.json`, the `.agents/` files and the `AGENTS.md`
  block; the pre-commit hook lints `<src>`.
- **`doctor`** reads `<src>/azion-ui.css`, the Vite plugin and the `css` entry in `nuxt.config`,
  the icons import and `ToastPlugin` in `<src>/plugins/`, and looks for `ConfigProvider` under
  `<src>`. When `<src>/azion-ui.css` does not exist (the app loads another stylesheet), the theme
  import, `@source`, `@source not` and css sources lines print `NOT CHECKED` with the reason instead
  of `FAIL`: check that stylesheet by hand. `check` lists the same lines as `NOT CHECKED`, counted
  apart from errors and warnings.
- **`add`** copies into `<src>/views` (outside `pages/`, which Nuxt routes) unless `--dest` says
  otherwise, and prints no route entry: the file location decides the route, so it names the page
  under `<src>/pages/` to import the block from.
- **`css`** rewrites `<src>/azion-ui.sources.css`, the file `azionUi()` keeps current.
- **`check`** lints and scans `<src>`.

## Project contract

Every repository that builds Azion product screens or web pages on Azion UI meets these conditions
before any UI work, and the skills (`azion-ui-product-screens`, `azion-ui-site-pages`) check them first:

1. `@aziontech/ui`, `@aziontech/theme` and `@aziontech/icons` are installed at a version the
   repository pins.
2. `init` has run: lint, styles, the theme entry, the MCP server, the pre-commit lint, the
   agent files in `.agents/` and the `AGENTS.md` block are wired.
3. The lint preset is the strictest one the package offers (`strict`).
4. The agent files are committed and current: `sync --check` exits 0. A deliberate local edit is
   reported, never treated as the rule; a rule changes in Azion UI.
5. `doctor` reports no `FAIL`.

`init`, `sync` and CI changes touch the repository for everyone who works in it: show the
`--dry-run` plan and run them only with the person's consent.

| CI gate          | Passes when                                                  |
| ---------------- | ------------------------------------------------------------ |
| Wiring           | `doctor` exits 0                                             |
| Rules reach code | `canary` proves the lint rules still fire in this repository |
| Agent bundle     | `sync --check` exits 0                                       |
| Lint and styles  | no new violation over the repository's baseline (`check`)    |
| Adoption report  | `report` writes the adoption numbers to the run summary      |

A repository with existing violations runs lint as a ratchet: the baseline records today's count
and a pull request may only lower it. A baseline is never raised, and a rule never disabled, to
make a gate pass.

### Which copy of a rule to read

Read every rule, skill and agent at the version the project runs, from the first of these that
exists:

1. the project's `.agents/` files, when `sync --check` reports them current;
2. `node_modules/@aziontech/ui/` (`rules/`, `skills/`, `agents/`, `docs/`,
   `llms/`, `catalog.json`), for stale or edited files or a file outside them;
3. the published package by URL at the installed version
   (`https://cdn.jsdelivr.net/npm/@aziontech/ui@<version>/<path>`), when nothing is installed;
4. the Azion UI repository, only for a change not yet published.

Cite what was read as `@aziontech/ui@<version> <path>`.

## Dependency versions

`init` records each missing toolkit dependency as a caret range (`^10.16.0`), keeps one you already declare at a compatible or newer version, and raises only one older than Azion UI needs — it never downgrades. `vue-tsc` is never rewritten: when your range can resolve to a release with a known bug (3.3.12 to 3.3.14), `init` and `doctor` print the upgrade to the release with the fix (`npm i -D vue-tsc@3.4.1`) for you to run. After you install, run `doctor` to see the **resolved** versions and pin the ones you want to freeze — this keeps `init` simple and offline while giving you a reproducible pin when you're ready.
