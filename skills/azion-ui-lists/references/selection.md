# Selection and bulk actions

How a selection survives paging, and where the actions on it live.

## Selection across pages

`selection: {}` (multi) or `selection: { mode: 'single' }`. Selection is a set of keys (`itemKey`, `id` by
default), so it survives paging, sorting and filtering (a filter drops the keys it hides unless
`keepSelection: true`).

## The current page, then every match

- The table's header checkbox (and the visible **Select all rows** above stacked rows) selects the
  **current page**.
- After the page is selected, offer **Select all N items** bound to `selectAllMatching()`: in client mode
  it selects every match; in server mode it sets `allMatchingSelected`, counts `totalCount` minus the
  rows unticked since, and the bulk action sends the query instead of a list of keys.
- The bulk action's label counts the selection (`Delete (3)`) and is disabled at zero.

## The selection bar

The bulk actions live in `SelectionBar` (`@aziontech/ui/selection-bar`), never in a row drawn by hand
in the table toolbar. It docks to the bottom of the scroll region on the inverted surface with a large
shadow, so the count and the actions stay in reach while the reader scrolls and picks rows.

```vue
<SelectionBar
  v-if="selectedKeys.length"
  :count="selectedKeys.length"
  @clear="selectedKeys = []"
>
  <template #start>
    <Button
      v-if="canSelectAll"
      :label="`Select all ${totalCount} items`"
      variant="ghost"
      size="small"
      @click="selectAllMatching"
    />
  </template>
  <template #actions>
    <Button
      label="Move"
      icon="az az-arrow-right-left"
      variant="outline"
      size="small"
    />
  </template>
</SelectionBar>
```

## Placing and using the bar

- Render it with `v-if` on the count, as the **last child of the page column** (or of the pane the list
  scrolls in). It sticks to the bottom of that region, sits at the bottom of a short list too
  (`margin-top: auto` in a column that fills the region), and takes its own space at the end of a long
  one, so it never covers the last row or the pagination.
- The bar shows the count and Clear selection itself; pass `count` and handle `clear`. `Select all N
  items` goes in `#start`; the actions in `#actions`, `size="small"`, each naming what it does to the
  selection. An action that does not apply takes `disabledReason`; a destructive one opens a
  `ConfirmDialog` that repeats the count.
- Do not restyle it: the inverted surface is the contrast with the canvas in both themes, and the
  buttons inside read on it without classes of their own.
- After the action runs, clear the selection (the bar unmounts) and confirm in a toast, which stacks
  above the bar.
