---
title: "Card List"
description: "Use CardList to show a collection of records as selectable cards instead of table rows; for one bordered box use Card, and for the frame of a dashboard chart use ChartCard."
import: "@aziontech/ui/card-list"
structure: monolithic
stability: ga
url: https://design.azion.run/components/card-list
md_url: https://design.azion.run/components/card-list.md
json_url: https://design.azion.run/components/card-list.json
---

# Card List

> Use CardList to show a collection of records as selectable cards instead of table rows; for one bordered box use Card, and for the frame of a dashboard chart use ChartCard. A collection shown as cards, after Cloudscape's cards: one card per item, named by its `header` slot, with the item's fields in the default slot. It follows Cloudscape's collection model, `items`, `itemKey`, `selectedKeys` (a key array), which is not yet the same as Table's (`data`, `rowKey`, `rowSelection` record); `useCollection` binds it through `cardListProps`, and selection (single or multiple, with a visible select-all) survives paging. Four cards a row in a wide container, then three, two and one as the container narrows.

- Import: `import CardList from '@aziontech/ui/card-list'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [card-list.json](card-list.json)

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

## When to use

- Items people recognise by a few fields or a picture rather than compare column by column (applications, templates, environments).
- The card form of a list page (`view/view-card`), filtered and paged by `useCollection`.

## When not to use

- Records compared, sorted or scanned across many fields: use `table`.
- A fixed marketing grid of features or links: use `card-grid`.
- A single content box: use `card`.

## Do

- Put the item's name, as a link to the item, in the `header` slot: it also names the selection control.
- Keep each card to a handful of label and value pairs; let `collection-preferences` choose which.
- Use `selectionMode="multiple"` only when a bulk action exists next to the list.
- Pass items typed with your own interface (`Domain[]`): the slots read `item.name` with that type, so never cast `item` in a slot or widen the items to `Record<string, unknown>[]`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `trackBy` is now `itemKey`.
- `selectionMode` values: `multi` → `multiple`.

## Related

- `use-collection`: filters, pages and selects; `cardListProps` is the binding.
- [table](table.md): the same collection as rows; same item and selection model.
- [property-filter](property-filter.md), `collection-preferences`, `pagination`: the controls around it.
- [card](card.md): one standalone card.
- [list-state](list-state.md): draws the loading, failed and empty states; pass `loading` and `error` here instead of placing a ListState or an EmptyState beside the list.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `TItem[]` | `[]` | The items, one card each. |
| `itemKey` | `string` | `'id'` | Field that identifies an item; selection keys read it. |
| `selectionMode` | `'none' \| 'single' \| 'multiple'` | `'none'` | No selection, one card, or several cards with a select-all above them. |
| `loading` | `boolean` | `false` | Shows placeholder cards and sets aria-busy while true. |
| `loadingFields` | `number` | `3` | Label and value rows each placeholder card draws while loading; match the fields the cards show. |
| `error` | `string` | `''` | Message of a failed load, shown in a danger state in place of the cards. Empty shows the cards. |
| `ariaLabel` | `string` | `''` | Accessible name of the list. Empty uses the locale catalog. |

Two-way values (`v-model:selectedKeys`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` | Try again was pressed in the failed state; the app reloads the items. The button shows only when the app listens to `retry`. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `header` | CardListItemSlotProps<TItem> | Card title; names the card and its selection control. |
| `default` | CardListItemSlotProps<TItem> | Card body: the item's fields. |
| `empty` | — | Shown when there are no items. |

## v-model

- **`v-model:selected-keys`**: `string[]`, default `[]`. Keys (`item[itemKey]`) of the selected cards; keys of items not on the current page are kept. The select-all is scoped to the page: it checks and toggles the cards rendered (`items`), and its label says so (`Select all on this page`), so a paged list never claims more than it selects.

## States

- Visual states: `default`, `selected`, `loading`, `empty`, `error`
- Load states: precedence is loading, then error, then the cards or empty. `loading` draws two rows of placeholder cards (six in the markup; the cards past the second row are hidden at one and two columns) and sets `aria-busy`. Each placeholder card has the card anatomy: a title bar (with a selection-control square when `selectionMode` is not `none`) over `loadingFields` label and value pairs in a 2:3 grid, so the grid keeps its height when the cards arrive; with `selectionMode="multiple"` a placeholder select-all row (`__select-all-loading`, `aria-hidden`) holds the select-all's place. Loading, empty and failed keep one box: each state is as tall as the two placeholder rows for `loadingFields`, and at least 15rem (`--card-list-state-height` on the root), and the empty and failed blocks centre in it, so the list does not jump when the load ends or fails. The states render through the shared `ListState` part at `size="medium"` (test id `__state`, so `__state__loading`, `__state__error`, `__state__retry`, `__state__empty`), the list state contract every Azion UI list follows: the placeholder cards sit in its `loading` slot, and it announces each state through the page announcer. Empty (no data) draws ListState's neutral block (`az-layout-grid`, `cardList.emptyTitle`, `cardList.emptyDescription`), or the `empty` slot through ListState's `empty` slot. A failed load (`error` set) is never shown as empty: the cards and the select-all give way to ListState's danger block (`role="none"`, announced through the page announcer) with `cardList.errorTitle` as `errorTitle`, the `error` message and a secondary Try again button that emits `retry`, shown while the app listens to it. No match: CardList has no search or filter of its own, so a filter the app applies that matches nothing is the empty state, with no-match copy passed through the `empty` slot. Not enough data: one card is still data, so there is no separate not-enough-data state.
- `data-state` on each card: `selected` | `unselected`; `data-selected` when selected
- `data-selection` on the root mirrors `selectionMode`; `aria-busy` while loading

## Accessibility

- Keyboard map: `Tab` moves through the select-all, each card's control and its content; `Space` toggles a control. In single mode the radios are one group with one tab stop: arrow keys move the selection from card to card (the APG radio group).
- ARIA: the cards are a named `list` of `listitem`s; each checkbox is labelled by its card's header (`aria-labelledby`), and in single mode one `RadioGroup` (`role="radiogroup"`, named like the list by `ariaLabel` or `cardList.label`) wraps the list, and each card's `RadioGroup.Item` has no label text and forwards `aria-labelledby` (the header id) to its radio; the select-all has a visible label; the root sets `aria-busy` while loading.
- Selection is never conveyed by color alone: the control is checked.

## Right-to-left

- Icons: none of its own.
- User data: the slots isolate user data (`<bdi>` around domains in the examples).

## Responsive

- Container queries: `@container/card-list`; one column below `@xl` (644 px), two from `@xl`, three from `@4xl` (1024 px), four from `@6xl` (1388 px), so a card is never narrower than about 310 px.
- Narrow (≤ 640 px or a narrow container): one card a row at full width.
- Touch: the checkbox and radio grow their hit area on `pointer: coarse` (from the inputs); nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `cardList.label` | Items | `ariaLabel` |
| `cardList.selectAll` | Select all on this page | — |
| `cardList.emptyTitle` | No items yet | `empty` slot |
| `cardList.emptyDescription` | Items you create show here. | `empty` slot |
| `cardList.errorTitle` | Could not load the items | — |
| `listState.retry` | Try again | — |

- Formatting: none; the slots format the item's fields.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a collection people scan as cards rather than rows: the `header` slot names each card and the default slot lays out its fields. Four columns in a wide container, then three, two and one as it narrows (container queries, not the viewport).

File: `examples/card-list/default.vue`

### States

#### Loading

`loading` while the items load: placeholder cards show and the list sets `aria-busy`.

File: `examples/card-list/loading.vue`

#### Empty

When there are no items yet. The default empty state shows on its own; the `empty` slot replaces it with resource copy and a create action.

File: `examples/card-list/empty.vue`

#### Error

When the load failed: `error` holds the message, and the cards give way to a danger state announced as an alert, never the empty state, with a Try again button that emits `retry` when the app listens to it.

File: `examples/card-list/error.vue`

### Behavior

#### Selectable

When people act on several cards at once. Bound to `useCollection` with multi selection: each card gets a checkbox named by its header, a visible Select all on this page sits above the cards (it selects the cards of the page shown), and the selection survives paging.

File: `examples/card-list/selectable.vue`

#### Single selection

When people pick exactly one card, such as a plan. `selection-mode="single"` with `v-model:selected-keys`: one radio per card named by its header, and no Select all.

File: `examples/card-list/single-selection.vue`
