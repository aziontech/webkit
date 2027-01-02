# Azion UI for AI

Azion UI is built for AI agents as much as for people. Everything this site shows also ships in
`@aziontech/ui` as files an agent reads, a server it queries and checks it has to pass. And
Azion UI itself is built by agents, through one reviewed flow.

## Build with AI

### Set up your agent in one step

Paste this prompt into Claude Code, Cursor, Codex or any other coding agent, in your project:

```text
Build my app with Azion UI (Vue 3). Follow these steps in order.

1. Start from the demos.
   - The whole console as the demos show it: run `npx @aziontech/ui create <name> --template app` (use `--template site` for a marketing site, `--template docs` for a documentation site). It copies every demo page of this release and runs `init`.
   - Only some screens (most apps): create a Vue app with TypeScript and Vue Router (`npm create vue@latest <name>`), delete its starter views, components and assets, run `git init`, then `npx @aziontech/ui init`. Step 4 adds one flow per screen, and the first flow brings the console layout; run `npx @aziontech/ui add shell/shell-console` only when no flow fits.
   - An existing Vue app: run `git init` if it is not a repository yet, then `npx @aziontech/ui init`, and go on as above.
2. Before writing any UI, read `AGENTS.md` and the `azion-ui-usage` skill in `.agents/skills/`. Then, for each task, open only the skill and the rules the index in `AGENTS.md` names for it (for a console, `azion-ui-navigation` first). The invariants in `AGENTS.md` always apply. Use the `azion-ui` MCP server for every lookup.
3. Import correctly.
   - Once, in `src/main.ts`, keep what `create` or `init` already wired; otherwise add `import './azion-ui.css'` (the file `init` writes) and `import '@aziontech/icons'`, mount one `ConfigProvider` at the app root, and wire toasts with `.use(ToastPlugin)` unless a `<Toaster>` is already mounted.
   - One component per import, from its own path: `import Button from '@aziontech/ui/button'`. The binding is the last path segment in PascalCase (`@aziontech/ui/icon-button` is `IconButton`).
   - A component made of parts (Dialog, Table, Tabs): import the root once and use its parts with a dot (`<Dialog.Header>`). Import `@aziontech/ui/<name>-root` when you only need the root.
   - Never guess a path: get it from `get_import` or `get_component`. Never import from `@aziontech/ui` alone, from a category path (`@aziontech/ui/action/button`) or from `src/`.
   - Icons are `<i class="az az-<name>" />`. Colours, spacing and type come from `@aziontech/theme` tokens only: no hex values, no Tailwind colour names.
4. For every screen, in this order:
   - the demo flow that does it (`search_demos`, or `npx @aziontech/ui add flow` to list them, then `npx @aziontech/ui add flow/<name>`);
   - otherwise the block (`search_blocks`, then `npx @aziontech/ui add <block-id>`);
   - otherwise existing components only, used exactly as `get_component` documents them.
   Never hand-build a control, and never edit a copied block: pass your content and data through its props and handle its events. A block that needs a change gets it upstream, then `add <block-id> --force`.
   Demo flows run on sample data: replace the sample imports and the demo store in your own pages and glue (`src/pages`, `src/lib`) with your data, and pass it to the blocks through their props.
5. If nothing existing fits, stop and tell me what is missing. Do not invent it.
6. It is done only when `npx @aziontech/ui check --strict`, the type check (`npm run type-check` when the app has that script, otherwise `npx vue-tsc --noEmit`) and the build pass, and `.github/workflows/azion-ui.yml` (written by `create` and `init`) is committed, so every pull request runs the same checks.
```

`npx @aziontech/ui init` reads the project first and never overwrites your files. It writes:

- **`.mcp.json`**: the `azion-ui` MCP server, pinned to the major version you installed.
- **The agent instructions**: an Azion UI block in `AGENTS.md`, which every agent reads, and the
  skills, rules and agents in `.agents/`. The rules are the ones for what the project builds (an
  app, a marketing site, a docs site, or several). When the project uses Claude Code (or with
  `init --claude`), it also adds short pointer files in `.claude/` and a `CLAUDE.md` that imports
  `AGENTS.md`, so Claude Code finds the same files.
- **The lint**: an ESLint config with the Azion UI preset, a Stylelint config and a pre-commit
  hook, so a wrong import or a raw colour fails before it is committed.
- **The styles**: `src/azion-ui.css` with the theme and the component classes, imported once in
  `src/main`.

The full list, with every flag, is in the
[CLI setup guide](./toolkit/CLI_SETUP.md).

### The MCP server

`@aziontech/ui-mcp` answers from the catalog of the Azion UI version installed in the project,
so every answer matches the code the project has. The tools an agent uses most:

| Tool                                   | What it answers                                                              |
| -------------------------------------- | ---------------------------------------------------------------------------- |
| `search_blocks`, `get_block`           | The whole screen to start from (sign-in, a list, a create flow) and its code |
| `suggest_component`                    | The block, page section or component that fits a need in plain words         |
| `get_component`, `get_usage_example`   | One component's props, events, slots and a runnable example                  |
| `list_tokens`, `list_assets`           | The tokens, icons and illustrations to use instead of a raw value            |
| `get_best_practices`, `validate_usage` | The guidance for a component, and a check of an import or a class string     |

Run it on its own with `npx -y @aziontech/ui-mcp@^6`. The tool list is in the
[MCP server guide](https://github.com/aziontech/webkit/blob/main/packages/ui-mcp/README.md).

### The guidance agents load

The pages of this site are the same Markdown files an agent reads:

- **Skills** (`node_modules/@aziontech/ui/skills/`): how to build a form, a table, an error,
  an empty or loading state, navigation and the rest. The docs show them under
  [Patterns](https://design.azion.run/patterns). `azion-ui-usage` is the entry point: it sends the agent to the pattern for
  the job before it writes code.
- **Rules** (`node_modules/@aziontech/ui/rules/`): the standards behind tokens, layout,
  motion, keyboard and accessibility, shown under [Foundations](https://design.azion.run/foundations).
- **Blocks** (`node_modules/@aziontech/ui/blocks/`): whole screens with their states and
  guidelines, shown under [Blocks](https://design.azion.run/blocks) and copied with `npx @aziontech/ui add <id>`.
- **llms.txt** (`node_modules/@aziontech/ui/llms/llms.txt`, also at [/llms.txt](https://design.azion.run/llms.txt)):
  one Markdown page per component, block and foundation, for an agent with no MCP. The site serves the
  same tree at its root, with each example's code inlined: `/components/<name>.md` (and `.json`),
  `/blocks/<group>/<id>.md`, `/foundations/<slug>.md`, so every link in the package pages works on
  the site too.

### Components inside an AI chat

A coding agent writes the code for a component's [surfaces](./SURFACES.md): a Vue app, a docs
page and a site page. An AI chat in your app is the fourth surface, Generative UI: it can answer
with Azion UI components, either your own view of a tool's result or a view the model writes from
the generative catalog. See [Generative UI](./GENERATIVE_UI.md).

### The checks that hold the line

- **Lint**: the ESLint plugin and the Stylelint config block a raw colour, a left or right utility
  where start or end belongs, an icon button with no accessible name and the other mechanical
  rules. Every rule is an error except the heuristics, which warn.
- **`npx @aziontech/ui doctor`**: checks that the setup is healthy (theme, MCP, lint).
- **`npx @aziontech/ui check`**: one CI gate that runs doctor, the lint, the import check and
  the drift of every copied block.

### Do and Don't

- **Do:** start a screen from a demo flow (`npx @aziontech/ui add flow` lists them) or a block
  (`search_blocks`, then `npx @aziontech/ui add`), replace the sample data in your own pages and
  glue, pass your data through the block props, and run `npx @aziontech/ui check` in CI.
- **Don't:** let the agent build a screen from scratch or reach for another UI library: the MCP and
  the skills exist so it never has to guess.

## Contribute

Azion UI has no design file and no hand-built component. Every new component and block is built by
AI agents through one flow, and a person approves the result:

1. **Request.** Open a GitHub issue from the **New component** or **New block** form: what it is
   for, where it is used and links to the benchmarks (Cloudscape, shadcn).
2. **Research.** An agent studies the benchmarks and searches the catalog, so nothing that already
   exists is built twice.
3. **Spec.** The agent writes the component's spec: its props, events, states, accessibility,
   languages, right-to-left, sizes and performance budget.
4. **Spec review.** A second agent reviews the spec with a fixed checklist. Only an approved spec
   can be built.
5. **Build.** Agents write the component, its test and its examples, matching the spec one to one;
   checks in the editor block anything the spec does not list.
6. **Gates.** Every machine gate runs: naming, tokens, types, tests in a real browser,
   accessibility, bundle size and the catalog.
7. **UI review.** The `ui-craft` review checks the component, its examples and every block that
   uses it, in light and dark.
8. **Usage check.** A fresh agent that knows nothing about the new piece must find it through the
   MCP and use it correctly.
9. **Pull request.** The agent opens the pull request with the gate table, the review report and
   screenshots. The head of design approves it; changes go back to the agents, never to a hand fix.

The whole flow, and what to update when Azion UI changes, is in
[CONTRIBUTING.md](https://github.com/aziontech/webkit/blob/main/CONTRIBUTING.md); an agent that works
on Azion UI starts at [AGENTS.md](https://github.com/aziontech/webkit/blob/main/AGENTS.md).
