export const buildPrompt = `Build my app with Azion UI (Vue 3). Follow these steps in order.

1. Start from the demos.
   - A new console app: run \`npx @aziontech/ui create <name> --template app\` (use \`--template site\` for a marketing site, \`--template docs\` for a documentation site). It copies the demo pages of this release and runs \`init\`.
   - An existing Vue app: run \`npx @aziontech/ui init\`, then \`npx @aziontech/ui add shell/shell-console\` for the console layout.
2. Before writing any UI, read \`AGENTS.md\`, the \`azion-ui-usage\` skill in \`.agents/skills/\` and the skill it points to for each task (for a console, \`azion-ui-navigation\` first), and the rules in \`.agents/rules/\`. Use the \`azion-ui\` MCP server for every lookup.
3. Import correctly.
   - Once, in \`src/main.ts\`: \`import './azion-ui.css'\` (the file \`init\` writes) and \`import '@aziontech/icons'\`. Mount one \`ConfigProvider\` at the app root and wire toasts with \`.use(ToastPlugin)\`.
   - One component per import, from its own path: \`import Button from '@aziontech/ui/button'\`. The binding is the last path segment in PascalCase (\`@aziontech/ui/icon-button\` is \`IconButton\`).
   - A component made of parts (Dialog, Table, Tabs): import the root once and use its parts with a dot (\`<Dialog.Header>\`). Import \`@aziontech/ui/<name>-root\` when you only need the root.
   - Never guess a path: get it from \`get_import\` or \`get_component\`. Never import from \`@aziontech/ui\` alone, from a category path (\`@aziontech/ui/action/button\`) or from \`src/\`.
   - Icons are \`<i class="az az-<name>" />\`. Colours, spacing and type come from \`@aziontech/theme\` tokens only: no hex values, no Tailwind colour names.
4. For every screen, in this order:
   - the demo flow that does it (\`search_demos\`, then \`npx @aziontech/ui add flow/<name>\`);
   - otherwise the block (\`search_blocks\`, then \`npx @aziontech/ui add <block-id>\`);
   - otherwise existing components only, used exactly as \`get_component\` documents them.
   Never hand-build a control, and never edit a copied block: pass your content and data through its props and handle its events. A block that needs a change gets it upstream, then \`add <block-id> --force\`.
5. If nothing existing fits, stop and tell me what is missing. Do not invent it.
6. It is done only when \`npx @aziontech/ui check --strict\`, \`npx vue-tsc --noEmit\` and the build pass, and \`.github/workflows/azion-ui.yml\` (written by \`create\` and \`init\`) is committed, so every pull request runs the same checks.`

export const contributePrompt = `I want to contribute to Azion UI.

1. Set up: clone \`https://github.com/aziontech/webkit\` and run \`pnpm install\`, which turns on the commit and push checks.
2. Read before anything else, in this order: \`AGENTS.md\`, \`contributing/AGENTS.md\`, \`contributing/rules/README.md\` and every rule it lists that applies to the change, then \`contributing/docs/BUILD_GUIDE.md\`.
3. Skills and agents are not optional. Whenever a step names a skill, open \`contributing/skills/<name>/SKILL.md\` and follow it yourself, even if your tool did not load it. When a step names an agent, use \`contributing/agents/<name>.md\` as that agent's brief. Never skip a step because a command did not trigger it.
4. Every change starts from a GitHub issue made with its template: New component, New block, New demo flow, Change a component or Visual bug.
5. Follow the flow for the kind of change:
   - New component: \`contributing/commands/component-new.md\`.
   - New block: \`contributing/commands/block-new.md\`.
   - Change or bug fix: the same flow from step 2 with the existing spec. Edit the spec first, then the code.
   - Demo flow (\`apps/demos\`): the "Demo flow" section of \`contributing/docs/BUILD_GUIDE.md\`. Pages are made only from block copies (\`npx @aziontech/ui add <block> --dest src/blocks\`); never edit a copy: change the block in \`packages/ui/blocks/\`, run \`pnpm --filter @aziontech/ui build:catalog\` and copy it again with \`--force\`. Add the route to \`flows.json\` and a task to \`agent-tasks.json\`. If no block draws what a page needs, build that block first with \`block-new\`.
6. Pick the release type honestly; the PR title is the commit release-please reads.
   - \`fix(ui): …\` is a patch: a bug fix that leaves the public API as it is.
   - \`feat(ui): …\` is a minor: a new component or block (it ships as preview), or a new optional prop, event or slot on an existing component.
   - A breaking change to a GA component (a removed or renamed prop, event, slot, value or export; a changed type, default or payload; a new required prop) is a major: put \`!\` in the title (\`feat(ui)!: …\`), ship the migration entry, and prefer a deprecation cycle. A preview component may still change its API in a minor.
   - \`check:api-diff\` fails a \`fix\` that changes the API and a breaking change without \`!\`.
7. Before the PR, all of these pass: \`pnpm --filter @aziontech/ui run gates\` (it also runs the browser tests of the components and blocks you touched); for a demo flow, \`pnpm --filter @aziontech/ui check:demos\`; the \`ui-craft\` review (\`contributing/skills/ui-craft/SKILL.md\`); and the usage check.
8. Without Claude Code, run \`node contributing/scripts/hooks-on-diff.mjs\` after every write: it runs the same checks the Claude Code hooks run.
9. Open the PR with the \`contributing/commands/pr-open.md\` flow (signed commits). Never use \`--no-verify\`. If a gate fails and you cannot fix it, stop and tell me.`
