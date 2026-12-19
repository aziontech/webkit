---
title: "List State"
description: "The loading, empty, no-match and error rows every component showing a list shares: Select, MultiSelect, Combobox, Command, DropdownMenu, Tree, TransferList, Table and DataTable."
import: "@aziontech/ui/list-state"
structure: monolithic
stability: preview
url: https://design.azion.run/components/list-state
md_url: https://design.azion.run/components/list-state.md
json_url: https://design.azion.run/components/list-state.json
---

# List State

> The loading, empty, no-match and error rows every component showing a list shares: Select, MultiSelect, Combobox, Command, DropdownMenu, Tree, TransferList, Table and DataTable. It is the one rendering of the list state contract. It takes the contract's props (`loading`, `error`, `moreRows`, `loadingMore`, `emptyTitle`, `emptyDescription`, `noMatch`, `noMatchDescription`) plus the number of rows the list shows (`count`) and whether a search narrows it (`filtered`), decides which one state to show, renders it and announces it through the page's one live region.

- Import: `import ListState from '@aziontech/ui/list-state'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [list-state.json](list-state.json)

It shows, in this order: the loading row, the failed row with Try again (`retry`), the no-data or no-match message (the no-match one with the host's way out, such as Clear search or Clear filters, in the `no-match-actions` slot), and after the rows the loading-more row or a Load more button (`load-more`). It fetches nothing: the app owns the data and answers the two events. Cloudscape gives every collection component the same `statusType` (`loading`, `error`, `finished`) with `loadingText`, `errorText`, `recoveryText` and `onLoadItems`; shadcn leaves the states to the app. ListState is the Cloudscape coverage with our prop names, in one part a component composes instead of a copy per component. What it replaces: the hand-made loading, error and empty rows of Combobox, MultiSelect, Select, Tree and TransferList, and `CommandEmpty`'s text, are rebuilt on it in the pickers lane of run R1. `DataTableStates` (failed and empty) is rebuilt on it in the table lane, and `DataTableEmpty`'s no-match block with Clear filters renders through it (run R2, `no-match-actions`); `DataTableLoadMore` keeps its scroll-triggered loading and its end line, which a click-only part does not cover, and is the one load-more part a virtual table uses. **Logic.** The decision lives in the shared `useListState` composable, delivered with this part: `useListState({ loading, error, count, filtered?, loadingMore?, messages })` returns a read-only `view` (`loading`, `error`, `empty`, `no-match` or `ready`) and speaks each change through `useAnnouncer`.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import ListState from '@aziontech/ui/list-state'

  const items = ref([])
  const loading = ref(true)
  const error = ref('')
</script>

<template>
  <ul>
    <li
      v-for="item in items"
      :key="item.id"
    >
      {{ item.name }}
    </li>
  </ul>
  <ListState
    :loading="loading"
    :error="error"
    :count="items.length"
    empty-title="No regions yet"
    @retry="loading = true"
  />
</template>
```

## When to use

- Inside a component that shows a list, below or in place of its rows, to render the list's loading, failed, empty, no-match and load-more states.
- In an app's own list (a custom picker, a feed of cards, a sidebar of chats) that wants the same states, words and announcements as the library's lists.
- Whenever the code around a list would otherwise branch on `loading`, `error`, `items.length === 0` or a search with no results: pass those values to ListState and let it pick the state.

## When not to use

- A page or region with nothing in it that is not a list (a chart box, a chat before its first message, a not-found page), or a first-run empty page whose call to action sits outside the list frame: use `empty-state` directly.
- An inline warning about content that is present: use `alert`.
- A list component of Azion UI (Select, Command, Tree, Table, DataTable, CardList, ConversationHistory…) already renders ListState: pass the list state props to it instead of placing a second one beside it.

## Do

- Pass the contract props straight through from the component's own props; pass `count` as the number of rows on screen now, and `filtered` while a search or filter narrows them.
- Use `size="small"` inside a picker panel (Select, Command, DropdownMenu): one line per state. Use `medium` for a table, a tree or a transfer list.
- Give a no-match state its way out: a Clear search or Clear filters button in `no-match-actions` (`Button` `secondary` `small` at `medium`, `ghost` `small` at `small`); the host owns what it clears.
- Keep `error` short and say what failed ("Could not load the regions."); Try again is added for you.
- Place it outside an element with `role="listbox"` or `role="menu"`: its buttons are not options. A table places it after the `table` element, or in a `tr` with one `td` spanning every column.
- Set `aria-busy` on the list element while `loading` or `loadingMore` is on.
- A failed Load more is answered like a failed first load: `retry` repeats the request that failed (the next page when rows are already shown).

## Related

- [empty-state](empty-state.md): the block the `medium` size renders for no data, no match and failed loads; used directly only outside a list.
- [spinner](spinner.md): the loading and loading-more indicator.
- [button](button.md): Try again and Load more.
- [skeleton](skeleton.md): placeholder rows a table passes in the `loading` slot.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `loading` | `boolean` | `false` | The list is loading: the loading row (or the `loading` slot) stands in for every other state. |
| `loadingLabel` | `string` | `''` | Text of the loading row and of its announcement. Empty uses the locale catalog. |
| `error` | `string` | `''` | Message of a failed load. Non-empty shows the failed state with a Try again button that emits `retry`. |
| `errorTitle` | `string` | `''` | Title of the failed state at `medium`, such as what failed to load. Empty uses the locale catalog. |
| `moreRows` | `boolean` | `false` | More rows exist after the last one: a Load more button emits `load-more`. |
| `loadingMore` | `boolean` | `false` | The next rows are loading: a loading-more row replaces the Load more button. |
| `moreCount` | `number` | `0` | Rows the next load brings. Above zero the button reads Load N more; zero reads Load more. |
| `emptyTitle` | `string` | `''` | Title shown when the list has no rows and no search narrows it. Empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `emptyIcon` | `string` | `''` | Azion icon class of the empty state at `medium`, such as `az az-comments`. Empty shows no adornment. |
| `noMatch` | `string` | `''` | Text shown when a search or filter leaves no rows. Empty uses the locale catalog. |
| `noMatchDescription` | `string` | `''` | Supporting line under the no-match text, such as how to widen the search. |
| `count` | `number` | `0` | Rows the list shows now. Zero shows the empty or no-match state; a change while filtered is announced as a result count. |
| `filtered` | `boolean` | `false` | A search or filter narrows the list, so zero rows reads as no match and a new count is announced. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | Heading level of the state titles at `medium`: 2 under the page heading, 3 inside a section or card with its own h2. |
| `size` | `'small' \| 'medium'` | `'medium'` | Size token: `small` is one line per state for a picker panel, `medium` the centred `EmptyState` block for a table or tree. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` | Fired by Try again in the failed state. |
| `load-more` | `(event: MouseEvent)` | Fired by Load more while `moreRows` and not `loadingMore`. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `loading` | — | Replaces the loading row, for placeholder rows (`Skeleton`) that keep the list's shape. |
| `error` | { message: string; retry: (event: MouseEvent) => void } | Replaces the failed state; `retry` emits the `retry` event, as the default Try again does. |
| `empty` | — | Replaces the no-data state (not the no-match state); the default is `emptyTitle` and `emptyDescription`. |
| `no-match-actions` | — | The no-match state's action, such as Clear search or Clear filters, after the text (`small`) or in the block's actions row (`medium`). Not rendered in any other state. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Root: `data-testid` fallback `list-state`, `data-slot="list-state"`, `data-size` mirrors `size`, `data-type` names the state shown (the sort of part rendered, exported as `ListStateType`): `loading`, `error`, `empty`, `no-match`, `load-more`. Nothing renders while the list is ready and has no more rows. `data-state` is not used: it stays reserved for open and closed.
- Order: `loading` wins; then a non-empty `error`; then `count` zero (`no-match` when `filtered`, else `empty`); then `moreRows` or `loadingMore`.
- Load more: the row opens with a divider over the rows and holds one full-width button, `Load N more` when `moreCount` gives the size of the next page, else `Load more`. A host lays the row edge to edge in its panel, so the divider spans the panel and the button's inset matches above and below. While `loadingMore` the same button stays in place in its loading state (`Button` `loading`, `aria-busy`), so focus stays on it; it ignores clicks until the rows arrive.
- Inner test ids and slots: `__loading`, `__error`, `__retry`, `__empty`, `__no-match`, `__load-more`; the four state wrappers and the load-more row carry `data-slot` (`list-state-loading`, `list-state-error`, `list-state-empty`, `list-state-no-match`, `list-state-load-more`).
- Exported types: `ListStateProps`, `ListStateSize`, `ListStateType`, `ListStateHeadingLevel`.
- Announcements (through `useAnnouncer`, never a live region of its own): the loading label when loading starts; the error message when a load fails; the empty title or the no-match text when the list turns empty; the result count when loading ends with rows, when the count changes while `filtered`, and when loading more ends.
- `disabled`, `readonly` and `invalid` do not apply: the part shows the state of a list, it holds no value.

## Accessibility

- Role: none. The root is a plain container, not a `status` region: announcements go through the shared `useAnnouncer` region (one polite region per page) and the part writes no `aria-live` of its own (§ 3.8). The `EmptyState` it draws at size `medium` takes `role="none"`, so its own `status` / `alert` role does not speak the state a second time.
- Focus: Try again is replaced by the loading row when the host starts loading again, so focus moves to the root (`tabindex="-1"`, ring on `focus-visible`) instead of dropping to the page. Load more keeps focus (see States). When the part leaves after the last rows arrive, the host moves focus to the first new row, as `useLoadMore` does.
- Try again and Load more are native `Button`s: `Tab` reaches them, `Enter` / `Space` activate them, and they draw the ring token on focus. Keyboard map: no keys of its own.
- The spinner and the error glyph are `aria-hidden`; the words carry the state.
- The component that hosts it keeps it outside its `listbox` or `menu` element, so the buttons are never children of an options list.

## Right-to-left

- Icons: the alert glyph is not directional.
- User data: the error message renders in `bdi`.

## Responsive

- Container queries: none. The small rows are one line that wraps its text; the medium block is `EmptyState` centred in the width it is given. Stretched by its host (`class="flex-1"` in a column that fills the page or a card), the medium failed, empty and no-match states grow with it and stay centred, so a no-match state fills the space the rows would.
- Touch: the buttons keep the 44 px hit area on `pointer: coarse`; nothing appears only on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; long error messages wrap.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `listState.loading` | `Loading` | `loadingLabel` |
| `listState.loadingMore` | `Loading more` (spoken by the Load more button when `loadingMore` turns on) | — |
| `listState.errorTitle` | `Could not load the list` (the `medium` title over the `error` message; `small` shows the message alone) | `errorTitle` |
| `listState.retry` | `Try again` | `error` slot |
| `listState.loadMore` | `Load more` | — |
| `listState.loadMoreCount` | `Load {count} more` (when `moreCount` is above zero) | `moreCount` |
| `listState.emptyTitle` | `No items` | `emptyTitle` |
| `listState.noMatch` | `No matches` | `noMatch` |
| `listState.count` | `{ one: '{count} result', other: '{count} results' }` | — |

- Formatting: `listState.count` is a plural forms object; `useTranslate` picks the form with `Intl.PluralRules` and writes `{count}` with `Intl.NumberFormat`, both in the provider locale.
- Catalogs: the keys are, `pt-BR.ts` and `es.ts`. `Try again` and `Load more` live in the `listState` namespace rather than `common`: every list says them through this part, so the part's namespace is the one place they are shared.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it when a list has no rows yet: the empty title and its description.

File: `examples/list-state/default.vue`

### Sizes

#### Sizes

One search narrows a picker panel and a list: the no-match state at both sizes. Use small (one line) inside a picker panel and medium (the centred block) under a table or a list; the medium one adds a description and Clear search in `no-match-actions`, which brings the rows back.

File: `examples/list-state/sizes.vue`

### States

#### Loading

Use `loading` while the rows load: the loading row, announced once through the page's live region.

File: `examples/list-state/loading.vue`

#### Error

Use `error` when the load failed: the message shows with Try again, which emits `retry` and loads the list again.

File: `examples/list-state/error.vue`

#### With load more

Use `more-rows` when more rows exist after the last one: rows above a divider and a full-width Load 2 more button (`more-count`); a click emits `load-more`, keeps the button in its loading state and appends the next rows.

File: `examples/list-state/with-load-more.vue`
