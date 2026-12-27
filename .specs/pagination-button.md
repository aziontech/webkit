---
name: pagination-button
category: data
structure: monolithic
status: implemented
spec_version: 8
checksum: 13c5afd25e2f461070bb03cfa1639df8507cf81f5af2c81bf3c14cab5a396923
created: 2026-11-10
last_updated: 2026-12-27
---

# PaginationButton — Component Spec

## Purpose

PaginationButton is one segment of a pagination's numbers strip. It is a 28px-tall native `button` that renders a page number or a Previous / Next chevron, or (for `type="more"`) an inert, decorative overflow ellipsis (`span`, `aria-hidden`), chosen by `type`. It is the part `pagination` renders in data-driven mode and the one consumers compose by hand in composition mode, where it is reached as `Pagination.Button` (or imported standalone from `@aziontech/ui/pagination-button`). It owns the segment's surface, current-page (`active`) and `disabled` treatment, but not the strip's frame, border or the page state, which belong to the `pagination` root and the consumer.

## When to use

- Compose a custom page strip inside `pagination`'s default slot (composition mode), one button per Previous, page number, overflow and Next.
- Render the current page of a hand-wired pagination with `active`, and the unavailable Previous / Next ends with `disabled`.

## When NOT to use

- You know the item count: pass `total` to `pagination` and bind `v-model:page`; it renders and wires every PaginationButton itself.
- The rows live in a `data-table`: set `paginated` on it instead.
- The control is a previous / next link between documentation pages: use `doc-previous-next`.
- It is a standalone action outside a pagination strip: use `button` or `icon-button`; this button has no radius or frame of its own except at the strip's ends.
- It is a "Load more" control at the end of a list: use `button`.

## Related

- `pagination`: the root that frames the strip and, in data-driven mode, renders these buttons; re-exports this component as `Pagination.Button`.
- `pagination-description`: the page-info text that sits beside the strip.
- `pagination-page-size`: the rows-per-page selector placed in the pagination's `controls` slot.
- `icon-button`: a standalone icon-only action with its own frame and radius.

## Best practices

- Place it only inside `pagination`'s default slot: the strip's border and frame come from the root, and the outer radius is applied through `first:` / `last:`, so only the first and last buttons of the strip round their corners.
- Pass `aria-label` on every `previous` and `next` button: those types render an `aria-hidden` icon only and have no accessible name otherwise. `more` is decorative and hidden from assistive tech, so it takes no `aria-label`.
- Put the page number in the default slot of `type="number"` only; the other types ignore the slot.
- Set `active` on exactly one number button (it sets `aria-current="page"`), and `disabled` on Previous at the first page and Next at the last.
- In composition mode you own every click: listen to `click` and update the page yourself; a `disabled` button never emits it.

## Usage

```vue
<script setup>
  import Pagination from '@aziontech/ui/pagination'
  import PaginationButton from '@aziontech/ui/pagination-button'
</script>

<template>
  <Pagination>
    <PaginationButton
      type="previous"
      aria-label="Previous page"
      disabled
    />
    <PaginationButton
      type="number"
      active
      >1</PaginationButton
    >
    <PaginationButton type="number">2</PaginationButton>
    <PaginationButton type="more" />
    <PaginationButton
      type="next"
      aria-label="Next page"
    />
  </Pagination>
</template>
```

## Props

| Prop       | Type                                         | Default    | Required | JSDoc                                                   |
| ---------- | -------------------------------------------- | ---------- | -------- | ------------------------------------------------------- |
| `type`     | `'previous' \| 'next' \| 'number' \| 'more'` | `'number'` | false    | Button role within the pagination.                      |
| `active`   | `boolean`                                    | `false`    | false    | Marks the current page (filled surface + aria-current). |
| `disabled` | `boolean`                                    | `false`    | false    | Disables interaction and applies disabled tokens.       |

## Events

| Event   | Payload      | Notes                                                                                                                            |
| ------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `click` | `MouseEvent` | Fires on activation. Not emitted while `disabled` (a disabled number also has the native `disabled` attribute), and never for `type="more"`. |

## Slots

| Slot      | Scope | Notes                                                   |
| --------- | ----- | ------------------------------------------------------- |
| `default` | —     | The page number. Rendered only when `type` is `number`. |

## States

- Visual states: `default`, `hover`, `active`, `focus-visible`, current page (`active` prop), `disabled`.
- Root: a native `button` with `type="button"`, or a `span` with `aria-hidden="true"` when `type` is `more` (inert: not focusable, no hover / active layer, no `active` / `disabled` treatment, never emits `click`); attributes (including `aria-label` and `class`) are forwarded to it (`inheritAttrs: false` + `v-bind="$attrs"`).
- `data-type` mirrors `type` (`previous` | `next` | `number` | `more`). `previous` renders `az az-chevron-left`, `next` renders `az az-chevron-right`, `more` renders `az az-ellipsis`; only `number` renders the default slot. `number` and `more` carry `var(--bg-surface)`; `previous` and `next` have no surface of their own.
- `hover` and `active` are two stacked pseudo-element layers (`before:` hover, `after:` active) and are mutually exclusive: pressing hides the hover layer and shows the active layer alone.
- `data-active` is present when `active` is set; it adds `var(--bg-selected)` and a `var(--border-default)` rule on each inline side that faces a neighbouring segment (the strip's own frame draws the top, the bottom and the two outer ends, so the current page never doubles a line), and sets `aria-current="page"`.
- `data-disabled` is present when `disabled` is set; every type gets `aria-disabled="true"`, and a `number` also gets the native `disabled` attribute, while a disabled `previous` or `next` stays focusable and ignores the click, so focus is not lost when Next reaches the last page; it mutes the foreground to `var(--text-disabled)`, shows `cursor-not-allowed`, hides both state layers and keeps the type's own surface.
- Coarse pointer: a `number`, `previous` or `next` button renders an empty `aria-hidden` `span` (`data-slot="touch-target"`) that is shown only under `pointer-coarse:` and extends the hit area vertically to 44 px; the drawn button does not grow.
- Test id: `pagination-button`, inside a `pagination` or outside one; a consumer `data-testid` wins.

## Motion & Animations

| Trigger                        | Animation / Transition                                                                                        | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| active / disabled color change | `transition-colors duration-moderate-01 ease-productive-entrance`                                             | inline                                                 | `motion-reduce:transition-none`                                                |
| hover / active layer           | `before:transition-opacity` / `after:transition-opacity` with `duration-moderate-01 ease-productive-entrance` | inline                                                 | `motion-reduce:before:transition-none` / `motion-reduce:after:transition-none` |

## Tokens

| Region                                    | Token (TOKENS.md)                                       |
| ----------------------------------------- | ------------------------------------------------------- |
| typography                                | `.text-button-lg`                                       |
| size                                      | `--height-control-sm` · `min-w-7` (28px, no horizontal padding)         |
| surface (number / more)                   | `var(--bg-surface)`                                     |
| surface (hover layer)                     | `var(--bg-hover)`                                       |
| surface (active layer)                    | `var(--bg-active)`                                      |
| surface (current page)                    | `var(--bg-selected)`                                    |
| border (current page)                     | `var(--border-default)` · `var(--border-width-default)` |
| text                                      | `var(--text-default)`                                   |
| text (disabled)                           | `var(--text-disabled)`                                  |
| gap (content)                             | `var(--spacing-xs)`                                     |
| shape (first / last button outer corners) | `var(--shape-control)`                                  |
| ring                                      | `var(--ring-color)` · offset `var(--bg-canvas)`         |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring-offset`
- Keyboard map: native button: `Tab` focuses; `Enter` / `Space` activates; a disabled `number` is skipped by `Tab`, a disabled `previous` or `next` keeps its tab stop; the `more` ellipsis is a `span` and never receives focus.
- ARIA: `aria-current="page"` when `active`; `aria-disabled="true"` when `disabled`, plus the native `disabled` attribute on a `number`; the chevron icons are `aria-hidden="true"`, so `previous` and `next` take their accessible name from a consumer `aria-label` (data-driven `pagination` sets one on both); the `more` ellipsis root is `aria-hidden="true"` and decorative, so it needs no name.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons): `var(--text-default)` on `var(--bg-surface)` / `var(--bg-selected)`; disabled uses `var(--text-disabled)`.
- `motion-reduce:transition-none`, `motion-reduce:before:transition-none` and `motion-reduce:after:transition-none` on the state transitions.
- Touch target: drawn 28×28 on every pointer (above the 24×24 minimum of WCAG 2.5.8); on a coarse pointer an invisible `aria-hidden` child (`data-slot="touch-target"`) extends the hit area to 28×44. The width stays 28 because the buttons are butted into the strip (see `pagination`). The inert `more` span has no hit area.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the previous/next chevrons mirror (`rtl:-scale-x-100`).
- Keyboard: arrow keys are handled by `pagination`, swapped under `dir="rtl"`.
- User data: none.

## Examples

- Covered by the `pagination` examples (`packages/ui/examples/pagination/`), which render it inside the full strip. No standalone example: the button is only meaningful inside the pagination's strip, whose frame it does not draw itself.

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
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
