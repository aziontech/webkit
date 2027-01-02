export const buildPrompt = `Build my app with Azion UI (Vue 3). Follow these steps in order.

1. Start from the demos.
   - The whole console as the demos show it: run \`npx @aziontech/ui create <name> --template app\` (use \`--template site\` for a marketing site, \`--template docs\` for a documentation site). It copies every demo page of this release and runs \`init\`.
   - Only some screens (most apps): create a Vue app with TypeScript and Vue Router (\`npm create vue@latest <name>\`), delete its starter views, components and assets, run \`git init\`, then \`npx @aziontech/ui init\`. Step 4 adds one flow per screen, and the first flow brings the console layout; run \`npx @aziontech/ui add shell/shell-console\` only when no flow fits.
   - An existing Vue app: run \`git init\` if it is not a repository yet, then \`npx @aziontech/ui init\`, and go on as above.
2. Before writing any UI, read \`AGENTS.md\` and the \`azion-ui-usage\` skill in \`.agents/skills/\`. Then, for each task, open only the skill and the rules the index in \`AGENTS.md\` names for it (for a console, \`azion-ui-navigation\` first). The invariants in \`AGENTS.md\` always apply. Use the \`azion-ui\` MCP server for every lookup.
3. Import correctly.
   - Once, in \`src/main.ts\`, keep what \`create\` or \`init\` already wired; otherwise add \`import './azion-ui.css'\` (the file \`init\` writes) and \`import '@aziontech/icons'\`, mount one \`ConfigProvider\` at the app root, and wire toasts with \`.use(ToastPlugin)\` unless a \`<Toaster>\` is already mounted.
   - One component per import, from its own path: \`import Button from '@aziontech/ui/button'\`. The binding is the last path segment in PascalCase (\`@aziontech/ui/icon-button\` is \`IconButton\`).
   - A component made of parts (Dialog, Table, Tabs): import the root once and use its parts with a dot (\`<Dialog.Header>\`). Import \`@aziontech/ui/<name>-root\` when you only need the root.
   - Never guess a path: get it from \`get_import\` or \`get_component\`. Never import from \`@aziontech/ui\` alone, from a category path (\`@aziontech/ui/action/button\`) or from \`src/\`.
   - Icons are \`<i class="az az-<name>" />\`. Colours, spacing and type come from \`@aziontech/theme\` tokens only: no hex values, no Tailwind colour names.
4. For every screen, in this order:
   - the demo flow that does it (\`search_demos\`, or \`npx @aziontech/ui add flow\` to list them, then \`npx @aziontech/ui add flow/<name>\`);
   - otherwise the block (\`search_blocks\`, then \`npx @aziontech/ui add <block-id>\`);
   - otherwise existing components only, used exactly as \`get_component\` documents them.
   Never hand-build a control, and never edit a copied block: pass your content and data through its props and handle its events. A block that needs a change gets it upstream, then \`add <block-id> --force\`.
   Demo flows run on sample data: replace the sample imports and the demo store in your own pages and glue (\`src/pages\`, \`src/lib\`) with your data, and pass it to the blocks through their props.
5. If nothing existing fits, stop and tell me what is missing. Do not invent it.
6. It is done only when \`npx @aziontech/ui check --strict\`, the type check (\`npm run type-check\` when the app has that script, otherwise \`npx vue-tsc --noEmit\`) and the build pass, and \`.github/workflows/azion-ui.yml\` (written by \`create\` and \`init\`) is committed, so every pull request runs the same checks.`

export const contributePrompt = `I want to contribute to Azion UI.

1. Set up: clone \`https://github.com/aziontech/webkit\` and run \`pnpm install\`, which turns on the commit and push checks. Start every branch from the base branch and target it with the PR: \`node packages/ui/scripts/lib/base-ref.mjs\` prints it (today \`feat/webkit-ai-ready\`, \`main\` after 6.0). Update the branch with \`git rebase\`, never by merging the base in.
2. Read before anything else, in this order: \`AGENTS.md\`, \`contributing/AGENTS.md\`, \`contributing/rules/README.md\` and \`contributing/docs/BUILD_GUIDE.md\`. Once you know the change, read every rule in \`contributing/rules/\` that applies to it.
3. Skills and agents are not optional. Whenever a step names a skill, open \`contributing/skills/<name>/SKILL.md\` and follow it yourself, even if your tool did not load it. When a step names an agent, use \`contributing/agents/<name>.md\` as that agent's brief. Never skip a step because a command did not trigger it.
4. Every change starts from a GitHub issue made with its template: New component, New block, New demo flow, Change a component or Visual bug.
5. Follow the flow for the kind of change:
   - New component: \`contributing/commands/component-new.md\`.
   - New block: \`contributing/commands/block-new.md\`.
   - Change or bug fix: the same flow from step 2 with the existing spec. Edit the spec first, as the "Change" section of \`CONTRIBUTING.md\` says (bump \`spec_version\`, recompute the checksum; only the sections you touch must meet today's template, and older gaps are listed in the PR, not fixed in it), then the code.
   - Demo flow (\`apps/demos\`): the "Demo flow" section of \`contributing/docs/BUILD_GUIDE.md\`. Pages are made only from block copies (\`npx @aziontech/ui add <block> --dest src/blocks\`); never edit a copy: change the block in \`packages/ui/blocks/\`, run \`pnpm --filter @aziontech/ui build:catalog\` and copy it again with \`--force\` (commit the copies, not the catalog). Add the route to \`flows.json\` and a task to \`agent-tasks.json\`. If no block draws what a page needs, build that block first with \`block-new\`.
6. Pick the release type honestly; the PR title is the commit release-please reads.
   - \`fix(ui): …\` is a patch: a bug fix that leaves the public API as it is.
   - \`feat(ui): …\` is a minor: a new component or block (it ships as preview), or a new optional prop, event or slot on an existing component.
   - A breaking change to a GA component (a removed or renamed prop, event, slot, value or export; a changed type, default or payload; a new required prop) is a major: put \`!\` in the title (\`feat(ui)!: …\`), ship the migration entry, and prefer a deprecation cycle. A preview component may still change its API in a minor.
   - \`docs(ui): …\` or \`test(ui): …\` releases nothing on its own: a change to examples, docs or tests only.
   - \`check:api-diff\` fails a \`fix\` that changes the API and a breaking change without \`!\`.
7. A component or block PR commits only hand-written source: the spec, the component or block folder, its examples, its test, its locale keys, and for a new component its exports entry, its own \`.size-limit.json\` entry and its own visual baselines. Never commit \`catalog.json\`, \`catalog/\`, \`llms/\`, demo copies, \`*-baseline.json\`, \`api-snapshot.json\`, another entry's budget, \`MAX_ASSERTIONS\` or another component's baselines, and never run \`--update\` or \`--prune\` on a ratchet: \`pnpm sync:base\` settles them on the base after merge.
8. Before the PR, all of these pass: \`pnpm --filter @aziontech/ui gates -- --profile branch\` (the pre-push hook runs it; derived gates there only warn); \`pnpm --filter @aziontech/ui check:change-scope\`; for a demo flow, \`pnpm --filter @aziontech/ui check:demos\`; the \`ui-craft\` review (\`contributing/skills/ui-craft/SKILL.md\`); and the usage check. If a gate also fails on the merge base, do not fix it: list it in the PR under "Pre-existing failures (not fixed here)".
9. Without Claude Code, run \`node contributing/scripts/hooks-on-diff.mjs --base <the branch you started from>\` after every write: it runs the same checks the Claude Code hooks run.
10. Open the PR with the \`contributing/commands/pr-open.md\` flow (signed commits). Never use \`--no-verify\`. If a gate your change broke fails and you cannot fix it, stop and tell me.`
