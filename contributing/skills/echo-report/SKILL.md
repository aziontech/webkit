---
name: echo-report
description: Re-read every file written this run and diff its content against the spec. Independent parser (cross-check with `validate-spec-compliance.mjs`). Final defensive line.
status: active
last_updated: 2026-12-27
scope: ui
enforced_by: [no-invention, props, emits, slots]
---

# Skill: echo-report

Part of [Build a component or a block](../../docs/BUILD_GUIDE.md), step 5 (build): the guide holds what the step requires and which rule and gate check it; this file holds only how to run it.

## Purpose

After scaffolding + examples + code-connect have written files, this skill re-reads them from disk, re-parses `defineProps` / `defineEmits` / `defineSlots` / example files / `.figma.ts` mappings, and produces a diff against the spec. If `validate-spec-compliance.mjs` (the PostToolUse hook) and this skill **disagree** on any artifact, the run is marked degraded and a human is asked to review.

Two parsers agreeing is the precision boost.

## When to invoke

- Step 7 of `/component-create`, after `code-connect-write` (or its skip).

## Inputs

- The list of files the orchestrator's run log says were written.
- The full text of `.specs/<name>.md`.
- The output of `validate-spec-compliance.mjs` for the same files (passed by the orchestrator).

## Workflow

1. **Re-read** every `<name>.vue`, every sub-component `.vue`, the `examples/<name>/examples.json` with its `.vue` files, and (if present) `<name>.figma.ts`.
2. **Independent parsing.** Do **not** call into `lib/spec.mjs`. Parse with a hand-rolled regex/AST pass:
   - `defineProps<{...}>()` block: list of `{ name, type, optional, default }`.
   - `defineEmits<{ name: [args] }>()`: list of `{ name, payload }`.
   - `defineSlots<{ name(...): unknown }>()`: list of `{ name }`.
   - `defineOptions({ name: '...' })`: component name.
   - `provide(<Key>InjectionKey, ...)` / `inject(<Key>InjectionKey)`: composition marker.
   - Examples: the `examples[]` names in `examples.json` and the props each `.vue` passes.
   - `.figma.ts` (a parserless template): the `// url=`, `// source=` and `// component=` lines, the option keys of every `instance.getEnum(...)`, the names read with `instance.getString(...)` and `getBoolean(...)`, and the exported `id`.
   - The order of the `<script setup>` sections (`contributing/rules/component-structure.md`): report a new file that breaks it; no gate checks it.
3. **Diff against spec.**
   - Props in `.vue` ≠ spec.Props: block.
   - Events in `.vue` ≠ spec.Events: block.
   - Slots in `.vue` ≠ spec.Slots: block.
   - Sub-components: every `<name>-<part>.vue` matches spec.Sub-components.
   - Example names ≠ spec.Examples: block. `examples.json` ships at least as many examples as the spec lists (`check-complete` fails otherwise), the first is `default.vue`, and no file uses a banned example name (`naming.md` § 4).
   - `.figma.ts` enum values (the right side of each `getEnum` map) ≠ spec.Props values: block.
4. **Animations cross-check.** The spec's `## Motion & Animations` section lists the expected `animate-*` / `transition-*` classes per state. Grep the `.vue` files:
   - Every animation class in the spec must appear at least once in the `.vue`.
   - Every animation class in the `.vue` must appear in the spec.
   - Each `animate-*` class on a transformable element must be paired with `motion-reduce:animate-none` or `motion-reduce:transition-none` (or have a same-line escape). When the spec says `_none_`, zero `animate-*` / `transition-*` classes allowed.
5. **Cross-check with the hook.** Compare your diff with the `validate-spec-compliance.mjs` output. Same verdict: run continues. Different verdict: mark the run `degraded` and ask the user to investigate.
6. **Emit the final report** with these sections, in order: Summary, Files created, Exports added, Tokens mapped, Theme gaps, Reused utilities, Pending items, Validation, Accessibility checklist, Usability checklist, Suggested next steps.

## Outputs

- A Markdown report.
- An exit code: `0` (parity), `1` (mismatch, blocks the run), `2` (parser disagreement, degraded run, asks human).

## Rules

- **Do not** use `lib/spec.mjs`. The whole point is an independent parser.
- **Do not** edit any file. This is read-only.
- **Do not** swallow mismatches. Every mismatch is surfaced verbatim.

## Fallbacks

- A file the orchestrator says was written is missing on disk: emit `BLOCKED: file <path> missing`.
- A parser disagrees with the hook on a single field: mark `degraded` and ask for review; do not flip the verdict silently.

## Definition of Done

- [ ] Every file written this run was re-read from disk.
- [ ] Diff against the spec produced.
- [ ] Animations cross-check performed.
- [ ] Cross-check with `validate-spec-compliance.mjs` produced.
- [ ] Final report emitted with the eleven sections above.
- [ ] Exit code reflects the outcome.
