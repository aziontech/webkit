# AGENTS.md

Azion UI has two audiences, and each has one door. Any coding agent works with both (Claude Code,
Codex, Cursor, Copilot, Gemini); nothing depends on one vendor.

| You are                                                                           | Your door                                                                                                                                                                                                                                                        | Where the material lives                                                                                                                 |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Using Azion UI**: building an app on it (a person or an agent)                  | Run `npx @aziontech/ui init` in the app. It writes an Azion UI block into the app's `AGENTS.md`, which sends the agent to the `azion-ui-usage` skill, then to the pattern for the job; the MCP server `@aziontech/ui-mcp` answers component and block questions. | In the npm package: `skills/` (patterns and working steps), `rules/`, the catalog and `llms/`. Nothing from this repo's `contributing/`. |
| **Improving Azion UI**: adding or changing components, blocks, tokens (this repo) | This file, then [`contributing/AGENTS.md`](./contributing/AGENTS.md).                                                                                                                                                                                            | `contributing/` (rules, skills, commands, agents, hooks, docs) and `.specs/`. Never shipped.                                             |

If you are building an app, stop here and follow the first door.

**Any agent, same flow.** Without slash commands or hooks (Codex, Cursor, Copilot, Gemini), ask the
agent to run a command file (`contributing/commands/component-new.md`), check its writes with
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
4. What to regenerate when Azion UI changes, the gates and the lifecycle: [`CONTRIBUTING.md`](./CONTRIBUTING.md).
5. The plan: [`ROADMAP.md`](./ROADMAP.md).
