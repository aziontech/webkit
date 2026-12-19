---
title: "Data Table"
description: "The data-driven table: pass `data` + `columns` and it renders the header, rows, selection, sorting, empty / loading / error states itself, through the same `Table` parts (`Table.Header`, `Table.Row`, `Table.HeadCell`,…"
import: "@aziontech/ui/data-table"
structure: monolithic
stability: ga
url: https://design.azion.run/components/data-table
md_url: https://design.azion.run/components/data-table.md
json_url: https://design.azion.run/components/data-table.json
---

# Data Table

> The data-driven table: pass `data` + `columns` and it renders the header, rows, selection, sorting, empty / loading / error states itself, through the same `Table` parts (`Table.Header`, `Table.Row`, `Table.HeadCell`, `Table.Cell`), so its markup, tokens and accessibility are those of [`table`](table.md).

- Import: `import DataTable from '@aziontech/ui/data-table'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [data-table.json](data-table.json)

How it works, in full: [data-table/api.md](data-table/api.md#overview).

## Usage

The engine renders the table from `data` + `columns`; the toolbar controls and cell presets are each their own import (`table-search`, `table-cell-status`):

```vue
<script setup>
  import { ref } from 'vue'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import TableSearch from '@aziontech/ui/table-search'

  const sorting = ref([])
  const selectedKeys = ref([])
  const data = ref([{ id: '1', name: 'acme-prod', status: 'Active' }])
  const columns = [
    { accessorKey: 'name', header: 'Name', sortable: true, grow: 2, frozen: 'start' },
    { accessorKey: 'status', header: 'Status', sortable: true }
  ]
</script>

<template>
  <DataTable
    :data="data"
    :columns="columns"
    sortable
    selectable
    max-height="480px"
    v-model:sorting="sorting"
    v-model:selected-keys="selectedKeys"
    @row-click="(event, row) => console.log(row)"
  >
    <template #title>Workloads</template>
    <template #toolbar>
      <TableSearch placeholder="Search" />
    </template>
    <template #filters="{ table }">
      <Chip
        v-if="table.atoms.globalFilter.get()"
        :label="table.atoms.globalFilter.get()"
        removable
        @remove="() => table.setGlobalFilter('')"
      />
    </template>
    <template #cell-status="{ value }">
      <Tag>{{ value }}</Tag>
    </template>
    <template #pagination>
      <DataTablePagination :page-size="25" />
    </template>
  </DataTable>
</template>
```

A full list: the toolbar controls are context-aware (they read the injected table), so they need no wiring; the app saves `tableEl.value.getSnapshot()` where it wants and refetches on `@refresh`:

```vue
<script setup>
  import { ref } from 'vue'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import TableExportButton from '@aziontech/ui/table-export-button'
  import TableFilter from '@aziontech/ui/table-filter'
  import TableRefreshButton from '@aziontech/ui/table-refresh-button'
  import TableSearch from '@aziontech/ui/table-search'

  const tableEl = ref()
  const filters = ref([])
  const data = ref([{ id: '1', name: 'acme-prod', status: 'active' }])
  const columns = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true },
    { accessorKey: 'status', header: 'Status', sortable: true },
    { id: 'actions', type: 'action', hideable: false }
  ]
  const filterFields = [
    { id: 'name', label: 'Name', type: 'text' },
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      options: [{ label: 'Active', value: 'active' }]
    }
  ]
</script>

<template>
  <DataTable
    ref="tableEl"
    :data="data"
    :columns="columns"
    sortable
    selectable
    @refresh="refetch"
  >
    <template #title>Workloads</template>
    <template #toolbar>
      <TableSearch placeholder="Search" />
      <TableFilter
        v-model="filters"
        :fields="filterFields"
        type="property"
      />
      <CollectionPreferences :sections="['columns']" />
      <TableExportButton filename="workloads.csv" />
      <TableRefreshButton />
    </template>
    <template #cell-status="{ value }">
      <Tag>{{ value }}</Tag>
    </template>
    <template #pagination>
      <DataTablePagination />
    </template>
  </DataTable>
</template>
```

For a query language of your own (e.g. AQL), bind `PropertyFilter` in `query` mode yourself; drive the table imperatively through the ref (`tableEl.value.clearFilters()`, `tableEl.value.exportCsv()`, `tableEl.value.getSnapshot()` / `setSnapshot(snapshot)`). The app owns URL / localStorage persistence: encode the `getSnapshot()` result where it wants and pass it back to `setSnapshot()`; the component never touches the router.

## When to use

- Use DataTable for records that share columns: any console list of resources people scan, sort and act on.
- Records with the same fields shown in rows and columns, where the reader compares, sorts, selects or acts on rows (resource lists, logs, usage breakdowns): use DataTable for read-and-act lists of repeated records.
- A list needs a toolbar for search, structured filters, column visibility, CSV export or refresh: the `Table.*` toolbar parts drive the DataTable through context.
- Server-backed data that pages, sorts or filters on the API: `manual-sorting`, `manual-filtering` and a `manual` `DataTablePagination` emit the state instead of slicing locally.
- Thousands of rows (`virtual`), tree rows (`get-sub-rows`), reorderable rows, infinite loading or a live tail.

## When not to use

- A small, static table or one whose cells need a layout the column model cannot express: compose it by hand with `table` (no engine in the bundle).
- People edit many cells of many records in place, spreadsheet-style: use `data-grid`.
- A short list of same-field rows added and removed inside a form (environment variables, headers): use `attribute-editor`.
- A short titled preview of a longer listing on a marketing page: use `listing-table-section`.
- A feature-by-feature comparison of Azion with a competitor: use `competitor-comparison-section`.
- Rows of mixed content (media, title, description, actions) that do not share columns: use `item`.
- The same records as a grid of cards: use `card-list` (same collection, card layout).
- In a docs Markdown page or the site's page JSON. DataTable is app-only: it drives app state (sorting, selection, paging, filters) through its engine, so it has no `DocMarkdown` tag and no page JSON entry. A docs page writes a Markdown pipe table; the site uses `listing-table-section`.

## Do

- For repeated data, pass `data` + `columns` and customize cells with the `cell-<columnId>` / `header-<columnId>` slots instead of composing N rows by hand. Compose `Table` by hand only for small, static tables.
- Give rows a stable id under `row-key` (default `'id'`); selection and `v-model:selected-keys` are keyed by it.
- When the principal cell repeats another column's value in a phone summary line (a status under the name), set `narrow: false` on that column so a narrow table shows the principal and the actions columns only, never a clipped sliver of the repeated one. When every column after the principal is `narrow: false` or an actions column, the narrow principal drops its half-width cap and runs to the actions column or the row edge, so no empty band sits where the hidden columns were.
- Mark the row-actions column `type: 'action'` so it pins to the trailing edge; give chip or short-token columns a `minWidth` rather than a fixed `width`, and number columns `align: 'end'` with no `grow`: both keep their content width and leave the spare width to the text columns.
- Give `TableCellTime` dates from your data. Where the text must not depend on when it renders (an example, a test, a server render the browser hydrates), set `now` on the app's `ConfigProvider` and count sample dates back from that constant; never build them from `Date.now()` / `new Date()` in setup.
- Drive loading through the `loading` prop (skeleton rows, `aria-busy`) and keep the `empty` slot for no-data copy: do not swap the table for a spinner.
- A list that expects a few rows sets its first-load count with `<DataTableSkeleton :rows="3" />` in the `loading` slot and keeps `data` empty while it loads: do not pass placeholder records to size the skeleton.
- On a phone a console list keeps its grid and scrolls sideways (the default). Set `stackable` only for a short list read one record at a time on a narrow, phone-first surface (a marketing listing, a summary in a side panel), where a card per row reads better than a scroll; never on a resource index, a log or a list compared across columns.
- Type the rows, not the slot: pass a typed `data` (`ref<Domain[]>([])`, or a literal array) and destructure `#cell-name="{ row, value }"`, `row` is a `Domain` and `value` is `Domain['name']`. Keep a column's `id` equal to its `accessorKey` (or leave `id` out) so the typed `value` is the field the cell shows. Do not annotate the slot scope by hand or cast `row as Domain`; a wrong field (`row.nmae`) should be a type error.
- Place `TableSearch`, `TableFilter`, `CollectionPreferences`, `TableExportButton` and `TableRefreshButton` in the `toolbar` slot with no `v-model` wiring: they read the table from context. Import each from its own entry (`@aziontech/ui/table-search`); they are not attached to the `table` compound.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `enableSorting` is now `sortable`.
- `enableRowSelection` is now `selectable`.
- `rowSelection` is now `selectedKeys`.
- `expanded` is now `openKeys`.
- `pagination` was removed: the page moved to DataTablePagination: <template #pagination><DataTablePagination v-model:page="…" /></template> (1-based; import DataTablePagination from '@aziontech/ui/data-table-pagination').
- `state` was removed: read the state with tableEl.value.getSnapshot() and write it back with tableEl.value.setSnapshot(snapshot) through a template ref.
- `initialState` was removed: call tableEl.value.setSnapshot(snapshot) once the table is mounted (a template ref and onMounted).
- `paginated` was removed: paging is a companion part: import DataTablePagination from '@aziontech/ui/data-table-pagination' and place it in the DataTable pagination slot: <template #pagination><DataTablePagination /></template>; without it every row renders.

## Related

- [table](table.md): the parts DataTable renders through, and the hand-composed table for small static content; its toolbar parts and cell presets go in DataTable's slots.
- [data-grid](data-grid.md): the editable, spreadsheet-like grid; use it when cells are edited in place.
- [pagination](pagination.md): the page strip; `DataTablePagination` in the `pagination` slot wires it, and the table renders it under the viewport.
- [listing-table-section](listing-table-section.md): marketing section that composes `table` for a linked preview of a list.
- [empty-state](empty-state.md): the pattern behind the table's default `empty` slot; override the slot for resource-specific copy and actions.
- [item](item.md): list rows without a column structure.
- [filter-menu](filter-menu.md): Use FilterMenu when people filter by picking known values per field (status, region, owner) and see them as chips, the default console list filter; `TableFilter` hosts it by default.
- [property-filter](property-filter.md): Use PropertyFilter when people type queries with operators (Status = Active, Requests > 100) or free text they want to keep; `TableFilter type="property"` hosts it wired to the table (AND only).
- [collection-preferences](collection-preferences.md): Use CollectionPreferences for every 'how this list looks' setting: page size, visible and ordered columns, density, wrap; with no `columns` inside the toolbar it edits this table's columns.

## API

Props, events and slots, with their types and defaults: [data-table/api.md](data-table/api.md).

- Props: `maxHeight`, `bordered`, `columns`, `rowKey`, `sortable`, `selectable`, `rowSelectable`, `selectOnRowClick`, `manualSorting`, `manualFiltering`, `loading`, `error`, `stackable`, `wrapLines`, `striped`, `density`, `virtual`, `reorderable`, `rowReorderable`, `getSubRows`, `data`, `sorting`, `selectedKeys`, `columnVisibility`, `openKeys`
- Events: `row-click`, `row-remove`, `filter-apply`, `filter-remove`, `refresh`, `retry`, `export`, `reorder`, `column-resize`, `column-move`
- Slots: `caption`, `title`, `toolbar`, `filters`, `empty`, `loading`, `error`, `load-more`, `pagination`, `footer`

### Parts

- `DataTablePagination`: `@aziontech/ui/data-table-pagination`
- `DataTableLoadMore`: `@aziontech/ui/data-table-load-more`
- `DataTableEmpty`: `@aziontech/ui/data-table-empty`
- `DataTableSkeleton`: `@aziontech/ui/data-table-skeleton`

## v-model

In full on the API page: [data-table/api.md](data-table/api.md#v-model).

## States

In full on the API page: [data-table/api.md](data-table/api.md#states).

## Accessibility

In full on the API page: [data-table/api.md](data-table/api.md#accessibility).

## Right-to-left

In full on the API page: [data-table/api.md](data-table/api.md#right-to-left).

## Responsive

In full on the API page: [data-table/api.md](data-table/api.md#responsive).

## Internationalization

In full on the API page: [data-table/api.md](data-table/api.md#internationalization).

## Examples

28 examples: Default, Densities, Loading, Loading row count, Empty, No match, Error, Selected row, Fixed layout with column sizes, Column width floors, Column lines, Sticky column, Stacked rows, With checkboxes, Resizable columns, Movable columns, Reorderable rows, Reorderable frozen, Tree rows, Virtual rows, Infinite loading, Live tail, Refresh, Export, Serializable state, With collection, Property filter, Filter menu. Each one with its summary and code: [data-table/examples.md](data-table/examples.md).
