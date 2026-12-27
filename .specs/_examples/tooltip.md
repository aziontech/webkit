---
name: tooltip
category: overlay
structure: monolithic
status: draft
spec_version: 2
figma:
  url: https://figma.com/design/example/?node-id=10-42
  node_id: 10:42
created: 2026-05-22
last_updated: 2026-11-15
---

# Tooltip — Component Spec

> Historical: an early draft that no tool reads. The spec of the real component is `.specs/tooltip.md`.

## Purpose

Surfaces a short hint anchored to a trigger element when the user hovers, focuses, or long-presses it. Use for icon-only buttons, abbreviations, or any control whose meaning is not obvious from its label alone. **Not** for rich content or interactive children — use `overlay/popover` instead.

## Usage

```vue
<script setup>
  import Tooltip from '@aziontech/ui/tooltip'
  import IconButton from '@aziontech/ui/icon-button'
</script>

<template>
  <Tooltip
    content="Delete"
    side="top"
  >
    <IconButton
      icon="az az-trash"
      aria-label="Delete"
    />
  </Tooltip>
</template>
```

## Props

| Prop          | Type                                    | Default     | Required | JSDoc                                           |
| ------------- | --------------------------------------- | ----------- | -------- | ----------------------------------------------- |
| `text`        | `string`                                | `''`        | yes      | Plain text shown inside the tooltip.            |
| `side`        | `'top' \| 'bottom' \| 'start' \| 'end'` | `'top'`     | no       | Side of the trigger the tooltip opens on.       |
| `delay`       | `number`                                | `200`       | no       | Hover-open delay in milliseconds.               |
| `disabled`    | `boolean`                               | `false`     | no       | Disables tooltip activation.                    |
| `open`        | `boolean`                               | `undefined` | no       | Controlled open state. Use with `v-model:open`. |
| `defaultOpen` | `boolean`                               | `false`     | no       | Initial open state when uncontrolled.           |

## Events

| Event         | Payload   | Notes                                            |
| ------------- | --------- | ------------------------------------------------ |
| `update:open` | `boolean` | v-model:open. Fires on open and close.           |
| `show`        | `void`    | Emitted right after the open transition starts.  |
| `hide`        | `void`    | Emitted right after the close transition starts. |

## Slots

| Slot      | Scope | Notes                                                     |
| --------- | ----- | --------------------------------------------------------- |
| `default` | —     | The trigger element. Tooltip anchors to its bounding box. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `disabled`
- `data-state` values: `open` | `closed`
- `data-disabled` mirrors the `disabled` prop
- `data-side`: `top` | `bottom` | `start` | `end`

## Motion & Animations

| Trigger | Animation / Transition    | Token                           | Reduced-motion fallback                |
| ------- | ------------------------- | ------------------------------- | -------------------------------------- |
| open    | `animate-popup-scale-in`  | semantic (150ms · cubic-bezier) | `motion-reduce:animate-none` (instant) |
| close   | `animate-popup-scale-out` | semantic (110ms · cubic-bezier) | `motion-reduce:animate-none` (instant) |

`--popup-origin` is set per instance based on `side` (e.g. `top` → `bottom center`).

## Tokens

| Region             | Token (TOKENS.md)              |
| ------------------ | ------------------------------ |
| typography (label) | `.text-label-sm`               |
| surface            | `var(--bg-canvas-inverted)`    |
| text               | `var(--text-default-inverted)` |
| padding.x          | `var(--spacing-2)`             |
| padding.y          | `var(--spacing-1)`             |
| shape              | `var(--shape-control)`         |
| shadow             | `var(--shadow-md)`             |
| ring               | `var(--ring-color)`            |

## Theme gaps

| Figma variable       | Temporary primitive                  | Follow-up                                                                  |
| -------------------- | ------------------------------------ | -------------------------------------------------------------------------- |
| `tooltip/arrow-fill` | inherits `bg-(--bg-canvas-inverted)` | `TODO: tokenize` (add `--tooltip-arrow` if it ever diverges from surface) |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring-offset` on the trigger.
- Keyboard map: `Tab` focuses the trigger → tooltip opens; `Escape` closes; tooltip never traps focus.
- ARIA: `role="tooltip"` on the panel; the trigger references the panel via `aria-describedby`. `aria-hidden="true"` when `data-state="closed"`.
- Contrast ≥4.5:1 — text against inverted canvas verified in both light and dark modes.
- `motion-reduce:animate-none` on the panel; reduced-motion users get instant show/hide.
- Touch target: the trigger owns it, at least 24 × 24 px with a fine pointer and 44 × 44 px on a coarse pointer.

## Examples

- Default: `default.vue`, the tooltip closed; hover or focus the trigger to see it open.
- Placements: `placements.vue`, the four sides (top, end, bottom, start) side by side, each closed.
- Disabled: `disabled.vue`, the trigger present and the tooltip never opens.

## Constraints — DO NOT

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
