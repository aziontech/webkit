---
description: Re-run spec compliance + validators on an existing component without writing any files. Use to confirm a freshly-edited `.vue` still matches its spec.
argument-hint: <name>
---

Part of [Build a component or a block](../docs/BUILD_GUIDE.md), step 5 (build): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

You are running `/component-verify <name>`. **You do not write anything.** You re-execute the read-only phases of `/component-create` against an existing component.

**User input:** $ARGUMENTS

## What to do

1. Resolve `.specs/<name>.md`. If absent → exit with the path it expected.
2. Run `spec-validator` (`contributing/agents/spec-validator.md`, skill `contributing/skills/spec-validate/SKILL.md`) on the current spec content, in read-only mode: for an `approved` or `implemented` spec it runs every check and reports without writing. A `draft` spec is not ready to verify → exit and point at `/component-create`. Surface any failures.
3. Recompute `sha256(body)` and compare to frontmatter `checksum`. Mismatch → surface and exit.
4. Resolve the existing component dir at `packages/ui/src/components/<category>/<name>/`. Missing → exit.
5. Spawn `echo-reporter` (`contributing/agents/echo-reporter.md`, skill `contributing/skills/echo-report/SKILL.md`) against the disk files. Surface its verdict (parity / mismatch / degraded).
6. Spawn a sub-agent with the `component-validate` skill (`contributing/skills/component-validate/SKILL.md`): `pnpm lint:ui`, `pnpm typecheck:ui`, `pnpm check:ui:type-coverage`, and the server render of every example (`pnpm --filter @aziontech/ui test:ssr`).
7. Print a one-table summary: spec status, hook verdict, echo verdict, validation pass/fail.

## Rules

- **Read-only.** This command writes nothing — no specs, no `.vue`, no logs (other than a one-line summary in `contributing/logs/<run-id>.jsonl`).
- **No retries on failure.** Surface and exit. The user fixes the divergence (in the spec or in the `.vue`) and re-runs.
- **No sub-agent spawned that writes.** Forbidden: `component-scaffolder` (`contributing/agents/component-scaffolder.md`), `code-connect-writer` (`contributing/agents/code-connect-writer.md`), `spec-creator` (`contributing/agents/spec-creator.md`).
