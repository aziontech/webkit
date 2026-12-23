---
name: pagination
category: data
structure: composition
status: implemented
spec_version: 13
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=483-929
  node_id: 483:929
checksum: edf4beccf144fcc208ecade89fc95193eca2b1db0d5f529acbcdbfef1954bdfe
created: 2026-06-16
last_updated: 2026-12-23
---

# Pagination — Component Spec

## Purpose

Pagination controls for tables and lists, in two modes. **Composition mode** (default): a three-region landmark, page-info text, navigation buttons (Previous / page numbers / overflow / Next), and a rows-per-page selector, wired by hand through slots, with the consumer owning the current page, total, and page-size state. **Data-driven mode**: pass `total` (and optionally `page` / `pageSize`) and the Pagination renders its own info text, Previous / windowed page numbers / overflow ellipsis / Next, and the rows-per-page selector, emitting `update:page` / `update:pageSize` so the consumer can bind state via `v-model`. This component owns markup, tokens, and a11y; the data engine is a small internal page-window calculation: **no external pagination library**. Pairs with the [`Table`](./table.md) component.

## When to use

- Use Pagination to page through the rows of a table or list; alternative versions of one AI response use ResponseBranches.
- A list or table outside `table`'s own footer needs page navigation and a rows-per-page selector.
- You know the item count: pass `total` and bind `v-model:page` / `v-model:page-size`; the component renders the info text, the windowed page numbers and the selector.
- The page strip needs custom content (a different info line, extra controls): compose `Pagination.Description`, `Pagination.Button` and `Pagination.PageSize` through the slots.

## When NOT to use

- The rows live in a data-driven `table`: set `paginated` on the table; it renders this pagination in its footer and wires it for you.
- It is the previous / next pair at the end of a documentation page: use `doc-previous-next`.
- The content loads more as the reader scrolls or clicks "Load more": use a `button` at the end of the list.

## Related

- `table`: renders a wired pagination in its footer when `paginated` is set.
- `doc-previous-next`: previous / next links between documentation pages, not numbered pages of a list.

## Best practices

- Prefer data-driven mode (`total` set); in composition mode the root emits nothing and you own every button's `active` / `disabled` state and every click.
- `page` is 1-based. Changing the page size through the selector emits `update:pageSize` and resets the page to `1`.
- Keep `page-size-options` aligned with what your data source accepts; the default is `[10, 25, 50, 100]`.
- Tune `sibling-count` (default `1`) instead of hiding buttons: it controls how many numbers sit on each side of the current page before the overflow ellipsis.
- Set `aria-label` when a page carries more than one pagination, so each navigation landmark has a distinct name.

## Usage

Composition mode: one import of the root; every part is reached via dot-notation (`<Pagination.Button>`, `<Pagination.Description>`, `<Pagination.PageSize>`). The root binding must be PascalCase (`Pagination`).

```vue
<script setup>
  import Pagination from '@aziontech/ui/pagination'
</script>

<template>
  <Pagination>
    <template #info>
      <Pagination.Description>Showing 1 to 10 of 20 entries</Pagination.Description>
    </template>

    <Pagination.Button
      type="previous"
      aria-label="Previous page"
      disabled
    />
    <Pagination.Button
      type="number"
      aria-label="Page 1"
      active
      >1</Pagination.Button
    >
    <Pagination.Button
      type="number"
      aria-label="Page 2"
      >2</Pagination.Button
    >
    <Pagination.Button
      type="number"
      aria-label="Page 3"
      >3</Pagination.Button
    >
    <Pagination.Button type="more" />
    <Pagination.Button
      type="next"
      aria-label="Next page"
    />

    <template #controls>
      <Pagination.PageSize
        :model-value="10"
        :options="[10, 25, 50, 100]"
      />
    </template>
  </Pagination>
</template>
```

Each sub-component is also a standalone import (`import PaginationButton from '@aziontech/ui/pagination-button'`, …): the tree-shaking path.

Data-driven mode: pass `total` and bind state; the Pagination renders the controls and emits the page/page-size changes:

```vue
<script setup>
  import { ref } from 'vue'
  import Pagination from '@aziontech/ui/pagination'

  const page = ref(1)
  const pageSize = ref(10)
</script>

<template>
  <Pagination
    v-model:page="page"
    v-model:page-size="pageSize"
    :total="200"
    :page-size-options="[10, 25, 50, 100]"
  />
</template>
```

## Sub-components

<!-- Each sub-component lives in its own folder under the root.
     The shared injection-key.ts sits one directory up from each sub-component.
     Per-sub-component props/events are listed here (the root Props/Events/Slots tables
     below describe ONLY the root Pagination element).
     Compound API: index.ts (Object.assign; vue-tsc emits the adjacent index.d.ts at publish time) attaches the sub-components
     to the root as `Pagination.Button` (PaginationButton) / `Pagination.Description` / `Pagination.PageSize`
     (PascalCase root required). No per-component package.json — the root packages/ui/package.json#exports
     map points each public path directly at its source file. See `contributing/rules/compound-api.md`. -->

- `pagination-button/pagination-button.vue`: one segment of the numbers strip, 28px tall with a 28px minimum width and no horizontal padding; it carries no radius of its own except the outer corners at the two ends of the strip (`var(--shape-control)`). Props `type?: 'previous' | 'next' | 'number' | 'more'`, `active?: boolean` (current-page treatment), `disabled?: boolean`. Emits `click: [event: MouseEvent]`. `previous` renders `az az-chevron-left`; `next` renders `az az-chevron-right`; `more` renders `az az-ellipsis`; only `number` renders the default slot: `previous` / `next` are icon-only and take their accessible name from `aria-label`; `more` renders as an inert `span` with `aria-hidden="true"` (not focusable, no state layers, never emits `click`). `number` and `more` carry `var(--bg-surface)`; `previous` and `next` have no surface of their own and read against the strip. Hover/active use the TOKENS.md ghost-layer surfaces and are mutually exclusive (pressing replaces the hover layer rather than stacking on it); `active` uses `var(--bg-selected)` + border; `disabled` keeps the type's own surface and mutes the foreground to `var(--text-disabled)`.
- `pagination-description/pagination-description.vue`: muted page-info text container (default slot), `.text-body-xs` / `var(--text-muted)`.
- `pagination-page-size/pagination-page-size.vue`: rows-per-page selector (native `<select>`), a 28px content box inside its 1px border, so its outer height (30px) equals the bordered numbers strip, `var(--shape-control)` radius, `var(--bg-canvas)` frame over a `var(--bg-surface)` field with `var(--border-default)` border, value `.text-label-sm` muted, `az az-chevron-down`. Props `modelValue?: number`, `options?: number[]` (default `[10, 25, 50, 100]`). Emits `update:modelValue: [value: number]`. Placed in the Pagination `controls` slot.

<!-- Resulting layout:

  packages/ui/src/components/data/pagination/
  ├── pagination.vue
  ├── index.ts              (compound: Object.assign attaches sub-components; vue-tsc emits index.d.ts at publish)
  ├── injection-key.ts
  ├── pagination-button/    { pagination-button.vue }
  ├── pagination-description/       { pagination-description.vue }
  └── pagination-page-size/  { pagination-page-size.vue }

  No per-component package.json. Public exports stay flat: ./pagination (→ index.ts), ./pagination-button, ./pagination-description, ./pagination-page-size -->

`./pagination` also exports `usePaginationContext` and the `PaginationContext` type (`CODE_QUALITY.md` § 3.5); the composable throws outside a `Pagination`. Every part carries `data-slot` with its own name.

## Props

<!-- Root <Pagination> element only. Sub-component props are listed in the Sub-components section. -->

| Prop              | Type       | Default             | Required | JSDoc                                                                                             |
| ----------------- | ---------- | ------------------- | -------- | ------------------------------------------------------------------------------------------------- |
| `total`           | `number`   | `undefined`         | false    | Total item count. When set, the Pagination runs in data-driven mode and renders its own controls. |
| `pageSizeOptions` | `number[]` | `[10, 25, 50, 100]` | false    | Page-size options offered in the rows-per-page selector.                                          |
| `siblingCount`    | `number`   | `1`                 | false    | Page numbers shown on each side of the current page before collapsing into an overflow ellipsis.  |
| `ariaLabel`       | `string`   | `''`                | false    | Accessible name for the navigation landmark. Empty uses the locale catalog (`Pagination`).        |

## v-model

| Model               | Type     | Default | Emits             | Notes                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------- | -------- | ------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:page`      | `number` | `1`     | `update:page`     | Current page, 1-based (data-driven mode), via `defineModel('page')`. Previous / Next / a page number / Arrow keys change it. Unbound, the Pagination keeps the page itself (uncontrolled), so it still moves. An out-of-range page (a URL naming page 9 of 4, a `total` that shrinks under the page) is clamped and emitted, so the bound page always matches the strip; while `total` is `0` the page is left alone. |
| `v-model:page-size` | `number` | `10`    | `update:pageSize` | Rows per page (data-driven mode), via `defineModel('pageSize')`. Changing it through the selector also resets the page to `1`. Unbound, the Pagination keeps the size itself.                                                                                                                                                                                                                                         |

## Events

_None of its own._ The two-way values above are the root's only emits.

<!-- The update events are emitted by the root Pagination only in data-driven mode (when `total` is set). In composition mode the root emits nothing: page changes come from the slotted pagination-button (`click`) and the rows-per-page change from the slotted PaginatorPageSize (`update:modelValue`). -->

## Slots

| Slot       | Scope | Notes                                                                                                                                          |
| ---------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `info`     | —     | Left region: page-info text (typically PaginatorInfo). In data-driven mode, overrides the default "Showing X to Y of Z entries" text.          |
| `default`  | —     | Center region: pagination navigation buttons (composition mode only — ignored in data-driven mode, where the buttons are rendered internally). |
| `controls` | —     | Right region: rows-per-page selector (PaginatorPageSize). In data-driven mode, overrides the internally-rendered selector.                     |

## States

- Visual states: `default`, `hover`, `active`, `focus-visible`, current page (`active` prop), `disabled`
- The page buttons render as one **segmented strip**: a single container carrying the `var(--border-default)` border and the `var(--shape-control)` radius, with the buttons butted against each other at zero gap. Only the two end buttons round their outer corners.
- `data-type` on PaginationButton: `previous` | `next` | `number` | `more`. `number` and `more` carry `var(--bg-surface)`; `previous` and `next` have no surface of their own.
- `hover` and `active` are mutually exclusive: pressing a button drops the hover layer and shows the `var(--bg-active)` layer alone, so the pressed surface reads one step below hover.
- `data-active` on PaginationButton mirrors the current-page `active` prop; `aria-current="page"` set when active.
- `data-disabled` on PaginationButton mirrors the `disabled` prop and `aria-disabled` is set; a disabled number button also gets the `disabled` attribute, while a disabled `previous` or `next` stays focusable (its click is ignored), so focus is never dropped when Next reaches the last page.
- Data-driven mode: `Previous` is disabled on the first page, `Next` on the last; the current page button is `active` (`aria-current="page"`); the overflow ellipsis (`more`) is non-interactive: an `aria-hidden` `span`, out of the tab order, that emits nothing.
- Responsive: the root is the `@container/pagination`. The page list stays whole at every width with a mouse (`siblingCount` already caps it at seven slots, e.g. `1 2 3 4 5 … 60`). On a coarse pointer, a box under 384px drops the siblings (`1 2 3 … 60`, `1 … 30 … 60`), so every button keeps its 44px width; the pages that leave are `data-fit="wide"` and the ellipses that take their place `data-fit="narrow"`, switched in CSS only, and the first, the current and the last page are always there (decision A9-PAG-1); when the box is too narrow for the info text and the controls on one line, the strip and the page-size control wrap together under the info text, aligned to the end.
- Touch: the buttons and the page-size select are drawn 28 px tall on every pointer. On a coarse pointer (`pointer-coarse:`) each button is 44 px wide (the ellipsis, which is not a control, 20 px) and carries an invisible, `aria-hidden` hit area that extends it to 44 px tall, and the select itself grows to 44 px tall inside its 28 px frame, which draws the border, surface and focus ring; the select's text steps up to 16 px (`text-body-md`) so iOS Safari does not zoom the page when it takes focus.

## Motion & Animations

| Trigger               | Animation / Transition                                            | Token  | Reduced-motion fallback         |
| --------------------- | ----------------------------------------------------------------- | ------ | ------------------------------- |
| button hover / active | `transition-colors duration-moderate-01 ease-productive-entrance` | inline | `motion-reduce:transition-none` |

## Tokens

| Region                                         | Token (TOKENS.md)             |
| ---------------------------------------------- | ----------------------------- |
| button label typography                        | `.text-button-lg`             |
| info typography                                | `.text-body-xs`               |
| select typography                              | `.text-label-sm`              |
| surface (number / overflow button)             | `var(--bg-surface)`           |
| surface (current page)                         | `var(--bg-selected)`          |
| surface (hover)                                | `var(--bg-hover)`             |
| surface (active)                               | `var(--bg-active)`            |
| text                                           | `var(--text-default)`         |
| text muted (info / select)                     | `var(--text-muted)`           |
| text disabled                                  | `var(--text-disabled)`        |
| border (numbers strip / current page / select) | `var(--border-default)`       |
| border width                                   | `var(--border-width-default)` |
| gap (inside the numbers strip)                 | `0`                           |
| gap (strip to rows-per-page)                   | `var(--spacing-xs)`           |
| gap (button content)                           | `var(--spacing-xs)`           |
| shape (numbers strip / select)                 | `var(--shape-control)`        |
| ring                                           | `var(--ring-color)`           |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring-offset` on every pagination button.
- Keyboard map: `Tab` moves across buttons and the rows-per-page selector; `Enter`/`Space` activates a button; disabled number buttons and the overflow ellipsis are skipped; a disabled Previous or Next keeps its tab stop. In data-driven mode, `ArrowRight`/`ArrowLeft` inside the button group go to the next/previous page, swapped under `dir="rtl"` (`useDirection`); focus on a number moves with the current page, focus on Previous or Next stays there; an arrow with `Alt`, `Ctrl` or `Meta` is left to the browser.
- ARIA: root `<nav>` with `aria-label` (the `ariaLabel` prop); current-page button sets `aria-current="page"`; in data-driven mode each number button is named from the locale catalog (`pagination.page`, "Page 3") instead of the bare digit; disabled buttons set `aria-disabled` (and `disabled` on number buttons); icon glyphs and the overflow ellipsis are `aria-hidden`.
- Announcements: in data-driven mode a page change (Previous, Next, a number, an arrow key) or a rows-per-page change speaks the new range (`pagination.info`, "Showing 11 to 20 of 30 entries", "of 1 entry" for one) through `useAnnouncer`, the page's one polite live region; the visible range text is not a live region of its own. A DataTable's pagination bar renders this Pagination, so it announces the same way.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: each button is drawn 28×28 with a mouse (above the 24×24 minimum of WCAG 2.5.8) so the strip stays compact in a table footer; on a coarse pointer it is drawn 44 px wide and answers across 44×44, and the page-size select across its full width × 44. The buttons are butted with no gap, so the width is drawn, not added by an invisible layer; the height stays 28 px. When the strip is wider than its box (five pages and both steps on a 320px screen) the buttons share the width evenly instead of overflowing, about 40 px each.
- WAI-ARIA patterns: `pagination` (a named navigation landmark with `aria-current="page"`). Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the previous/next chevrons mirror (`rtl:-scale-x-100`).
- Keyboard: in data-driven mode `ArrowRight`/`ArrowLeft` go to the next/previous page, swapped under `dir="rtl"` (`logicalArrowKey`).
- User data: none.

## Examples

- Default: full pagination with page-info text, Previous/numbers/overflow/Next, and a rows-per-page selector.
- Previous, Next, Number, More: one PaginationButton `type` per example (`previous.vue`, `next.vue`, `number.vue`, `more.vue`); justified because the button types are the core sub-component API and are not all visible in the Default story.
- Active: the current-page (`active`) treatment, file `active.vue`; justified because it is the one state the consumer sets by hand in composition mode.
- Disabled: disabled Previous, number and Next, file `disabled.vue`.
- DataDriven: `total`-driven pagination with `v-model:page` / `v-model:page-size`; justified because the data-driven mode (internal rendering of info text, windowed page numbers, overflow ellipsis, page-size selector) and its emitted events are a distinct API surface from the slot-composition Default story and cannot be exercised there.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + per `type` + per `size` + Disabled, unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export and the root `package.json` main/module point at `index.ts`, `types` at `index.d.ts`. Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
