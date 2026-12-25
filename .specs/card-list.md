---
name: card-list
category: data
structure: monolithic
status: implemented
spec_version: 11
template: 2
checksum: 3190eb0d6691ce91c21d112037989d72a2cf4be9401908bab42e00e137b10373
created: 2026-11-11
last_updated: 2026-12-18
---

# CardList — Component Spec

## Purpose

Use CardList to show a collection of records as selectable cards instead of table rows; for one bordered box use Card, and for the frame of a dashboard chart use ChartCard.

A collection shown as cards, after Cloudscape's cards: one card per item, named by its `header` slot, with the item's fields in the default slot. It follows Cloudscape's collection model, `items`, `itemKey`, `selectedKeys` (a key array), which is not yet the same as Table's (`data`, `rowKey`, `rowSelection` record); `useCollection` binds it through `cardListProps`, and selection (single or multiple, with a visible select-all) survives paging. Four cards a row in a wide container, then three, two and one as the container narrows.

## When to use

- Items people recognise by a few fields or a picture rather than compare column by column (applications, templates, environments).
- The card form of a list page (`view/view-card`), filtered and paged by `useCollection`.

## When NOT to use

- Records compared, sorted or scanned across many fields: use `table`.
- A fixed marketing grid of features or links: use `card-grid`.
- A single content box: use `card`.

## Related

- `use-collection`: filters, pages and selects; `cardListProps` is the binding.
- `table`: the same collection as rows; same item and selection model.
- `property-filter`, `collection-preferences`, `pagination`: the controls around it.
- `card`: one standalone card.
- `list-state`: draws the loading, failed and empty states; pass `loading` and `error` here instead of placing a ListState or an EmptyState beside the list.

## Best practices

- Put the item's name, as a link to the item, in the `header` slot: it also names the selection control.
- Keep each card to a handful of label and value pairs; let `collection-preferences` choose which.
- Use `selectionMode="multiple"` only when a bulk action exists next to the list.
- Pass items typed with your own interface (`Domain[]`): the slots read `item.name` with that type, so never cast `item` in a slot or widen the items to `Record<string, unknown>[]`.

## Usage

```vue
<script setup>
  import CardList from '@aziontech/ui/card-list'

  const items = [
    { id: 'a', name: 'storefront', domain: 'shop.example.com' },
    { id: 'b', name: 'checkout', domain: 'pay.example.com' }
  ]
</script>

<template>
  <CardList :items="items">
    <template #header="{ item }">{{ item.name }}</template>
    <template #default="{ item }">{{ item.domain }}</template>
  </CardList>
</template>
```

## Props

| Prop            | Type                               | Default  | Required | JSDoc                                                                                            |
| --------------- | ---------------------------------- | -------- | -------- | ------------------------------------------------------------------------------------------------ |
| `items`         | `TItem[]`                          | `[]`     | false    | The items, one card each.                                                                        |
| `itemKey`       | `string`                           | `'id'`   | false    | Field that identifies an item; selection keys read it.                                           |
| `selectionMode` | `'none' \| 'single' \| 'multiple'` | `'none'` | false    | No selection, one card, or several cards with a select-all above them.                           |
| `loading`       | `boolean`                          | `false`  | false    | Shows placeholder cards and sets aria-busy while true.                                           |
| `loadingFields` | `number`                           | `3`      | false    | Label and value rows each placeholder card draws while loading; match the fields the cards show. |
| `error`         | `string`                           | `''`     | false    | Message of a failed load, shown in a danger state in place of the cards. Empty shows the cards.  |
| `ariaLabel`     | `string`                           | `''`     | false    | Accessible name of the list. Empty uses the locale catalog.                                      |

The component is generic over the item: `TItem extends object`, inferred from `items` (default `Record<string, unknown>`), so the `header` and `default` slots receive `item` typed as the consumer's own interface. Types (exported from `@aziontech/ui/card-list`): `CardListSelectionMode = 'none' | 'single' | 'multiple'`; `CardListItemSlotProps<TItem> = { item: TItem; index: number; selected: boolean }`.

## v-model

- **`v-model:selected-keys`**: `string[]`, default `[]`. Keys (`item[itemKey]`) of the selected cards; keys of items not on the current page are kept. The select-all is scoped to the page: it checks and toggles the cards rendered (`items`), and its label says so (`Select all on this page`), so a paged list never claims more than it selects.

## Events

| Event   | Payload               | Notes                                                                                                                        |
| ------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `retry` | `(event: MouseEvent)` | Try again was pressed in the failed state; the app reloads the items. The button shows only when the app listens to `retry`. |

`update:selectedKeys` (payload `string[]`) comes from `v-model:selected-keys` (see v-model above).

## Slots

| Slot      | Scope                          | Notes                                                 |
| --------- | ------------------------------ | ----------------------------------------------------- |
| `header`  | `CardListItemSlotProps<TItem>` | Card title; names the card and its selection control. |
| `default` | `CardListItemSlotProps<TItem>` | Card body: the item's fields.                         |
| `empty`   | —                              | Shown when there are no items.                        |

## States

- Visual states: `default`, `selected`, `loading`, `empty`, `error`
- Load states (decision R1-L7-3, roadmap 1.11): precedence is loading, then error, then the cards or empty. `loading` draws two rows of placeholder cards (six in the markup; the cards past the second row are hidden at one and two columns) and sets `aria-busy`. Each placeholder card has the card anatomy: a title bar (with a selection-control square when `selectionMode` is not `none`) over `loadingFields` label and value pairs in a 2:3 grid, so the grid keeps its height when the cards arrive; with `selectionMode="multiple"` a placeholder select-all row (`__select-all-loading`, `aria-hidden`) holds the select-all's place. Loading, empty and failed keep one box: each state is as tall as the two placeholder rows for `loadingFields`, and at least 15rem (`--card-list-state-height` on the root), and the empty and failed blocks centre in it, so the list does not jump when the load ends or fails (R2-E3-1). The states render through the shared `ListState` part at `size="medium"` (test id `__state`, so `__state__loading`, `__state__error`, `__state__retry`, `__state__empty`), the list state contract every Azion UI list follows: the placeholder cards sit in its `loading` slot, and it announces each state through the page announcer. Empty (no data) draws ListState's neutral block (`az-layout-grid`, `cardList.emptyTitle`, `cardList.emptyDescription`), or the `empty` slot through ListState's `empty` slot. A failed load (`error` set) is never shown as empty: the cards and the select-all give way to ListState's danger block (`role="none"`, announced through the page announcer) with `cardList.errorTitle` as `errorTitle`, the `error` message and a secondary Try again button that emits `retry`, shown while the app listens to it. No match: CardList has no search or filter of its own, so a filter the app applies that matches nothing is the empty state, with no-match copy passed through the `empty` slot. Not enough data: one card is still data, so there is no separate not-enough-data state.
- `data-state` on each card: `selected` | `unselected`; `data-selected` when selected
- `data-selection` on the root mirrors `selectionMode`; `aria-busy` while loading

## Motion & Animations

| Trigger          | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ---------------- | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| selection change | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region           | Token (TOKENS.md)        |
| ---------------- | ------------------------ |
| card surface     | `var(--bg-surface)`      |
| card border      | `var(--border-default)`  |
| selected border  | `var(--border-selected)` |
| selected surface | `var(--bg-selected)`     |
| padding          | `var(--spacing-md)`      |
| gap              | `var(--spacing-sm)`      |
| shape            | `var(--shape-card)`      |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: owned by the checkbox, the radio and the links in the header slot.
- Keyboard map: `Tab` moves through the select-all, each card's control and its content; `Space` toggles a control. In single mode the radios are one group with one tab stop: arrow keys move the selection from card to card (the APG radio group).
- ARIA: the cards are a named `list` of `listitem`s; each checkbox is labelled by its card's header (`aria-labelledby`), and in single mode one `RadioGroup` (`role="radiogroup"`, named like the list by `ariaLabel` or `cardList.label`) wraps the list, and each card's `RadioGroup.Item` has no label text and forwards `aria-labelledby` (the header id) to its radio; the select-all has a visible label; the root sets `aria-busy` while loading.
- Selection is never conveyed by color alone: the control is checked.
- Contrast ≥4.5:1 (text) and ≥3:1 for the selected border.

## Internationalization

| Key                         | English source              | Override prop |
| --------------------------- | --------------------------- | ------------- |
| `cardList.label`            | Items                       | `ariaLabel`   |
| `cardList.selectAll`        | Select all on this page     | —             |
| `cardList.emptyTitle`       | No items yet                | `empty` slot  |
| `cardList.emptyDescription` | Items you create show here. | `empty` slot  |
| `cardList.errorTitle`       | Could not load the items    | —             |
| `listState.retry`           | Try again                   | —             |

- Formatting: none; the slots format the item's fields.

## Right-to-left

- Layout: logical utilities only; the checkbox and the single-mode radio both sit at the end of the header row.
- Icons: none of its own.
- Keyboard: no arrow-key navigation of its own.
- User data: the slots isolate user data (`<bdi>` around domains in the examples).

## Responsive

- Container queries: `@container/card-list`; one column below `@xl` (644 px), two from `@xl`, three from `@4xl` (1024 px), four from `@6xl` (1388 px), so a card is never narrower than about 310 px.
- Narrow (≤ 640 px or a narrow container): one card a row at full width.
- Touch: the checkbox and radio grow their hit area on `pointer: coarse` (from the inputs); nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: 11.7 KB gzip for `./card-list` (it carries `checkbox`, `radio-group`, `skeleton` and `list-state`, whose `empty-state` loads on demand) in `.size-limit.json`.
- Runtime budget: a page of cards (≤ 100) renders in one frame; paging is the answer to more. Above 120 items the cards mount in chunks of 60 as the list scrolls near them (`useLazyChunks`; a full-row placeholder holds the place of each chunk not yet mounted). Selection is looked up in a `Set` built once per change, so select-all and each card's selected state cost O(1) per card. The `CardList with 1k items: mount and select all` scenario of `performance.test.ts` holds an unpaged list to its budget in `perf-budgets.json`.
- Heavy parts: none.

## Examples

- Default: four cards, no selection.
- Selectable: bound to `useCollection` with multiple selection and pagination; justified because the binding is the main use.
- SingleSelection: `selection-mode="single"`: one radio per card and no select-all; justified because the single mode changes the control and drops the select-all.
- Loading: placeholder cards while `loading`.
- Empty: the `empty` slot replacing the default empty state; justified because `empty` is a state the component owns.
- Error: `error` set after a failed load: the danger state with the message and a Try again button bound to `@retry`, which clears the error and shows the placeholder cards; justified because a failed load is never shown as empty (roadmap 1.11).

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
