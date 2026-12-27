---
name: audit-fix
description: Fix a failing `pnpm run check:audit` (the CI step "Audit dependencies") by moving the vulnerable package to its patched version, with a semver guardrail (patch = apply, minor = apply and validate, major = ask first), a workspace override for a transitive package and a dated ignore entry when no fix exists. Emits a status report.
status: active
last_updated: 2026-12-27
scope: ui
enforced_by: [release-types, git-workflow]
---

# Skill: audit-fix

Part of [Build a component or a block](../../docs/BUILD_GUIDE.md), step 8 (gates): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

## Purpose

`pnpm run check:audit` runs `pnpm audit` from the repo root over the whole workspace lockfile. It has no severity floor: an advisory of any level fails it. CI runs it as "Audit dependencies" in the security job of [`governance.yml`](../../../.github/workflows/governance.yml). This skill finds the smallest change that makes it pass.

## When to invoke

- The "Audit dependencies" step fails, or `pnpm run check:audit` exits non-zero.
- `packages/ui/test/standards/supply-chain.test.mjs` fails because an ignored advisory passed its review date.
- Never inside a component or block PR: an audit failure there also fails on the base, so the PR lists it and the fix goes in its own PR against the base branch.

## Semver policy

Compare the resolved version with the lowest patched version.

| Bump | Action |
| --- | --- |
| patch | Apply. |
| minor | Apply, then validate: frozen install, `check:audit` again, and for a runtime or build dependency `pnpm run lint:ui`, `pnpm run typecheck:ui` and `pnpm build:docs`. |
| major | Ask first. Show the advisory, the jump, the project that owns it and whether it runs in an app or only in tooling. Never apply it on your own. For a `0.y.z` package a minor counts as a major. |

If only a major clears the advisory and the answer is no, stop and report. Do not apply a weaker bump that leaves the advisory open.

## Steps

1. **Read the advisories.** `pnpm audit --json` for the facts, `pnpm run check:audit` for the exit code. Exit 0: report it and stop.
2. **For each advisory, find** the package, its resolved version (`pnpm why <pkg> -r`), the patched range and the path. The first path segment is the project that owns it: `.` is the root, otherwise `packages/<name>` or `apps/<name>`.
3. **Pick the lowest published version** that satisfies every advisory for that package (`npm view <pkg> versions`; a dist-tag can point below the newest patch).
4. **Classify it** with the policy above.
5. **Apply it where the package is declared.**
   - A direct dependency: raise its range in the owning project's `package.json`, not in the root. For `pnpm` itself, set the root `packageManager` field to the exact version.
   - A transitive dependency: add or raise an entry in `overrides` in [`pnpm-workspace.yaml`](../../../pnpm-workspace.yaml), with the lowest safe range and a cap below the next major (`">=7.1.0 <8"`). The root `package.json` has no `pnpm` key; do not add one.
6. **Refresh only that part of the lockfile:** `COREPACK_ENABLE_DOWNLOAD_PROMPT=0 pnpm update <pkg> -r --lockfile-only`. A bare `pnpm install` can move every range and makes a noisy diff.
7. **Verify:** `pnpm install --frozen-lockfile`, `pnpm run check:audit` (exit 0) and `node --test packages/ui/test/standards/supply-chain.test.mjs`. An advisory still open goes back to step 3, policy included.

## No fixed version

Only when no published version clears the advisory and the package cannot be dropped, add its GHSA id to `audit.ignore` in `pnpm-workspace.yaml`. The comment above it names the package and range, why it can wait and a `Review by YYYY-MM-DD` date, like the entries already there. `supply-chain.test.mjs` fails once that date has passed; then check again for a fix before moving the date. Ask before you ignore an advisory in a package that ships to apps.

## Report

A table with one row per advisory (advisory, package, owner, current → target, bump, where it was changed, result), the validation commands with their results, every ignored advisory with its date, and anything that waits for a decision.

## Rules

- Never clear an advisory by adding an audit level, removing the step or using `--no-verify`.
- Bump only the packages with an advisory.
- Branch and PR go through [`/branch-create`](../../commands/branch-create.md) and [`/pr-open`](../../commands/pr-open.md); the commit type is `chore`. A change to this file ships in its own PR.
- `pnpm` runs through corepack: when it is not on `PATH`, run `corepack enable`.

## Fallbacks

- The registry cannot be reached: `BLOCKED: audit endpoint unreachable`.
- The patched version needs a newer Node than the repo has: report it, never raise the Node baseline on your own.

## Definition of Done

- [ ] `pnpm run check:audit` exits 0 and the frozen install passes.
- [ ] Every bump is a patch or a validated minor; every major was approved.
- [ ] Every new ignore entry has its package, reason and review date.
- [ ] The lockfile diff holds only the packages with an advisory.
- [ ] The report is given.
