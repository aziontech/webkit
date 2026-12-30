---
name: spec-validate
description: Validate a `.specs/<name>.md` against the schema, the body section rules, and the link to the shared constraints file. Writes the checksum and flips status from draft to approved when valid.
status: active
last_updated: 2026-11-23
scope: ui
enforced_by: [prop-vocabulary, props, styling, migration]
---

# Skill: spec-validate

Part of [Build a component or a block](../../docs/BUILD_GUIDE.md), step 4 (review): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

## Purpose

Decide whether a spec is good enough to drive code generation. The `spec-validator` sub-agent runs this skill at step 4 of `/component-new` (after `spec-reviewer` approves) and at Step 1 of `/component-create`. Validation must be **deterministic**: same spec, same verdict.

## When to invoke

- Step 4 of `/component-new`, once `spec-reviewer` returns `approve`.
- Step 1 of `/component-create <name>` (orchestrator passes the spec content).
- `/component-verify <name>` (manual re-check).
- Hook test suite (against `.specs/__fixtures__/*`).

## Inputs

- The full text of `.specs/<name>.md` (frontmatter + body).
- `.specs/_schema.json` (frontmatter schema).
- `contributing/docs/TOKENS.md` and `contributing/docs/TYPOGRAPHY.md` (to verify Token references).

## Workflow

1. **Parse frontmatter.** Run `validateFrontmatter` from `contributing/hooks/lib/spec.mjs` (the check the hooks and `check:spec-integrity` use; Ajv is not a dependency of the repo). Any violation: fail with its message.
2. **Parse body sections.** Use `contributing/hooks/lib/spec.mjs` to extract the Props / Events / Slots / Sub-components / Tokens tables. Fail if any mandatory section is absent or contains only `TBD`.
3. **Check Props table.** Each row must have all five cells filled. Boolean prop names must not start with `is`/`has`. Visual variant prop must be named `variant` (a sort of part is `type`). Size prop must be named `size`. Every name and value follows [`prop-vocabulary.md`](../../rules/prop-vocabulary.md) (`validate-spec-compliance` and `check:naming` apply the same vocabulary later). JSDoc cell must not be empty. The Default cell must NOT be the string literal `'undefined'` or `'null'` (the quoted text, not the JS value `undefined`): for an optional text prop use `''`, for a genuinely absence-meaningful prop (`open`, `modelValue`, `src`) use unquoted `undefined`. Fail with `FAIL: prop <name> Default is the string 'undefined'; use '' or unquoted undefined` (helper: `defaultCellIsStringUndefined` in `contributing/hooks/lib/spec.mjs`).
4. **Check Events table.** Event names must be kebab-case OR `update:<prop>`. Payloads must be a TypeScript type (no `any`, no empty). An activation event's payload puts the DOM event first, `(event: MouseEvent, item?)` ([`event-payloads.md`](../../rules/event-payloads.md)); a model or value event carries the value only.
5. **Check Slots table.** Slot names must be kebab-case. Scope must be `—` or a typed object.
6. **Check Sub-components.** If `structure: composition`, the Sub-components section must list at least the root + one sub-component. If `structure: monolithic`, the section must be absent.
7. **Check Tokens.** Every "Token (TOKENS.md)" cell must match one of:
   - A generated class starting with `.text-` and present in `contributing/docs/TYPOGRAPHY.md`.
   - A `var(--*)` that exists in TOKENS.md.
     No HEX, no RGB, no Tailwind palette, no external color utility.
8. **Check the template version.** Run `templateSectionErrors(frontmatter, body)` from `contributing/hooks/lib/spec.mjs` (the same check as `pnpm --filter @aziontech/ui run check:spec-template` and the `enforce-spec-exists` hook). A spec with `template: 2` must have `## Internationalization`, `## Right-to-left`, `## Responsive` and `## Performance`, each filled (not empty, not `TBD`, no line left from the template's placeholders). A spec created on or after 2026-11-12 must declare `template: 2`. Specs without `template` (template 1, the specs that predate it) are exempt. Fail with `FAIL: <error>` per finding.
9. **Check the constraints and the history.** Run `constraintsReferenceErrors(body)` and `historyErrors(body)` from `contributing/hooks/lib/spec.mjs` (`check:spec-integrity` runs both). The "## Constraints — DO NOT" section must link [`_constraints.md`](../../../.specs/_constraints.md), the one copy of the constraints, and carry none of its bullets; a limit of this component alone may follow the link. The body must hold no decision, open-question or review section, no decision or audit code and no credit to who decided: the reason goes in `contributing/docs/DECISIONS.md`. Fail with `FAIL: <error>` per finding.
10. **Write checksum.** If all checks pass and the input had `status: draft`, compute the checksum with `bodyChecksum(body)` from `contributing/hooks/lib/spec.mjs` (sha256 of everything after the closing `---` of the frontmatter, normalized to LF; the hooks compare against the same function), write it to the `checksum` field, and flip `status: approved`. Refresh `last_updated`.
11. **Emit verdict.** Print `OK` or a list of failures (one per line, with the failing line number).

## Outputs

- Updated `.specs/<name>.md` (only when input was `draft` and all checks passed).
- A verdict line: `OK` or `FAIL: <reason>` (one per failure).

## Rules

- **Do not** alter the spec body. Only frontmatter (`status`, `checksum`, `last_updated`) may change, and only when all checks pass.
- **Do not** approve a spec whose status is already `approved` or `implemented`; leave it alone, return `OK` (or `FAIL` if body diverges from checksum). An implemented spec is changed in place, not re-approved: see Changing an implemented spec below.
- **Do not** echo TOKENS.md back to the user; just verify references.

## Changing an implemented spec

A change to an existing component never sends its spec back through `draft → approved`. The
author follows the "Change" section of `CONTRIBUTING.md` (owner decision RP-7): keep
`status: implemented`, edit only the sections the change touches (each to today's template), bump
`spec_version` by one, write the `checksum` and `last_updated` with `pnpm --filter @aziontech/ui check:spec-integrity --write <name>`, and run
`spec-reviewer` in change mode. Older gaps in untouched sections are listed in the PR under
"Pre-existing gaps (not fixed here)", not fixed.

When you are asked to validate such a spec (`/component-verify`, or a check after the edit), run
steps 1 to 9 and report, but do not write anything: no status flip, no checksum. A spec without
`template: 2` stays exempt from step 8; never add `template: 2` to it unless all four template-2
sections are filled. Return `FAIL` when the `checksum` no longer matches the body, and say which
command recomputes it.

## Fallbacks

- If `contributing/hooks/lib/spec.mjs` cannot be imported, exit with `FAIL: spec.mjs unavailable`.
- If TOKENS.md is missing, exit with `FAIL: TOKENS.md not found at contributing/docs/TOKENS.md`.

## Definition of Done

- [ ] Frontmatter passes `_schema.json`.
- [ ] Every body section is present and non-`TBD`.
- [ ] Every Tokens entry resolves in TOKENS.md.
- [ ] Template 2 specs fill the four template-2 sections; specs created on or after 2026-11-12 are on template 2.
- [ ] The Constraints section links `_constraints.md` and copies nothing from it.
- [ ] No decision section, internal code or decision credit in the body.
- [ ] On success: `status: approved` with a valid checksum.
- [ ] On failure: nothing written; reasons printed; exit non-zero.
