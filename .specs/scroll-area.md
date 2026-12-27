---
name: scroll-area
category: layout
structure: monolithic
status: implemented
spec_version: 6
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit
checksum: 528e3e7a85128c607097cdb7bdc26fa75562ca1c97f1f679a76bd6a535397869
created: 2026-05-22
last_updated: 2026-12-27
---

# ScrollArea — Component Spec

## Purpose

Structural layout primitive for scrolling regions: native overflow with themed thin scrollbars and keyboard scrolling. With `fade`, the edges that still have content to scroll to fade out, each sized by the distance left on that side (capped at 64px or a sixth of the viewport), so a list reads as continuing past its frame. A sticky header inside the viewport keeps its full opacity; the top fade starts below it.

## When to use

- A region that must scroll inside a bounded box: a navigation list, a panel body, a wide table (`orientation="horizontal"`), a code region (`orientation="both"`).
- A long list whose edges should fade while more content lies beyond them (`fade`).

## When NOT to use

- The region is one of several the reader resizes by dragging: use `resizable`, with a ScrollArea inside a pane if its content overflows.
- It is an application navigation rail: use `sidebar`, which already scrolls its items.
- It is a code sample: use `code-block`, which already scrolls its lines.

## Related

- `sidebar`: scrolls its navigation inside a built-in ScrollArea.
- `code-block`: runs its code lines in a ScrollArea with `orientation="both"`.
- `resizable`: draggable regions; each pane can hold a ScrollArea.

## Best practices

- Give it a bounded height, or a flex parent that constrains it. Without a limit the content never overflows and nothing scrolls.
- While its content overflows, the root is focusable (`tabindex` 0) and scrolls with the arrow keys, Page Up/Down and Home/End. When the content fits, or while it holds a control `Tab` reaches (a link, an enabled button or field, an element with `tabindex` 0, none of them with a negative `tabindex`, inside a closed `<details>` other than its `<summary>`, or hidden by CSS; through the shared `use-holds-tabbable`, whose first answer at mount reads attributes only and which checks rendering from the first resize tick on and whenever the content, a `style` or a `class` changes), the root drops its tab stop, so Tab goes straight to the first control inside and the browser scrolls it into view. Tests: `scroll-area.test.ts` › is no tab stop while it holds a focusable control. Until the root has measured its content (the server markup, before hydration), it keeps the tab stop, so a prerendered region that overflows is never unreachable by keyboard. Set `aria-label` when no visible heading names the region.
- Pass `tabindex="-1"` only when the content is itself focusable and keyboard users can already reach all of it.
- Match `orientation` to the overflow axis: `vertical` clips horizontal overflow, and `horizontal` clips vertical overflow.

## Usage

```vue
<script setup>
  import ScrollArea from '@aziontech/ui/scroll-area'
</script>

<template>
  <ScrollArea
    aria-label="Recent activity"
    orientation="vertical"
    fade
    class="max-h-80"
  >
    <ul>
      <li>Deploy finalized</li>
      <li>Domain attached</li>
      <li>Cache purged</li>
    </ul>
  </ScrollArea>
</template>
```

## Props

| Prop          | Type                                   | Default      | Required | JSDoc                                                                                                     |
| ------------- | -------------------------------------- | ------------ | -------- | --------------------------------------------------------------------------------------------------------- |
| `orientation` | `'vertical' \| 'horizontal' \| 'both'` | `'vertical'` | false    | Scroll direction: `vertical` (lists, sidebars), `horizontal` (wide tables), `both` for two-axis overflow. |
| `ariaLabel`   | `string`                               | `''`         | false    | Accessible name when the region is not labelled by visible text; omit when content provides context.      |
| `fade`        | `boolean`                              | `false`      | false    | Fades the edges that still have content to scroll to, sized by the distance left on each side.            |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes |
| --------- | ----- | ----- |
| `default` | —     | —     |

## States

- Visual states: `default`, `focus-visible` (while the viewport is a tab stop)
- `data-fade` is present while `fade` is on and at least one edge has content beyond it; the per-edge fade lengths are exposed as `--scroll-area-fade-top|bottom|left|right` on the root. The left and right lengths are physical edges, read from the viewport's computed direction: in right-to-left the start is the right edge, so at the start the left edge fades and the right edge does not.

## Motion & Animations

_none_

## Tokens

| Region     | Token (TOKENS.md)      |
| ---------- | ---------------------- |
| typography | .text-body-sm          |
| surface    | `var(--bg-surface)`    |
| text       | `var(--text-default)`  |
| spacing    | `var(--spacing-3)`     |
| shape      | `var(--shape-control)` |
| ring       | `var(--ring-color)`    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring-offset`; with `fade`, whose mask would hide an outer ring, a 2px `inset-ring-2` in `--ring-color` instead.
- Keyboard map: `Tab` reaches the viewport while it is a tab stop (see Best practices); on the focused viewport `ArrowUp`/`ArrowDown` scroll 40px and `PageUp`/`PageDown` one viewport height vertically, `Home`/`End` jump to the top/bottom, and `ArrowLeft`/`ArrowRight` scroll 40px horizontally, each only along an axis the `orientation` scrolls; keys pressed on a control inside are left to that control, and a key with `Alt`, `Ctrl` or `Meta` to the browser (`Alt` + `ArrowLeft` goes back).
- ARIA: the viewport sets only `aria-label` (from the prop), `tabindex`, and `role="region"` when `ariaLabel` is set (a name on a role-less `div` is not exposed; a named, focusable scroll region is the APG pattern). Every other consumer attribute (`role`, `aria-*`, `id`, listeners) is forwarded to it, so a log body can be `role="log"` with `aria-live`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: not applicable, the scroll region is a focus stop, not a control; it scrolls by touch.

## Examples

- Default: `orientation="vertical"`, the default: a deployment log.
- Horizontal, Both: one example per remaining `orientation` value.
- Fade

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
