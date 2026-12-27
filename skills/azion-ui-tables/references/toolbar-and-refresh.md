# In-table toolbar and refresh

The controls inside a table that is its own surface, and how a table whose rows change refreshes.

## When the toolbar sits inside the table

A list page puts its controls **above** the card, in `CollectionControls` bound to
`useCollection` ([List pages](../../azion-ui-lists/SKILL.md)). The in-table toolbar below is for a table that is its own small
surface (a drawer, a panel) and does not page through a collection.

## The order of the controls

```vue list-page.vue
<template #toolbar>
  <div class="flex w-full items-center gap-(--spacing-xs)">
    <TableFilter />
    <TableSearch
      size="large"
      placeholder="Search..."
      class="flex-1"
    />
    <TableRefreshButton />
    <TableExportButton />
    <CollectionPreferences :sections="['columns']" />
  </div>
</template>

<template #filters>
  <FilterMenu.ChipGroup />
</template>
```

Order from start to end: **Filter · Search (`flex-1`) · Refresh · Export · CollectionPreferences**. `TableSearch`
drives the global filter through the injected table context: it needs no `v-model`; bind one only when the page must
seed or read the search text.

## Filters and applied-filter chips

The toolbar is a fixed, ordered set of context-aware controls in the `#toolbar` slot; the
applied-filter chips render in `#filters` via `FilterMenu.ChipGroup` (with no `fields`, it reads the
table, labelled by the fields `TableFilter` registers). `TableFilter` takes the `fields`
(`{ id, label, type, options? }`) and holds the applied filters as its `v-model`; it hosts one of the
two filters, picked by data shape: `type="menu"` (the default) is the `FilterMenu` of facets picked
from known values, and `type="property"` is a `PropertyFilter` for typed conditions with operators
(it shows its own tokens, so it needs no chips row). Columns are chosen in `CollectionPreferences`
(`:sections="['columns']"` for columns only), which reads and writes the table's columns from
context. Do not add your own `Badge` to a filter button: `Button` takes no count.
An applied filter is a `Chip` of the default `variant="filled"` (the grey `--bg-selected` fill),
`clickable` to edit it and `removable` to drop it; a value it could still take is `outline`, and
"Add filter" is `dashed`. Never restyle a chip's fill with a class to get one of those looks.

## Refresh — the button, when it last updated, and auto-refresh

A list whose rows change on their own (deployments, purges, certificates being issued) offers a
refresh, says when it last loaded, and only refreshes by itself when the reader would expect it to.

```vue list-page.vue
<template #toolbar>
  <div class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm text-(--text-muted)">
    <span class="shrink-0">Updated</span>
    <TableCellTime :value="updatedAt" />
  </div>
  <TableRefreshButton :loading="refreshing" />
</template>
```

1. **Keep the rows on screen while refreshing.** Pass `loading` to `TableRefreshButton` (it spins
   and cannot fire twice) and keep the table's own `loading` for a first load with nothing to show;
   the skeleton replacing rows the reader was reading is a jump, not feedback.
2. **Say when it last updated**, relative, beside the button: `Updated` plus `TableCellTime`. It
   re-renders every minute and carries the absolute time on its tooltip.
3. **Auto-refresh is off by default on a list** and the reader turns it on (a `Switch` in the toolbar
   or in `CollectionPreferences`). Turn it on by default only on a live view (a deploy in progress,
   real-time events). Interval: 30 seconds or more for a list, 10 seconds for a live view.
4. **Never disturb the reader.** Skip a tick while the tab is hidden
   (`document.visibilityState`), while a row menu, a popover or an edit is open, or while rows are
   selected. A refresh never moves focus, resets the scroll, the page, the sort or the selection.
5. **Refresh once after the reader's own change** (create, delete, a bulk action), then fall back to
   the rules above.
6. **A failed refresh keeps the stale rows** and says so in an `Alert` above the table
   (`Could not refresh. Showing data from 2 minutes ago.`) with **Try again**; auto-refresh stops until a
   refresh succeeds. A failure is the only refresh outcome a screen reader hears.

`examples/data-table/refresh.vue` is the reference.
