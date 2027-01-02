# The collection: useCollection

What `useCollection` returns, where each part binds, and how the filter, the URL and the preferences
are kept. When the API pages the list, read [Server mode](server-mode.md) too.

## What it returns

A list is a set of items plus five pieces of state (filter, sort, page, selection, preferences) and
every page that keeps them in loose refs gets one of them wrong (a filter that leaves you on page 4, a
selection that forgets the other pages, a sort the URL does not carry). `useCollection` holds all five
and returns props for every component that shows them:

| Return | Bind on | Carries |
| --- | --- | --- |
| `tableProps` | `DataTable` | one page of rows, ordered/visible columns, sorting, pagination, selection, density, wrap, stripes |
| `paginationProps` | `Pagination` | page, total, page size and its options |
| `propertyFilterProps` | `PropertyFilter` | the query, the properties, the match count |
| `filterProps` | `Input` | free text only (`v-model`), for a list too small for properties |
| `preferencesProps` | `CollectionPreferences` | the saved preferences, the columns, the page sizes |
| `cardListProps` | `CardList` | one page of items, the selection mode and keys |

Plus `status`, `totalCount`, `selectedCount`, `selectedItems`, `allMatchingSelected`, and the actions
(`setQuery`, `clearFilters`, `setPage`, `selectPage`, `selectAllMatching`, `clearSelection`, `refresh`, …).

The table stays a renderer: `tableProps` sets `manualSorting` and `manualFiltering`, and
`<DataTablePagination v-bind="paginationProps" manual />` in the `DataTable` `pagination` slot pages it (`manual`:
the table renders the one page it is given). Never also pass `:data`, a non-manual `DataTablePagination` or a
`TableSearch` `v-model` by hand beside it.

## Client mode and server mode

**Client mode**: pass `items` (an array, ref or getter). Filtering, sorting and paging run in memory.

**Server mode**: pass `fetch` instead. It receives `{ filteringText, filter, sort, page, pageSize,
signal }` and resolves `{ items, total }`; the composable tracks `loading` and `error`, debounces the
text (`filtering.debounce`, 300 ms), aborts the previous request through `signal` when a newer one
starts, and ignores a late answer. The page passes the query straight to its API.

## Export

Give `exportItems` to `TableExportButton` (`<TableExportButton :rows="exportItems" />`), so the
export writes every match, not the one page the table holds. In client mode that is the matching items; in
server mode pass `exportAll` (it receives `{ filteringText, filter, sort, scope }` and resolves every
item to write), or the export holds the loaded page only. `exportItems(scope?)` returns the same rows
for a custom export. A Download CSV button outside the table calls
`tableEl.value.exportCsv({ rows: await exportItems() })`.

## State in the URL

**`url: true`** keeps the text (`q`), the tokens (`filter`, `op`), the sort (`sort=-requests,name`),
the page (`page`) and the page size (`size`) in the query string through `history.replaceState`, and
reads them back on load and on back/forward. Other query keys are left alone. Two lists on one page
pass `url: { prefix: 'domains.' }`. With Vue Router, pass `url: { adapter: routerAdapter(useRouter()) }`
(`routerAdapter` from `@aziontech/ui/use-collection`), which also works during server rendering.

## Saved preferences

- **`preferences: { storageKey }`** saves the page size, the visible columns and their order, wrapped
  lines, striped rows, density and the widths of the columns someone resized in `localStorage` under
  that key, read after mount so server and
  client render the same first page. `defaults.columns` hides columns until someone shows them.
- `CollectionPreferences` edits a draft and confirms it; it is the only place those settings change.
  Lock the column that names the row (`hideable: false` on the column shows it `locked` in the panel).

## The same collection as cards

When items are recognised by a few fields or a picture rather than compared column by column, render
`CardList` (`@aziontech/ui/card-list`) with `cardListProps` and a `Pagination` with `paginationProps`. The same
`useCollection` call drives it; the preferences panel then offers `sections: ['page-size', 'columns']`,
the "columns" being the fields each card shows. Name each card in the `header` slot with a link to the
item. Four cards a row in a wide container, one in a narrow one: the grid uses container queries.
