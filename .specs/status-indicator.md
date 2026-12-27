---
name: status-indicator
category: feedback
structure: monolithic
status: implemented
spec_version: 12
checksum: 75b5a929687f84acda3d24219c642e73efa90f0d2bf738b8f2e03531c65a9832
created: 2026-05-22
last_updated: 2026-12-27
---

# StatusIndicator — Component Spec

## Purpose

Use StatusIndicator for the current state of one resource (Active, Failed, Deploying) in a table column or detail header: the default answer for 'status'. A category or outcome word is a Tag, a number is a Badge, a level on the critical to info scale is a SeverityTag, and an HTTP code is a StatusCode.

Shows the settled or transitional state of one resource as a colored dot (or a spinner while `loading`) beside a short label: Active, Failed, Paused, Deploying. It is the status column of tables and lists and the status line of a detail header, so it is static text, not a live region.

## When to use

- The state of a resource in a table cell, a list row or a detail header: Active, Failed, Paused.
- A transitional state such as Deploying or Propagating, with `loading`.
- A live state that lasts while you watch it, such as Streaming, Listening or Recording, with `live`: the dot pulses for as long as the state lasts.

## When NOT to use

- A count or a very short label attached to another element: use `badge`.
- A category or result word with an optional icon (Production, Allowed, Owner): use `tag`.
- A page or section notice with copy and actions: use `alert`.
- Measurable progress: use `progress`.

## Related

- `badge`: filled count indicator, usually overlaid on an icon or avatar.
- `tag`: labelled chip for categories and results; never the state of a resource.
- `table`: its `TableCellStatus` preset draws this component in a table cell, with the muted dash for an empty value.
- `spinner`: replaces the dot while `loading` is true.
- `response-loading`: the pulsing dots of a reply on its way, which use the same `status-pulse` motion as `live`.
- `progress`: continuous progress instead of a discrete state.

## Best practices

- Always pass `label`. The default is the literal `'Status'`, and the color alone does not carry the meaning.
- Map `severity` to meaning and keep it consistent across the app: `success`, `info`, `warning` and `danger` follow their tokens and `neutral` is muted.
- With `loading`, pass the bare verb (`"Deploying"`). The component appends the ellipsis character (`…`, not three periods) and swaps the dot for a spinner. A label that already ends in `…` or `...` (copy pasted from a design: `"Building..."`) is trimmed first, so it renders `Building…`, never `Building......`.
- `loading` is a wait that ends (Deploying, Building); `live` is a state you are watching (Streaming, Listening). With `live`, pass the label as is: no ellipsis is added. When both are set, `loading` wins.
- It is a non-interactive element with no role, no click and no keyboard behavior. Don't attach handlers to it. When a status change must be announced (a single deploy you are watching), announce it through a toast or a live region the page owns, not by making every indicator live.

## Usage

```vue
<script setup>
  import StatusIndicator from '@aziontech/ui/status-indicator'
</script>

<template>
  <StatusIndicator
    severity="success"
    label="Status"
  />
</template>
```

## Props

| Prop       | Type                                                                     | Default     | Required | JSDoc                                                                                                                                                                             |
| ---------- | ------------------------------------------------------------------------ | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `severity` | `Severity` (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'`) | `'success'` | false    | Severity token driving the status dot color. `Severity` is the shared status scale, exported from this component (and from `badge` and `tag`).                                    |
| `loading`  | `boolean`                                                                | `false`     | false    | Transitional state: a spinner replaces the dot and the label gains a trailing ellipsis (`…`), so pass the bare verb; a trailing `…` or `...` already in the label is not doubled. |
| `live`     | `boolean`                                                                | `false`     | false    | Live state that lasts while it is watched (Streaming, Listening): the dot pulses until it turns false. Ignored while `loading`.                                                   |
| `label`    | `string`                                                                 | `''`        | false    | Visible label text. Empty uses the locale catalog (`Status`).                                                                                                                     |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `loading`, `live`
- Baseline: the label sets the indicator's baseline, so beside other text it sits on the same line with the dot and with the spinner, and the line does not grow. Tests: `status-indicator-alignment.test.ts`.
- Narrow container: the indicator shrinks to its container and the label ends in an ellipsis instead of overflowing.

## Motion & Animations

| Trigger | Animation / Transition | Token          | Reduced-motion fallback      |
| ------- | ---------------------- | -------------- | ---------------------------- |
| `live`  | `animate-status-pulse` | `status-pulse` | `motion-reduce:animate-none` |

## Tokens

| Region     | Token (TOKENS.md)                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- |
| typography | .text-body-sm                                                                                                             |
| text       | `var(--text-default)`                                                                                                     |
| spacing    | `var(--spacing-xs)`                                                                                                       |
| shape      | `var(--shape-control)`                                                                                                    |
| dot        | `var(--success-mark)`, `var(--info-mark)`, `var(--warning-mark)`, `var(--danger-mark)`; `var(--text-muted)` for `neutral` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.1 AA)

- Visible focus: not applicable: the indicator is not focusable.
- Keyboard map: none, the indicator is not focusable.
- ARIA: no role on the root. It is plain text (the dot is `aria-hidden`; the label carries the meaning), because a table of 1k rows would otherwise hold 1k live regions and announce every change. `aria-busy="true"` while `loading`. Tests: `src/test/live-regions.test.ts`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: not applicable, the indicator is not interactive.
- Forced colors: the dot opts out of forced colour adjustment and paints `CanvasText`, so it stays visible when backgrounds are forced to `Canvas`; the severity is still carried by the label text, never by the dot's colour alone. Tests: `src/test/forced-colors.test.ts`.

## Examples

- Default
- Neutral: `severity="neutral"` for a resource that is off on purpose, such as Stopped.
- Info: `severity="info"` for a resource that is changing but needs no action, such as Updating.
- Warning: `severity="warning"` for a resource that works but needs attention, such as Degraded.
- Danger: `severity="danger"` for a resource that is down, such as Failed.
- Loading
- Live (justified: the pulsing dot is a distinct state from `loading`, and the docs page is where its difference is seen)

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const variantClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
