# AGENTS.md

Azion UI has two audiences, and each has one door. Any coding agent works with both (Claude Code,
Codex, Cursor, Copilot, Gemini); nothing depends on one vendor.

| You are                                                                                       | Your door                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Where the material lives                                                                                                                 |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Using Azion UI**: building an app on it (a person or an agent)                              | A new app: `npx @aziontech/ui create <name> --template app` (it copies the demo pages and runs `init`); an existing app: `npx @aziontech/ui init`. Then give your agent the build prompt in [README.md, "Build with Azion UI"](./README.md#build-with-azion-ui). `init` writes the Azion UI block into the app's `AGENTS.md`, which sends the agent to the `azion-ui-usage` skill; the MCP server `@aziontech/ui-mcp` answers demo, block and component questions. | In the npm package: `skills/` (patterns and working steps), `rules/`, the catalog and `llms/`. Nothing from this repo's `contributing/`. |
| **Improving Azion UI**: adding or changing components, blocks, demo flows, tokens (this repo) | This file, then [`contributing/AGENTS.md`](./contributing/AGENTS.md), following the contribute prompt in [`CONTRIBUTING.md`, "Contribute with an AI agent"](./CONTRIBUTING.md#contribute-with-an-ai-agent) (the same text as [README.md, "Contribute to Azion UI"](./README.md#contribute-to-azion-ui)).                                                                                                                                                           | `contributing/` (rules, skills, commands, agents, hooks, docs) and `.specs/`. Never shipped.                                             |

Both prompts are the same text as the Start building and Start contributing cards on the docs home
page (<https://design.azion.run/>).

If you are building an app, stop here and follow the first door.

**Any agent, same flow.** Any agent reads the rules in `contributing/rules/` and the skills in
`contributing/skills/<name>/SKILL.md` itself: when a step names a skill, the agent opens that file and
follows it, and when it names an agent, it uses `contributing/agents/<name>.md` as the brief. Do not
count on a command loading a skill for you; outside Claude Code it does not. Without slash commands
or hooks (Codex, Cursor, Copilot, Gemini), ask the agent to run a command file (`contributing/commands/component-new.md`), check its writes with
`node contributing/scripts/hooks-on-diff.mjs`, or run the whole flow hands-off with
`node contributing/scripts/component-new.mjs <issue> --agent <name>`
([`contributing/README.md`](./contributing/README.md), "Contributing with any agent").

**One folder for any agent.** The contributor material lives in `contributing/`, which every agent
reads. `.claude/` is only the Claude Code adapter: `settings.json` wires the hooks
(`contributing/hooks/`), and `agents`, `commands`, `rules`, `skills` and `AGENTS.md` there are links
into `contributing/`, so Claude Code loads the same files. Never add a file under `.claude/` itself.
`.agents/skills` links to `contributing/skills` for the tools that read that folder. An app gets the
same split: `init` writes the agent files to `.agents/` and the Azion UI block to `AGENTS.md`; only
when the app uses Claude Code does it add short pointer files in `.claude/` and a `CLAUDE.md` that
imports `AGENTS.md`.

**`TOKENS.md` is not a DESIGN.md.** [`contributing/docs/TOKENS.md`](./contributing/docs/TOKENS.md) is
the contributors' guide to the tokens, type, spacing and motion. Azion UI ships no `DESIGN.md` (the
file other tools generate to describe a design to agents): apps get the same facts from
`rules/azion-ui-tokens.md`, the catalog and the MCP `list_tokens` (decision B45).

## Where things live

| Area                                                                      | Audience                              | Ships to npm |
| ------------------------------------------------------------------------- | ------------------------------------- | ------------ |
| `packages/*`                                                              | everyone (the libraries)              | yes          |
| `skills/`, `rules/`, `agents/`, `fragments/`                              | apps that consume Azion UI            | yes          |
| `contributing/` (agents, commands, docs, hooks, rules, skills)            | people and agents developing Azion UI | no           |
| `.specs/`                                                                 | the contract of every component       | no           |
| `apps/docs/`, `apps/demos/`, `apps/visual/`, `lint-canaries/`, `.github/` | docs site, demos, visual suite, CI    | no           |

A skill or rule for building apps goes in `skills/` or `rules/` (`scope: general`). Anything only
Azion UI developers need goes in `contributing/` (`scope: ui`). `test/standards/ai-bundle-boundary`
fails the build when the two mix.

## Start here

1. Read [`contributing/AGENTS.md`](./contributing/AGENTS.md) — monorepo rules, commands, conventions.
2. New component or block: [Build a component or a block](./contributing/docs/BUILD_GUIDE.md), the one
   guide (`/product-ui/build` on the docs site). Its eleven steps run from a request issue to a PR,
   each naming the gate that checks it, with a checklist per kind of piece.
   [`/component-new`](./contributing/commands/component-new.md) (component) and
   [`/block-new`](./contributing/commands/block-new.md) (block) run them and stop on the first
   failure. Nothing under `packages/ui/src/components/` is written without an approved
   `.specs/<name>.md`; the hooks block it.
3. A change to an existing component runs the same flow from step 2 with its spec; every new or
   changed component, example or block goes through the `ui-craft` review before its PR opens.
   Add, Change, Deprecate and Remove: [component lifecycle](./CONTRIBUTING.md#component-lifecycle).
4. Base and scope: every branch starts from the base branch and every PR targets it
   (`node packages/ui/scripts/lib/base-ref.mjs` prints it; today `feat/webkit-ai-ready`, `main` after
   6.0). A component or block branch carries only its hand-written source; derived files (catalog,
   llms, demo copies, ratchet baselines) and global ratchets are settled once after merge, on the
   base, by `pnpm sync:base` (decision SRC-1). Before a push run
   `pnpm --filter @aziontech/ui gates -- --profile branch`; failures the base already has are listed
   in the PR, not fixed.
5. What to regenerate when Azion UI changes, the gates and the lifecycle: [`CONTRIBUTING.md`](./CONTRIBUTING.md).
6. The plan: [`ROADMAP.md`](./ROADMAP.md).
