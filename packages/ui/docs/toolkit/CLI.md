# Azion UI CLI

One command to adopt the [`@aziontech/ui`](https://github.com/aziontech/webkit) design system in an existing project — correctly and performantly by construction. The CLI ships **inside** `@aziontech/ui` (the `azion-ui` bin): there is no separate CLI package.

| Command                                                                                                | What it does                                                             |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| [`create`](#create--start-an-app-from-the-demo-pages)                                                  | starts a new app from the demo pages                                     |
| [`init`](./CLI_SETUP.md#what-init-does)                                                                | wires Azion UI into an existing project                                  |
| [`add`, `diff`, `remove`, `search`, `view`](#add-diff-remove-search-view--start-a-screen-from-a-block) | find, copy, compare and delete blocks                                    |
| [`check`](#check--one-ci-gate)                                                                         | the one CI gate                                                          |
| [`page`](#page--use-a-running-page)                                                                    | opens a running page, runs steps on it and prints its accessibility tree |
| [`report` and `canary`](#report-and-canary--measure-and-verify-azion-ui-adoption)                      | measure adoption and prove the lint reaches the project                  |
| [`css`](#css--compile-only-the-azion-ui-files-the-app-imports)                                         | rewrites the list of files Tailwind compiles                             |
| [`doctor`](#doctor--check-the-wiring-is-healthy)                                                       | checks the wiring                                                        |
| [`sync`](./CLI_SETUP.md#sync--reconcile-the-agent-files-and-the-agentsmd-block)                        | brings the agent files to the installed version                          |
| [`migrate`](#migrate--move-a-project-to-60)                                                            | rewrites a project for 6.0                                               |

```bash
npx @aziontech/ui init
```

`init` wires everything and then gets out of the way: after setup there are no extra commands to remember. The FORCE layer (ESLint + Stylelint) blocks incorrect usage on commit and in CI; the GUIDE layer (the Azion UI MCP + the agent files in `.agents/` and `AGENTS.md`) helps you and your AI write correct code from the start.

Setting up an app (`init` and its options), updating its agent files (`sync`), Nuxt, the project contract and
the dependency versions are in [`CLI_SETUP.md`](./CLI_SETUP.md).

## `create` — start an app from the demo pages

```bash
npx @aziontech/ui create my-app --template app
```

`create <name>` writes a new Vite + Vue app in `./<name>` from the pages of the Azion UI demos that
ship with this release, so a starter changes with each version. `--template app` (the default)
gives the console screens and the sign-in flow, `site` the marketing pages and `docs` the
documentation pages; the routes of the other areas are empty files. The app gets the pages, the
blocks they copy (recorded in `azion-ui.blocks.json`, so `check` and `diff` follow them), the
route files, `package.json`, `tsconfig.json`, `vite.config.ts` and `index.html`. Then `create`
runs `init` in the new folder: the dependencies, the lint presets, `src/azion-ui.css`, the
`azion-ui` MCP server in `.mcp.json`, the agent files (`AGENTS.md`, `.agents/`) and the CI
workflow `.github/workflows/azion-ui.yml` (`--no-ci` skips it). The folder
must be empty or new. Run `npm install` and `npm run dev` in it. The MCP tool `search_demos`
names the template of each demo page.

## `add`, `diff`, `remove`, `search`, `view` — start a screen from a block

```bash
npx @aziontech/ui search delete confirmation          # blocks, components, examples
npx @aziontech/ui view edit/edit-delete-dialog   # guidelines, variants, SFC
npx @aziontech/ui add edit/edit-delete-dialog [--variant SettingsRow]
npx @aziontech/ui diff delete-dialog       # your copy vs the canonical block
npx @aziontech/ui remove delete-dialog [--dry-run]   # delete the copy and its record
```

- **`search <query>`** runs the MCP queries (`search_blocks`, `search_components`, plus the
  component examples) in the terminal. **`view <id>`** prints a component's API (props, events,
  slots, parts, the first example or `--example <name>`) or a block's summary, variants, imports,
  guidelines and SFC (`--variant <name>`). Both take `--json`. A block names the Azion
  `products` it draws in `block.json`, so `search workload` or `search firewall rules` finds the
  block and the variant that draws that product; a generic variant also answers to a product
  alias (`--variant Workload` is `Service` of `detail/detail-resource`).
- **`add <block-id>`** takes a full id, a short name (`create-hub`) or a pre-v6 id (it resolves and
  says so). It copies the block's primary SFC from the installed Azion UI's `blocks/` to
  `<views>/<block>.vue` (kebab-case, `create-hub.vue`), and with `--variant <state>` that state as
  `<block>-<state>.vue` (`create-hub-connected.vue`; a PascalCase `--dest` file keeps its casing,
  `Hub.vue` and `HubConnected.vue`). With `--variant` it copies only the files that state and the
  primary import, followed file by file (a part the state never renders stays out), and records every
  copied file. A part shared between blocks lives in one block and the others import it by its
  relative path (`../../<block>/parts/<part>.vue`); `add` follows that import and copies the part
  once for the whole app, so a shared part needs no flag (see the next point). `<views>` is
  the directory the router (`src/router/index.*`, `src/router.*`) imports its views from, else
  `src/views`, else `src/pages`. When the app has the block already (a flow brought it, or an earlier
  `add`), the block goes where it is; `--dest <dir|file.vue>` overrides both. Every
  `@aziontech/ui/*` import of the copy is checked against the installed package's `exports`
  (an import it does not export is an error, and nothing is written), and every other package it
  imports is checked as installed. `--with-guidelines` also writes the block guidelines, without
  their heading, as `<Name>.guidelines.md`. It records the copy in `azion-ui.blocks.json` (block id,
  Azion UI version, source file, variant, `sha256` checksum) and prints the route entry to add, with
  the `@/` alias when the project has one. It never overwrites a file without `--force`;
  `--dry-run` writes nothing. Commit `azion-ui.blocks.json`. Entries are keyed by block id, so
  copies of one block in several places (`--dest`) share an entry that lists every copied file; each
  run keeps the earlier copies that still exist and drops the files that were deleted. Run `add`
  one at a time: two runs at once both rewrite the manifest and the last one wins. On a merge
  conflict in the manifest, keep the files of both sides under the block id and run
  `azion-ui diff <block-id>` to confirm each copy is still tracked.
- **A file several blocks share is copied once.** Its name comes from the block that owns it
  (`<owner>-<part>.vue`, `<owner>.<file>.ts`), whichever block you add first. The next block that
  needs it imports the copy the app has, from another folder too, and `add` prints `shared` for it.
  Every block that uses the file lists it in `azion-ui.blocks.json`, so `check` and `diff` compare it
  with the package for each of them, and `check` reports a difference once. A shared copy you did
  not edit is updated when the installed version changed it, with a warning that names the other
  blocks; a copy you edited is kept, and `--force` replaces it.
- **A block and a flow share one copy too.** `add <block-id>` after a flow that draws the block adds
  only the files it lacks, in `src/blocks`. `add flow/<name>` after the block keeps the block files
  where they are and points the pages at them: it prints `reused`, and `--json` lists them in
  `reused`. A copy an earlier version wrote is updated in place, a copy you edited is kept, and
  `--force` replaces it. An app that has two copies already keeps both.
- **Copies from an earlier version**, which wrote a shared file once per block, keep working and keep
  passing `check --strict`. To move to one copy, run `add <block-id> --force` for each block: it
  points the block at the shared copy and deletes the old one. `--force` also replaces the edits in
  that block's files, so run `diff <block-id>` first. An old copy that you edited, or that another
  file of the app imports, is kept with a warning.
- **`add flow/<name>`** installs a demo flow from `catalog/demos.json` (`flows`): the pages,
  the block copies they import and their glue (`src/lib`), what the demo at that route runs byte for
  byte (only the imports of a block file the app already has differ), and the flow's entries in `azion-ui.blocks.json`. It copies only the flow's own pages
  and what they import: a link to another flow's screen stays a link (it opens the console 404
  until you add that flow). A console page always brings the console shell and the demo store,
  with the block files they import (the workspace switcher, the agent history, the sample records).
  `--page <name,...>` narrows the flow to some of its pages, by route name or path
  (`add flow/settings --page settings`); picking one tab of a tabbed page brings its sibling tabs.
- **The flow's routes** are written to `src/router/flows/<name>.ts`: `routes` holds the pages with
  their own layout, and `consoleRoutes` (or `siteRoutes`, `docsRoutes`) the pages that open inside a
  shell, with the `dialog` named view and the `meta` the pages read (`tab`, `shell`, `breadcrumbs`,
  `activeKey`, `title`).
- **Flows share one shell route.** `src/router/flows/index.ts` joins every flow the app has: one
  `/console` route with the console shell page, the console routes of each flow as its children, and
  one catch-all inside the shell, so a console URL that matches no page renders in the layout. The
  file is the same whatever order you add the flows in. Register it once,
  `import flowRoutes from './flows'` in `src/router/index.ts`, then `...flowRoutes` in `routes`; the
  next flow needs no new line. Adding the same flow again changes nothing, and
  `add flow/<name> --page <other>` adds that page to the flow's file.
- **Route files you edited are kept.** `azion-ui.blocks.json` records the checksum of each one
  (`flows`, `flowRoutes`). When `index.ts` was edited, `add flow` prints the import and the lines to
  add to it, and `--force` writes it again.
- **An app made with `create`** registers the routes of its template in `src/routes/*.ts` already, and
  `add flow` says so and writes no route file. When that app has the shell route but not the pages of
  the flow, `add flow` writes `src/router/flows/<name>.ts` and prints the line that adds
  `consoleRoutes` to the children of the shell route the app has, so there is never a second shell.
- **Flows from an earlier version** have a default export and their own shell route. While the router
  imports such a file, `add flow` keeps it as it is, and it keeps working. To move it under the shared
  shell, take its import out of the router, import `./flows` there and run `add flow/<name>` again.
- **The app router**: glue that navigates (`src/lib/deploy-run.ts`) imports the router as the
  default export of `src/router` (`src/router/index.ts` in a create-vue app, `src/router.ts` in an
  app made with `create`); `add flow` warns when the app's router has no default export.
- **Existing files are kept.** A file the app already has with the same content is reported as
  unchanged and not rewritten (the console shell and the store a second flow shares); a file that
  differs (you changed it) is kept and reported, and `--force` replaces it. `add flow` lists the
  flows; `--dry-run` writes nothing; `--json` for tools (`written`, `unchanged`, `kept`, `reused`,
  `routesFile`, `routesIndex`, `router`, `separateFlows`). The demo chrome (`demo-bar.vue`, `demo-index-page.vue`,
  `src/routes/demo.ts`) never ships in a flow. It also names the packages the pages import that the
  app's `package.json` lacks. While a demo copy
  is behind its canonical block (listed in the demos' exceptions), the flow installs it as the demo
  runs it, so `check --strict` reports it until the demo is refreshed.
- **`diff <block-id|path>`** finds the copy through `azion-ui.blocks.json` and prints a unified diff
  from the canonical block of the installed version to your file (coloured on a TTY, `NO_COLOR`
  respected; `--json` for tools). It also says when the canonical block changed since the copy was
  made. Exit 0 when identical, 1 when different, 2 when the target is not recorded. Once you have
  reviewed an upstream change (and merged what you want of it), `diff <block-id|path> --rehash`
  records the installed canonical's checksums and version in `azion-ui.blocks.json`, so `check`
  stops reporting it; your local edits stay reported as edits. `check` never reports a copy that
  already equals the canonical block, whatever its recorded checksum.
- **`remove <block-id|path>`** finds the copy through `azion-ui.blocks.json` and deletes its files
  (the primary, every copied variant, the data files such as `<block>.sample.ts` and the
  `<block>.guidelines.md` sidecar) and its entry, edited or not; a path removes that one file and
  keeps the rest of the block recorded. A file another block uses too stays until the last of those
  blocks is removed, and its path alone cannot be removed while a block uses it. It then refreshes `src/azion-ui.sources.css` and lists the app
  files that still import a deleted file (the route entry, a parent view): remove those imports by
  hand. `--dry-run` deletes nothing and prints what it would; `--json` for tools. Exit 1 when the
  target is not recorded.

The blocks, `catalog.json` and `catalog/` ship in the npm package, so these commands work offline
from the installed version. Without Azion UI installed (a bare `npx`), they read the package `npx`
fetched and say so.

## `check` — one CI gate

```bash
npx @aziontech/ui check [--json] [--max-warnings <n>] [--no-lint] [--strict] [--url <url,...>]
```

`check` runs, in one pass:

- **doctor** — every check below; `FAIL` is an error, `WARN` a warning;
- **v5 names** — every source file through the `migrate v6` map: a renamed import, component or
  prop is an error naming `migrate v6`, a removed component one to replace by hand;
- **imports** — an `@aziontech/ui/*` subpath the installed version does not export, with its
  line;
- **lint** — the project's own ESLint on `src/` (or `.`), keeping the `azion-ui/*` rule hits as
  errors with file and line. When ESLint is not installed or not configured (or `--no-lint`), a
  built-in scan of `.vue` class attributes covers raw hex and palette colours and physical
  direction utilities (the `no-physical-direction` helper), and a warning says the full rule set
  did not run;
- **stylelint** — the project's own Stylelint on `src/**/*.{css,scss,vue}` (or
  `**/*.{css,scss,vue}` without `src/`), the same files the pre-commit hook `init` installs lints,
  so `check` fails whenever that hook would. Every problem it reports is kept with its file, line
  and rule: an `error` is an error, a `warning` a warning. When Stylelint is not installed or not
  configured (or `--no-lint`), a built-in scan (source `css`) applies the
  `@aziontech/ui/stylelint-config` rules to `.css` / `.scss` files, `<style>` blocks and
  `style="…"` attributes — hex colours, `rgb()`/`hsl()`, named colours, literal durations,
  `cubic-bezier()`, `transition: all`, a zero with a unit — and a warning says Stylelint did not
  run;
- **blocks** — every copy in `azion-ui.blocks.json` whose canonical block changed since it was
  copied, whose file is gone, or whose source the installed version no longer ships (warnings);
- **navigation** — only with `--url`: each listed route of the running app (comma-separated) is
  opened in headless Chromium through the project's own `playwright` (`npm i -D playwright && npx
  playwright install chromium`; without it the check is an error saying so). On each route it
  collects the links of every visible navigation control (`nav` / `role="navigation"`, such as the
  rail with its current drill level and an in-page `SidebarMenu`, and `role="tablist"`; the breadcrumb,
  pagination, hidden or inert levels and `#anchor` links are left out) and reports an error, named
  after both controls and the route, for rule `azion-ui-navigation-levels`: a route (path without
  query or hash) offered by two controls, a control with more than one `aria-current="page"`, or
  two controls whose current rows point at different routes, neither a parent of the other.
- **routes** — only with `--url`, on the same routes: the runtime checks of a screen that was not
  started from a block (rule `azion-ui-route/<check>`). Errors: no element with `data-block` (every
  block root carries `data-block="<id>"`) unless `azion-ui.waivers.json` names the route
  (`{ "routes": { "/callback": "<why no block fits>" } }`), `<html>` with no `lang`, focus left
  on `BODY` after a create page (`/new`, `/create`) opens, two visible Create buttons, a JSON or
  Name `textarea`, an option whose text is its `snake_case` value, a table cell holding a raw API
  code (`pending_deploy`). Warnings, since they guess from the page's shape: a create route that
  renders the rail, a one-item breadcrumb on a page the rail marks, a column named after another
  resource that prints digits only, and an unknown path (`/__azion-ui-check-unknown-route__`) that
  renders no `StatusCode`, or no rail when the checked routes have one.

It exits 1 on any error, or when there are more warnings than `--max-warnings` (every warning
counts: doctor `WARN`s, Stylelint warnings, a linter that did not run, block drift). `--json`
prints `{ eslint, stylelint, errors, warnings, maxWarnings, exitCode, findings: [{ source,
severity, file, line, rule, message }] }`; `eslint` / `stylelint` say whether the project's own
linter ran, and `source` is one of `doctor`, `migration`, `imports`, `lint`, `style`,
`stylelint`, `css`, `blocks`, `navigation`, `routes`; with `--url` it also lists the checked
`routes`.

`--strict` makes block drift an error: a copy that is not the canonical block of the installed
version fails (edited by hand, or left behind by an upstream change), and so does a copy that
matches but whose recorded checksum is stale (`diff --rehash` records it). Use it in CI when
copied blocks change only upstream.

## `page` — use a running page

```bash
npx @aziontech/ui page <url> [step...] [--json] [--width <px>] [--timeout <ms>] [--allow-host <host,host>] [--strict]
npx @aziontech/ui page http://localhost:5173/resources/new \
  'type textbox "Name" "shop-api"' 'click button "Create"' 'expect text "was created"'
```

`page` uses a screen the way an agent does: it opens the URL in Chromium through the project's own
Playwright, runs the steps in order by role and accessible name, and prints the page's accessibility
tree (role, name, state, text). It stops at the first step that fails, and exits 1 when a step fails or
the page throws an error.

| Step                                | Example                                             |
| ----------------------------------- | --------------------------------------------------- |
| `click <role> "<name>"`             | `click button "Save"`                               |
| `type <role> "<name>" "<text>"`     | `type textbox "Name" "shop-api"`                    |
| `press <key>`                       | `press Escape`                                      |
| `press <role> "<name>" <key>`       | `press textbox "Prompt" Enter`                      |
| `select <role> "<name>" "<option>"` | `select combobox "Region" "Europe"`                 |
| `open <role> "<name>"`              | `open button "Account menu"`                        |
| `close`                             | closes the open dialog, menu or listbox with Escape |
| `expect <role> "<name>"`            | `expect heading "shop-api"`                         |
| `expect text "<text>"`              | `expect text "was created"`                         |
| `expect no <role> "<name>"`         | `expect no link "resource-01"`                      |
| `expect no text "<text>"`           | `expect no text "This field is required."`          |
| `goto <url-or-path>`                | `goto /resources/new`                               |

A role is an ARIA role; a name is the accessible name in quotes, or a `/regex/`. A role and name that
match several visible elements act on the first and say how many matched.

| Flag                       | Effect                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `--json`                   | Print the result as JSON.                                                                              |
| `--width <px>`             | Viewport width, 200 or more (default 1280). Under 600 the viewport is a phone's, 844 px tall.          |
| `--timeout <ms>`           | How long a step waits, 100 or more (default 5000).                                                     |
| `--allow-host <host,host>` | Also open pages on these hosts; `AZION_UI_PAGE_HOSTS` does the same.                                   |
| `--strict`                 | A step whose role and name match several elements fails, so a check never passes on the wrong control. |

Only `http://` and `https://` pages on `localhost`, `127.0.0.1` and `[::1]` open, plus the allowed
hosts, and every navigation stays on the starting origin. The tree is the page's own text: an agent
treats it as untrusted content. `page --help` lists the steps.

## `report` and `canary` — measure and verify Azion UI adoption

```bash
npx @aziontech/ui report   # adoption score via this project's own ESLint
npx @aziontech/ui canary   # proves the design-system rules still reach this project
```

Full documentation: [`docs/toolkit/REPORT.md`](./REPORT.md).

## `css` — compile only the Azion UI files the app imports

```bash
npx @aziontech/ui css          # rewrite src/azion-ui.sources.css
npx @aziontech/ui css --check  # write nothing; exit 1 when it is stale
```

Azion UI is consumed as source and Tailwind compiles the classes of the files it scans, so the app's
`src/azion-ui.css` imports `src/azion-ui.sources.css`: one `@source` per Azion UI file the app's
`@aziontech/ui/<name>` imports reach (each component and what it imports, inside
`src/components`, `src/composables` and `src/utils`). The Vite plugin does the same on every dev
start and build, and again when a file adds or drops an Azion UI import:

```ts
import vue from '@vitejs/plugin-vue'
import azionUi from '@aziontech/ui/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [azionUi(), vue()] })
```

`azionUi({ file })` moves the list (a path relative to the Vite root). Without `file` the plugin
writes `<src>/azion-ui.sources.css` of the project, the file `init` and `css` write: it finds the
project from the Vite root (the nearest folder with a `package.json` or a `nuxt.config`) and
resolves `<src>` as the CLI does, so a Nuxt app whose Vite root is its `srcDir` and a Vite app both
get the right file. `add`
rewrites the list after it copies a block. An app that renders every component imports
`@aziontech/ui/styles/all` instead.

## `doctor` — check the wiring is healthy

```bash
npx @aziontech/ui doctor
```

The toolkit is fail-open by design (a missing catalog disables the lint rules rather than crashing), so a half-broken install is otherwise silent. `doctor` reads the project and reports each check as `OK` / `WARN` / `FAIL`, or `NOT CHECKED` with the reason when it has nothing it can read (in a Nuxt app with no `<src>/azion-ui.css`, see [Nuxt](./CLI_SETUP.md#nuxt)):

- **blocks file** — shown when the app has routed pages (`.vue` files under `src/pages`, `src/views`, `pages` or `app/pages`, or `path:` entries in the router): `FAIL` when `azion-ui.blocks.json` is missing, invalid or records no block, since then no screen came from a block. The Vite plugin prints the same warning, and one for a missing ESLint config, when the dev server starts;
- **vue / tailwind version** — vue ^3.5 and Tailwind 4.1 or later installed (`WARN` when not installed, `FAIL` on another major);
- **theme import** — `src/azion-ui.css` imports `@aziontech/theme` (`FAIL` = no tokens);
- **lint plugin** — the ESLint config loads `@aziontech/ui/eslint-plugin`;
- **config provider** — a `ConfigProvider` is mounted somewhere in `src/` (`WARN`: locale and direction fall back to English, left to right);
- **Azion UI catalog** resolvable (`FAIL` = lint rules are disabled — install Azion UI or set `AZION_UI_CATALOG_PATH`);
- **eslint / stylelint config** present;
- **azion-ui.css** registers Azion UI with Tailwind: `@import './azion-ui.sources.css'` (or `@aziontech/ui/styles/all`, or an inline `@source`) — `FAIL` = unstyled components (since 6.0 `@aziontech/ui/styles` alone scans nothing);
- **azion-ui css sources** — `src/azion-ui.sources.css` lists every Azion UI file the app's imports reach (`FAIL` when stale: the components it misses render unstyled; `npx @aziontech/ui css` rewrites it);
- **Azion UI vite plugin** — the Vite config runs `@aziontech/ui/vite-plugin`, which keeps that list current (`WARN` when missing);
- **mcp server** registered in `.mcp.json` (`FAIL` when it still runs the v5 `azion-ui-mcp` bin of `@aziontech/ui`);
- **husky** `prepare` script + `.husky/pre-commit` lint block present (`WARN` when the hook still lints the whole tree, build output included, or lints `src/` in a Nuxt app whose source is elsewhere — re-run `init`);
- **git hooks** — the folder is a git repository and `core.hooksPath` points at `.husky/` (`WARN` when the install ran before `git init`: run `npx husky`). Outside a git repository with no hook wired, it is `OK` (init skipped the hooks on purpose) and the two husky checks are not shown;
- **build output ignored** — the ESLint config and `.stylelintignore` (or Stylelint's `ignoreFiles`) skip `dist/`;
- **raw colours in styles** — shown only when a stylesheet under `src/` has hex/rgb/hsl values the Azion UI stylelint will reject on commit (`WARN`);
- **styles import** (`./azion-ui.css`) at the app entry, and the **icons import** when `@aziontech/icons` is a dependency;
- **toast setup** — only when the source imports `@aziontech/ui/toast`: a region must be wired (`.use(ToastPlugin)` in the entry, or a mounted Toaster), otherwise `WARN` with the exact fix;
- **props type imports** — Nuxt only: `WARN` for a `.vue` whose `defineProps<T>()` takes a type imported through `~/`, `~~/`, `@/` or `@@/` (the SFC compiler cannot resolve the alias; import it by a relative path);
- **dependency versions** — the resolved installed version of each toolkit dependency, with a `WARN` for any still pinned as `latest` (and the suggested `^x.y.z` pin);
- **agent files** — every `.agents/` rule/skill/agent, the `AGENTS.md` block and, with the Claude Code adapter, the `.claude/` pointers and the `CLAUDE.md` import are current for this Azion UI version. `FAIL` when anything is `missing`/`stale`/`retired`/`unused`/`orphan` (drift — the same condition `sync --check` exits 1 on); `WARN` when the only issue is a file you edited locally (`modified`) — the detail line always names `npx @aziontech/ui sync` as the fix, and an `OK` line names the [app type](./CLI_SETUP.md#app-type-which-rules-are-copied) the rules are for.

It writes nothing and exits non-zero if any check is `FAIL` — safe to run in CI as a setup gate.

## `migrate` — move a project to 6.0

```bash
npx @aziontech/ui migrate v6 [--dry-run] [--from <major>]
```

`migrate v6` rewrites the project for the 6.0 major: renamed imports, components, props and values,
block ids, test ids, icon classes, tokens and lint rules. For each file it prints what it `changed`
(`would change` with `--dry-run`, which writes nothing), and what it cannot rewrite: a `MANUAL` line
is a change to make by hand, such as a removed component, and a `REVIEW` line is one to check. The
last line counts the files.

`--from <major>` sets the version the project is on (`3`, `v5`). Left out, it is read from
`package.json`, or detected from imports that exist only in an older major. The command exits 1 only
when the target or `--from` is not a version it supports. `node_modules/@aziontech/ui/MIGRATION_V6.md`
is the full guide, and `check` finds the names that are left.

## Idempotency

`init` is safe to run repeatedly: existing files are skipped or merged, never overwritten; the MCP server and the `prepare` script are added only if absent. The `AGENTS.md` block is the one piece of wiring that is **not** add-once: its fenced block is kept current in place on every run, so a later `@aziontech/ui` version's updated invariants/skills reach a project that already ran `init` — while everything outside the fence is left untouched. A malformed `package.json` / `.mcp.json` is reported as an error and left untouched — never replaced. `doctor` is read-only.

## License

MIT
