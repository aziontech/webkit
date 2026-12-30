# What to update when Azion UI changes

Which files a pull request commits, what regenerates what, how a merge settles the derived files and how
messages are translated. Read it before you commit a component or a block, and when you integrate one.

You only write the source. A component or block branch carries only its hand-written source;
derived files and global ratchets are settled once, after merge, on the base branch, by
`pnpm sync:base` (owner decision SRC-1). Nobody rewrites the AI files by hand, and nobody
regenerates them on a component branch.

## What a component or block pull request commits

- **Commit:** the spec, the component or block folder, its examples, its test, its locale keys, and
  for a new component its `package.json#exports` entry and its own `.size-limit.json` entry, and
  its own visual baselines.
- **Never commit:** `catalog.json`, `catalog/`, `llms/`, demo copies and
  `apps/demos/azion-ui.blocks.json`, `azion-ui.sources.css`, any `packages/ui/scripts/*-baseline.json`,
  `api-snapshot.json`, the budget of another entry, `size-budgets-v6.md`, `MAX_ASSERTIONS`,
  `DECISIONS.md` and `ROADMAP.md` (unless the change is that decision), and the baselines of other
  components. The list is `DERIVED_PATHS` and `RATCHET_PATHS` in
  `packages/ui/scripts/lib/derived-paths.mjs`, and `pnpm --filter @aziontech/ui check:change-scope`
  reports a branch that changes one of them, or that spreads over more than one component or block
  (a `Scope-wide: <reason>` commit trailer silences the spread warning). It fetches the base
  first and, when your local base branch is ahead of `origin`, compares against it, so commits
  that are only on your local base are not reported as yours (`--no-fetch` to work offline).
- **Never run on a component branch:** `--update` or `--prune` on a ratchet, `pnpm format` or
  `lint:fix` over the whole tree (format only the files you changed), the root `pnpm gates` (it
  runs the audit), an audit fix, or a raise of another entry's budget. A raise of the component's
  own entry goes in the PR body as a `Budget-raise:` line; the integrator records it.
- **Pre-existing failures:** when a gate fails, run it on the merge base
  (`git merge-base HEAD origin/<base branch>`). If it fails there too, do not fix it: list it in the
  PR under "Pre-existing failures (not fixed here)". This is the "Pre-existing gaps" rule of the
  spec review, applied to code, blocks and gates.
- **Conflicts on rebase:** in a generated file, take the base version and do not regenerate it on
  the branch; `pnpm sync:base` does it after merge.

## What regenerates what

The table says what you write and what is generated from it. The generated column is regenerated
by the integrator on the base, after merge, with `pnpm sync:base`; on a branch the matching gates
only warn (`--profile branch`).

| When you… | You write | Generated (by `pnpm sync:base`, after merge) | CI gate |
| --- | --- | --- | --- |
| Create or change a component or a section | `.specs/<name>.md` (with Purpose, When to use, When NOT to use), the `.vue` and its examples | `catalog.json` imports, with docs and examples | `check:catalog` (fails on a missing doc section), hooks |
| Create or change a block in `packages/ui/blocks/` | `block.json` (`intents` in English and pt-BR, `skills`, `files`), the `.vue`, `sample.ts`, `variants/`, `guidelines.md` | `catalog.json` `blocks`, the demo copies | `check:blocks` (G1), `check:demos` |
| Rename, deprecate or remove a component | The spec, with `deprecated: true` / `replaced_by` | The catalog | `cited-names` (G2) |
| Create or change a skill or a rule | `skills/<name>/SKILL.md` or `rules/<name>.md` at the repo root | The copy in the package (`prepack`) | `cited-names` (G2), `authoring-docs`, `doc-size`, `docs-markdown`, invariant tests |
| Change a token | `packages/theme` | Tokens in the catalog | `validate-tokens` |
| Add or move an export | The flat entry in `packages/ui/package.json#exports` (`build:exports` writes its typed shape on the branch) | `typesVersions`, the runtime `.d.ts` | `exports`, `js-dts` |
| Open a new spec | The spec in `status: draft`, `template: 2`, only on your branch | — | `spec-status` (G3): no draft lands on `main`; `check:spec-template` |
| Release a version | Nothing | The release, by release-please | — |

`pnpm --filter @aziontech/ui build:catalog` writes `catalog.json`, `catalog/` and `llms/`; you may
run it on a branch to see the docs page, then restore those files before you commit. After adding
or moving an export, run `pnpm --filter @aziontech/ui build:exports`: it writes the typed
`{ "types", "default" }` shape the `exports` gate checks.
A block's SFC must pass the consumer lint; legacy findings are frozen in
`packages/ui/scripts/blocks-baseline.json` and can only go down. A block also
follows the data contract (`contributing/commands/block-new.md`, "The data contract"): typed props in,
events out, sample records in `sample.ts` (listed in `block.json` `files`), and variants that
import the primary instead of copying it. Blocks not yet on it are frozen in
`packages/ui/scripts/blocks-data-baseline.json`. A ratchet baseline that a fix shrinks is pruned on
the base by `pnpm sync:base`, not on the branch (in the branch profile a stale entry does not fail).

## Integrate a pull request into the base

The base branch is the one `node packages/ui/scripts/lib/base-ref.mjs` prints (today
`feat/webkit-ai-ready`, `main` after 6.0). After merging a pull request into it, the integrator
settles the derived files and ratchets once:

1. On the base, run `pnpm sync:base` (or `pnpm sync:base -- --check` to see first whether anything
   changed; `--patch <file>` writes the diff).
2. Commit the result with `pnpm sync:base -- --commit` (the fixed message), and record any
   `Budget-raise:` line of the merged PR in `packages/ui/docs/reviews/size-budgets-v6.md`.
3. Push the merge and the sync commit together, so the base is never left out of sync.

The full gates (`pnpm --filter @aziontech/ui gates -- --profile integration`) run on the base, not
on the branch. The `sync-base` workflow runs `pnpm sync:base -- --check --patch` on every push to the
base and opens one issue, "Base branch needs pnpm sync:base", when it is out of sync. Once the
sync-base GitHub App exists, it opens a pull request "chore(ui): sync the base after <sha>" instead
and merges it on its own.

## Translated messages

Opt-in message catalogs are ICU JSON (MessageFormat 1, Format.js "simple" format: one
`"<group>.<key>": "message"` per line) in `packages/ui/messages/<locale>/<catalog>.json`, with
English as the source and pt-BR and es beside it (decisions OD-1201-12, R4-I18N-1). The runtime
fills only plain `{name}` arguments. You edit `messages/en/*.json` and the pt-BR and es files in the
same change, then run `pnpm --filter @aziontech/ui build:messages`, which writes the TypeScript
modules in `src/locales/<catalog>/`; `test/standards/i18n-messages.test.mjs` fails when they drift,
when a locale misses a key or changes a placeholder, or when a message uses ICU syntax the runtime
cannot fill.

The pt-BR and es text is written by AI and has no human reviewer and no translation platform
(owner, 2026-12-16): whoever adds an English string writes its pt-BR and es translations in the same
change, in the product's voice (`skills/azion-ui-microcopy`). A language ships only when it is
complete (OD-1201-13).
