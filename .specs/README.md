# `.specs/` — Component specs

This directory holds one Markdown spec per azion-ui-layer component. **A spec is a contract.** It is reviewed and approved **before any code is written**, and once approved it is the single source of truth that every sub-agent in `/component-create` must obey 1-to-1.

## Why specs exist

A spec keeps the agent from inventing. It lists the props, events, slots, sub-components and tokens, and the generated `.vue` must match it exactly, nothing extra, nothing missing.

How a component is built from its spec, step by step: [`contributing/docs/BUILD_GUIDE.md`](../contributing/docs/BUILD_GUIDE.md).

## Files in this directory

| Path | Purpose |
|---|---|
| `_template.md` | The template: copy it to start a new spec. It holds the frontmatter and every body section; a new spec follows `template: 2`. |
| `_schema.json` | JSON Schema (Draft 2020-12) for the frontmatter. Checked by `contributing/hooks/lib/spec-integrity.mjs`, which `spec-validate`, `enforce-spec-exists.mjs` and `check:spec-integrity` share. |
| `__fixtures__/` | Intentionally invalid specs. The tests prove each one is caught (see its README). |
| `_constraints.md` | The constraints every component obeys, in one copy. Each spec links it from `## Constraints — DO NOT`; always use it, never paste it. |
| `<name>.md` | One per component. Created by `/spec-create`. To see a finished spec, read [`tag.md`](tag.md) (monolithic) or [`dialog.md`](dialog.md) (composition). |

## Lifecycle

```
draft  ──/spec-create──▶  approved  ──/component-create──▶  implemented
```

- **`draft`**: being authored. `/component-create` refuses to run.
- **`approved`**: passed `spec-validator`; the body's sha256 is written to `checksum`. `/component-create` may now run.
- **`implemented`**: files have been written. `checksum` is refreshed; the spec stays editable for follow-up PRs.

A shipped component stays `implemented`.

## How to write a spec

Don't write one by hand for the first time. Run:

```
/spec-create <name>           # interactive — recommended
/spec-create <name> --figma <url>
```

The `spec-creator` sub-agent will ask focused questions (variants, sizes, events, slots, accessibility, examples), cross-reference TOKENS.md and any Figma URL you provide, and write `.specs/<name>.md` with `status: draft`.

Review the draft. Edit anything that's wrong. Then run the `spec-validate` skill: it checks the spec, writes the `checksum` and sets `status: approved`. `/component-create` runs only after that.

## How specs are enforced

| Mechanism | Where it runs | What it blocks |
|---|---|---|
| `spec-validator` sub-agent | Step 1 of `/component-create` | Schema violations, missing JSDoc, kebab-case violations, unknown tokens, no link to `_constraints.md`. |
| `enforce-spec-exists.mjs` | PreToolUse hook on `Write` of any `<name>.vue` | Spec missing, `status ∉ {approved, implemented}`, no link to `_constraints.md`, decision history in the body, body sha256 ≠ frontmatter checksum. `check:spec-integrity` runs the same checks on every spec in CI. |
| `validate-spec-compliance.mjs` | PostToolUse hook on `Write|Edit|MultiEdit` | `.vue` props/events/slots that don't match the spec table 1-to-1. |
| `echo-reporter` sub-agent | Step 7 of `/component-create` | Independent parser cross-check. A mismatch with the hook's parser marks the run as degraded. |

## Legacy components

Components created **before** the spec-driven workflow live in
`contributing/hooks/lib/legacy-components.json`. The two new hooks consult that
whitelist and bypass spec checks for them. **Backfilling specs for legacy
components is intentionally a separate task**: do not mix it with new-component
PRs.

## Editing rules (DO NOT)

- **Do not** delete `_template.md` or `_schema.json`.
- **Do not** paste a constraint from `_constraints.md` into a spec, or drop the link to it. A limit of one component alone is a bullet under that link.
- **Do not** write decisions, open questions, review notes, decision codes or who asked for it in a spec. The spec says what the component is; the reason goes in a row of [`DECISIONS.md`](../contributing/docs/DECISIONS.md) and open work in [`ROADMAP.md`](../ROADMAP.md).
- **Do not** edit TOKENS.md or COMPONENT_REQUIREMENTS.md to "match a spec": the spec is wrong, fix the spec.
- **Do not** commit a spec with `status: draft` to `main`. Drafts are local working state.
