#!/usr/bin/env node

import { parseArgs } from './commands/args.js'
import { runAdd, runDiff, runRemove } from './commands/blocks.js'
import { runCreate } from './commands/create.js'
import {
  runCanaryCommand,
  runCheckCommand,
  runCss,
  runDoctor,
  runReportCommand
} from './commands/health.js'
import { runInit } from './commands/init.js'
import { runMigrate } from './commands/migrate.js'
import { err, out } from './commands/output.js'
import { runQuery } from './commands/query.js'
import { runSync } from './commands/sync.js'
import { PAGE_HELP, runPageCommand } from './page.js'

const COMMANDS = new Set([
  'create',
  'init',
  'add',
  'remove',
  'diff',
  'search',
  'view',
  'check',
  'doctor',
  'css',
  'report',
  'canary',
  'sync',
  'migrate',
  'page'
])

const HELP = `@aziontech/ui — adopt the design system in one command

Usage:
  npx @aziontech/ui create <name> [--template app|site|docs] [--no-ci]
  npx @aziontech/ui init [options]
  npx @aziontech/ui add <block-id> [--variant <name>] [--dest <dir|file.vue>] [options]
  npx @aziontech/ui add flow/<name> [--page <name,...>] [--dry-run] [--force] [--json]
  npx @aziontech/ui remove <block-id|path> [--dry-run] [--json]
  npx @aziontech/ui diff <block-id|path> [--rehash] [--json]
  npx @aziontech/ui search <query> [--json]
  npx @aziontech/ui view <id> [--variant <name>] [--example <name>] [--json]
  npx @aziontech/ui check [--json] [--max-warnings <n>] [--no-lint] [--strict] [--url <url,...>]
  npx @aziontech/ui doctor
  npx @aziontech/ui page <url> [step...] [--json] [--width <px>] [--timeout <ms>] [--allow-host <host,host>] [--strict]
  npx @aziontech/ui css [--check]
  npx @aziontech/ui report [options] [patterns...]
  npx @aziontech/ui canary
  npx @aziontech/ui sync [options]
  npx @aziontech/ui migrate v6 [--dry-run] [--from <major>]

Commands:
  create          Start a new app in ./<name> from the demo pages of this release:
                   --template app (console screens and the sign-in flow, the default),
                   site (marketing pages) or docs (documentation pages). Then runs init,
                   so the app has the agent files, the MCP server, the lint setup and
                   the CI workflow (--no-ci skips it, as in init).
  init            Wire @aziontech/ui into the current project.
  add             Start a screen: copy a block (the reviewed SFC) into the project, check
                   its imports against the installed ui, record it in azion-ui.blocks.json
                   and print the route entry to add. A file several blocks share is
                   copied once, and every block imports that copy.
                   add flow/<name> installs a demo flow (its pages, the block copies
                   they import and their glue in src/lib), byte for byte what the demo
                   runs, writes their routes to src/router/flows/<name>.ts and joins every
                   flow in src/router/flows/index.ts, under one console shell route, for
                   the app router to import once; --page narrows it to some of its pages (route name or
                   path). A file that exists with other content is kept unless --force;
                   add flow lists the flows.
  remove          Delete a copied block: its files (the primary, variants, data files and
                   guidelines; a path removes that one file) and its azion-ui.blocks.json
                   entry. A file another block uses too stays. Lists the app files that still import it and the route to drop.
                   --dry-run prints what would be deleted.
  diff            Compare a copied block with the canonical one of the installed version.
                   --rehash records the installed canonical as reviewed in
                   azion-ui.blocks.json, so check stops reporting the upstream change.
  search          Find blocks, components and examples by plain words.
  view            Show a block (guidelines, variants, SFC) or a component (API, examples).
  check           CI gate: doctor + v5 names + unknown imports + ESLint + Stylelint
                   + block drift.
  doctor          Check the wiring is healthy; report resolved dependency versions.
  page            Use a running page the way an agent does: open <url> in Chromium (this
                   project's Playwright), run steps by role and name (click button "Save",
                   type textbox "Name" "shop-api", press Enter, select, open, close,
                   expect text "was created") and print the accessibility tree. Exits 1
                   when a step fails. \`page --help\` lists the steps.
  css             Rewrite src/azion-ui.sources.css (in <srcDir>/ in a Nuxt app), the
                   Azion UI files Tailwind compiles, from this app's @aziontech/ui
                   imports (the Vite plugin, @aziontech/ui/vite-plugin, does it on
                   every dev and build). --check writes nothing and
                   exits 1 when the file is stale.
  report          Measure ui adoption via this project's own ESLint.
  canary          Prove the design-system lint rules still reach this project.
  sync            Reconcile the agent files (.agents/ and the AGENTS.md fragment; for
                   Claude Code also .claude/ pointers and CLAUDE.md) against this Azion UI
                   version's templates. In a monorepo app with no agent
                   files of its own, works on the repository root that has them.
  migrate v6      Rewrite this project for the v6 major: renamed imports and components,
                   renamed props and values, icon classes (pi pi-times → az az-x,
                   ai ai-edge-functions → az az-functions); lists
                   removed components to replace by hand.
                   --from <major> sets the version the project is on (read from
                   package.json, or detected from v3-only imports, when omitted).

Options (init):
  --dry-run       Print the plan without writing anything.
  --strict        Use the strict ESLint preset (default; every rule is an error
                  except the heuristics, which warn).
  --recommended   Use the recommended ESLint preset (the same levels, without
                  no-unowned-element).
  -y, --yes       Accept every default; never prompt (CI / scripted runs).
  --no-icons      Skip @aziontech/icons (the icon font) and its entry import.
  --no-entry      Do not edit the app entry (src/main.*); print the imports instead.
  --no-ci         Do not write .github/workflows/azion-ui.yml, the GitHub Actions workflow
                  that runs azion-ui check --strict, vue-tsc --noEmit and the build on
                  every pull request. An existing file is never overwritten.
  --claude        Also write the Claude Code adapter (.claude/ pointers, CLAUDE.md). Written
                  anyway when the project already has .claude/ or CLAUDE.md.
  --surface <app,site,docs|all>  What the project builds: a console or another product
                  (app), a marketing site (site) or a documentation site (docs), several
                  with commas. Only the rules for it are copied to .agents/rules/; the
                  choice is kept in .agents/azion-ui.json. Not set: init asks in a
                  terminal, and a run with no prompt copies every rule. create sets it
                  from --template.
  -h, --help      Show this help.

Options (add):
  --variant <name>  Also copy this variant (state) of the block, as <Name><Variant>.vue.
  --dest <path>     Directory (or .vue file) for the copy; default: where the app has
                    the block already, else the router's views
                    directory, else src/views, else src/pages; in a Nuxt app
                    <srcDir>/views (pages/ is routed by file, so no route is printed).
  --with-guidelines Copy the block guidelines next to it as <Name>.guidelines.md.
  --dry-run         Print what would be written; write nothing.
  --force           Overwrite files that already exist.

Options (diff, search, view, check):
  --json            Machine-readable output.
  --example <name>  view: print this example of a component instead of the first.
  --max-warnings <n> check: also fail when there are more than n warnings.
  --no-lint         check: skip the project's ESLint and Stylelint runs (built-in
                    scans only).
  --strict          check: block drift is an error, not a warning: a copy that is not
                    the canonical block of the installed version fails (CI).
  --url <url,...>   check: also open these running routes in Chromium (the project's
                    Playwright) and fail on navigation levels that repeat a route or
                    disagree on the current page (rule azion-ui-navigation-levels).
  diff exits 0 when the copy matches the canonical block, 1 when it differs;
  diff --rehash exits 0 once the review is recorded.

Options (report):
  --format <markdown|json>   Output format (default: markdown).
  --fail-on <never|any>      Exit 1 when violations exist (default: never).
  [patterns...]              ESLint file patterns to lint (default: .).

Options (sync):
  --check         Apply nothing; print the state table; exit 1 if anything has drifted.
  --dry-run       Apply nothing; print what would happen; always exits 0.
  --force         Also overwrite files edited locally after they were stamped.
  --json          Print the report as JSON instead of the state table.
  --claude        Also write the Claude Code adapter (see init).
  --surface <app,site,docs|all>  Change what the project builds (see init): rules it now
                  needs are copied, rules it no longer needs are deleted. A file you
                  edited is never deleted.

Run interactively (a TTY, no --yes) and init asks about the optional pieces —
icons, entry wiring, what the project builds — before writing anything.
`

const HANDLERS = {
  create: runCreate,
  init: runInit,
  doctor: (projectDir) => runDoctor(projectDir),
  css: runCss,
  add: (projectDir, parsed) => runAdd(projectDir, parsed.args[0], parsed),
  remove: (projectDir, parsed) => runRemove(projectDir, parsed.args[0], parsed),
  diff: (projectDir, parsed) => runDiff(projectDir, parsed.args[0], parsed),
  search: (projectDir, parsed) => runQuery(projectDir, 'search', parsed),
  view: (projectDir, parsed) => runQuery(projectDir, 'view', parsed),
  check: runCheckCommand,
  report: runReportCommand,
  canary: (projectDir) => runCanaryCommand(projectDir),
  page: (projectDir, parsed) => runPageCommand(projectDir, parsed, { out, err }),
  migrate: (projectDir, parsed) =>
    runMigrate(projectDir, parsed.args[0], { dryRun: parsed.dryRun, from: parsed.from }),
  sync: (projectDir, parsed) =>
    runSync(projectDir, {
      check: parsed.check,
      dryRun: parsed.dryRun,
      force: parsed.force,
      json: parsed.json,
      claude: parsed.claude,
      surface: parsed.surface
    })
}

async function run(argv) {
  const parsed = parseArgs(argv)
  const { command, help, unknown, missingValues } = parsed

  if (help && command === 'page') {
    out(PAGE_HELP)
    return 0
  }
  if (help || !command) {
    out(HELP)
    return command || help ? 0 : 1
  }
  if (unknown.length) {
    err(`Unknown option(s): ${unknown.join(', ')}\n\n${HELP}`)
    return 1
  }
  if (missingValues.length) {
    err(missingValues.map((flag) => `${flag} needs a value\n`).join(''))
    return 1
  }
  if (!COMMANDS.has(command)) {
    err(`Unknown command: ${command}\n\n${HELP}`)
    return 1
  }
  return HANDLERS[command](process.cwd(), parsed)
}

run(process.argv).then(
  (code) => {
    process.exitCode = code
  },
  (error) => {
    err(`${error?.message || error}\n`)
    process.exitCode = 1
  }
)
