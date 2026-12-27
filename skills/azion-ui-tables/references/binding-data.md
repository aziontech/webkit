# Binding a DataTable to data

The two ways a `DataTable` gets its rows, the preferences it applies and how its slots are typed.

## Bind it to `useCollection` — the default for any list

A table that lists records is a collection: bind it to `useCollection`
(`@aziontech/ui/use-collection`, see [List pages](../../azion-ui-lists/SKILL.md)) and let the composable own the filter, the
sort, the page, the selection and the saved preferences. One `v-bind` carries all of it:

```vue list-page.vue
<script setup>
  import PropertyFilter from '@aziontech/ui/property-filter'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import DataTable from '@aziontech/ui/data-table'
  import { useCollection } from '@aziontech/ui/use-collection'

  const { tableProps, propertyFilterProps } = useCollection({
    items: applications, // or fetch: ({ filter, sort, page, pageSize, signal }) => api(…)
    columns,
    propertyFiltering: { properties },
    pagination: { pageSize: 10 },
    selection: {},
    preferences: { storageKey: 'applications-table' },
    url: true
  })
</script>

<template>
  <PropertyFilter v-bind="propertyFilterProps" />
  <DataTable
    v-bind="tableProps"
    :bordered="false"
  >
    <template #cell-status="{ value }">
      <TableCellStatus
        :label="value"
        :severity="statusSeverity(value)"
      />
    </template>
  </DataTable>
</template>
```

## What `tableProps` sets

`tableProps` sets `manualSorting` / `manualFiltering` and `<DataTablePagination v-bind="paginationProps" manual />`
in the `pagination` slot pages it, so the table renders the one page it is given; the header checkbox selects that page and the selection survives paging. The columns
arrive ordered and hidden per the saved preferences, with `density`, `wrapLines` and `striped`.
Three more preferences are column settings `tableProps` applies to every column but the actions:
`resizableColumns` (default `true`; `false` sets `resizable: false`), `movableColumns` (default
`false`; `true` sets `movable: true` unless the column says `movable: false`) and `columnLines`
(default `false`; `true` sets `divided: true`, a line between the columns). A list page offers them
in its View settings, they are saved with the others, and `preferences: { defaults }` sets where a
list starts. `setPreferences({ columns: undefined, columnWidths: undefined })` puts the order, the
visibility and the widths back to the list's defaults.

## Rows passed by hand

Pass `:data` and a plain `DataTablePagination` by hand only for a short
list with no filter (a settings sub-list).

```vue applications-table.vue
<script setup>
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
</script>

<template>
  <DataTable
    :data="applications"
    :columns="columns"
    row-key="id"
    sortable
    :bordered="false"
    @row-click="openApp"
  >
    <template #cell-status="{ value }">
      <TableCellStatus
        :label="value"
        :severity="statusSeverity(value)"
      />
    </template>
    <template #pagination>
      <DataTablePagination :page-size="8" />
    </template>
  </DataTable>
</template>
```

## Slots, props and types

- Each column renders through its `#cell-<accessorKey>` slot with a cell preset (`TableCellStatus`
  here; see [Cell recipes](cell-recipes.md)). Every cell preset and toolbar control is its own import
  (`@aziontech/ui/table-cell-status`, `@aziontech/ui/table-search`, …): the `table` compound
  carries only the structural parts, so a DataTable never needs it.
- In a `lang="ts"` component DataTable is generic over its rows: type the data
  (`ref<Application[]>([])`, `useCollection<Application>(…)`) and every slot scope follows:
  `#cell-status="{ row, value }"` gives `row: Application` and `value: Application['status']`, the
  toolbar's `selectedRows` and the `@row-click` row are `Application` too. A column whose id is not a
  row field (`actions`) gets `value: unknown`. Keep `id` equal to `accessorKey` (or omit it); never
  cast `row as …` or annotate the scope by hand. `TableColumn` comes from `@aziontech/ui/data-table`.
- A template ref on the DataTable is `ref<TableExposed<Application> | null>(null)` (`TableExposed` from
  `@aziontech/ui/data-table`, typed by the row), which gives `exportCsv`, `reload`, `clearFilters`,
  `getSnapshot` and `setSnapshot`; never declare a local `{ exportCsv(…) }` shape for it.
- In a full-height pane, `max-height="100%"` with `class="h-full"` (a layout utility, allowed on an Azion
  UI tag) lets the body scroll inside the table; on a list page leave both out and the page scrolls.
- `row-key` is the stable id accessor; `@row-click` opens the detail view (an interactive control in another cell
  stops its click with `@click.stop`, so it never triggers the row).
- `sortable` + per-column `sortable: true` turns on the sort affordance for that column.
- `DataTablePagination` in the `pagination` slot (`:page-size`, `:page-size-options`, `v-model:page`) pages
  client-side; without it every row renders. `:bordered="false"` for a flush table inside a `Card`.
- Infinite loading is `DataTableLoadMore` in the `load-more` slot (`:more-rows`, `:loading-more`,
  `@load-more`), the live tail `TableLiveButton v-model`.
