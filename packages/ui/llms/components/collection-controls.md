# Collection Controls

> The controls row above a collection: a `PropertyFilter` that takes the free width, then Refresh, Download CSV and the `CollectionPreferences` cog, in that order. It binds the two `useCollection` bindings (`propertyFilterProps`, `preferencesProps`) and reports Refresh and Download as events, so the host decides what a refresh fetches and how the CSV is written (`DataTable`'s `exportCsv`, `exportItems`). It works in both modes of `useCollection`. In client mode every control acts on the whole list. In server mode the host says what the server cannot do, and the row shows the reduced control instead of dropping it: `downloadScope="page"` labels Download "Download this page as CSV" (no `exportAll`, so only the loaded page is written), `downloadScope="none"` keeps the button disabled and focusable with the reason, and `filterableKeys` takes the properties the server cannot filter out of the suggestions and names them in a note under the row. It never edits the query: a token already on such a property (from the URL or a default query) stays visible, so nothing the person set disappears without a word. It replaces the controls part four blocks copied (`view/view-table`, `view/view-connectors`, `view/view-custom-pages`, `edit/edit-variables`); `TableToolbar`, `TableRefreshButton` and `TableExportButton` stay the controls that sit inside a `DataTable` toolbar and read its context.

- Import: `import CollectionControls from '@aziontech/ui/collection-controls'`
- Category: data · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [collection-controls.json](collection-controls.json)

## When to use

- The filter, refresh, download and preferences row above a table or card list driven by `useCollection`.
- A list read from a paged API (server mode) that cannot export every match or filter every property, and must say so.
- A console list page that needs the standard collection controls without wiring four components.

## Do

- Name the filter after the list (`label="Filter connectors"`): it is the placeholder and the accessible name.
- In server mode, pass `downloadScope="page"` when the API has no `exportAll`, and `filterableKeys` with the properties the API filters; never let a control promise what the server does not do.
- Set `disabled` while the first load runs or after it fails; Refresh stays enabled so the person can try again.

## Don’t

- Controls inside a `DataTable` toolbar slot that read the table's context → use `table-toolbar` with `table-refresh-button` and `table-export-button`.
- A list with one free-text search and no properties → use `table-search` or `search-input`.
- A list with no saved preferences (no `useCollection`) → compose `property-filter` and the buttons directly.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `use-collection` — supplies `propertyFilterProps`, `preferencesProps`, `refresh` and `exportItems`; server mode is `fetch` (and `exportAll` for a full export).
- [property-filter](property-filter.md) — the filter field this row places first.
- [collection-preferences](collection-preferences.md) — the cog this row places last.
- `table-export-button` — the export control for inside a `DataTable` toolbar.
- [data-table](data-table.md) — the table this row usually sits above; its `exportCsv` writes the CSV on `download`.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `propertyFilterProps` | `CollectionPropertyFilterProps` | `—` | true | The `propertyFilterProps` of `useCollection`, bound to the filter; its `totalCount` of zero disables Download. |
| `preferencesProps` | `CollectionPreferencesProps` | `—` | true | The `preferencesProps` of `useCollection`, bound to the preferences dialog. |
| `label` | `string` | `''` | false | Placeholder and accessible name of the filter. Empty uses the filter's own locale text. |
| `loading` | `boolean` | `false` | false | A request is in flight: Refresh spins and cannot fire again. |
| `disabled` | `boolean` | `false` | false | The list cannot be filtered yet (first load, failed load): disables the filter, Download and the preferences; Refresh stays enabled. |
| `downloadScope` | `'filtered' \| 'page' \| 'none'` | `'filtered'` | false | What Download writes: every item that matches the filters, only the loaded page (server mode without `exportAll`), or nothing (the server cannot export). |
| `filterableKeys` | `string[]` | `undefined` | false | Property keys the data source can filter (server mode). The other properties leave the suggestions and are named in a note; the query is never edited. Unset, every property filters. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `refresh` | `(event: MouseEvent)` | Refresh was activated; the host calls `refresh()` (server mode) or reloads its items. |
| `download` | `(event: MouseEvent)` | Download was activated while enabled; the host writes the CSV (`exportCsv`, `exportItems`). |

## States

- Visual states: `default`, `loading` (Refresh spins), `disabled` (filter, Download and preferences disabled), reduced download (`page`, `none`), reduced filter (the note under the row)
- `data-disabled` on the root mirrors `disabled`
- `data-loading` on the root mirrors `loading`
- `data-download-scope` on the root mirrors `downloadScope`
- Download is disabled with a reason when `disabled`, when `downloadScope` is `none`, or when `propertyFilterProps.totalCount` is `0`; it stays focusable (`aria-disabled`) and carries the reason in `title`
- Download stays enabled while `loading` (a refresh with rows on screen): it writes the rows the person sees
- A property outside `filterableKeys` is not offered and the note names it; a token already on it stays in the field and is never removed by the row

## Accessibility

- Visible focus: owned by `property-filter`, `icon-button` and `collection-preferences` (`focus-ring`).
- Keyboard map: `Tab` moves filter → Refresh → Download → preferences; `Enter`/`Space` activates a button; `/` focuses the filter (the filter's shortcut, obeys the keyboard-shortcuts switch); `Esc` closes the filter suggestions or the preferences dialog (owned by them).
- ARIA: the filter is named by `label`; Refresh and Download are icon buttons named by their locale text, Download's name changes with `downloadScope`; a disabled Download keeps focus with `aria-disabled` and its reason in `title`; Refresh sets `aria-busy` while `loading` (from `icon-button`); the note is plain text after the row, read in order, with no live region.
- Contrast ≥4.5:1: the note is `--text-muted` on the page surface, a documented pair.
- Touch target ≥44×44 px on a coarse pointer: owned by `icon-button` and the filter field.

## Right-to-left

- Layout: logical flex order only; the filter sits at the start, the buttons at the end, and both flip under `dir="rtl"`; the note is `text-start`.
- Icons: `az-refresh`, `az-download` and the cog are not directional and are not mirrored.
- Keyboard: no arrow-key navigation of its own.
- User data: property labels in the note are plain text from the host; the filter isolates its tokens itself.

## Internationalization

| Key                                     | English source                                           | Override prop |
| --------------------------------------- | -------------------------------------------------------- | ------------- |
| `tableRefreshButton.label` (reused)     | Refresh                                                  | —             |
| `collectionControls.download`           | Download CSV                                             | —             |
| `collectionControls.downloadPage`       | Download this page as CSV                                | —             |
| `collectionControls.downloadUnavailable`| This list cannot be downloaded.                          | —             |
| `collectionControls.downloadEmpty`      | Nothing to download.                                     | —             |
| `collectionControls.downloadDisabled`   | Available once the list loads.                           | —             |
| `collectionControls.filterUnavailable`  | Filtering by {properties} is not available for this list. | —             |

- Formatting: the names in `filterUnavailable` join with `Intl.ListFormat` (conjunction, the locale from `useTranslate`) in the active locale; the filter's own strings come from `propertyFilter`, the cog's from `collectionPreferences`.

## Responsive

- Container queries: none: the row is a flex line where the filter takes the free width (`min-w-0 grow`) and the buttons keep their size.
- Narrow (≤ 640 px or a narrow container): the filter shrinks first and its tokens wrap under the field (owned by `property-filter`); the three buttons stay on the row; the note wraps.
- Touch: the buttons are 32 px with a 44 px hit area on `pointer: coarse` (`icon-button`); the tooltips repeat the accessible name and nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

### Default

```vue
<script setup lang="ts">
  import CollectionControls from '@aziontech/ui/collection-controls'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { ref } from 'vue'

  interface Application {
    name: string
    status: string
    domain: string
  }

  const applications = ref<Application[]>([
    { name: 'production', status: 'Live', domain: 'example.com' },
    { name: 'staging', status: 'Inactive', domain: 'staging.example.com' },
    { name: 'docs-site', status: 'Live', domain: 'docs.example.com' },
    { name: 'acme-store', status: 'Live', domain: 'store.example.com' }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false },
    { accessorKey: 'status', header: 'Status' },
    { accessorKey: 'domain', header: 'Domain' }
  ]

  const { propertyFilterProps, preferencesProps, tableProps } = useCollection({
    items: applications,
    columns,
    propertyFiltering: {
      properties: [
        { key: 'name', label: 'Name' },
        { key: 'status', label: 'Status', options: [{ value: 'Live' }, { value: 'Inactive' }] }
      ]
    },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] }
  })

  const tableEl = ref<TableExposed<Application> | null>(null)
  const reload = () => {
    applications.value = [...applications.value]
  }
</script>

<template>
  <div class="flex flex-col gap-(--layout-group-gap)">
    <CollectionControls
      :property-filter-props="propertyFilterProps"
      :preferences-props="preferencesProps"
      label="Filter applications"
      @refresh="reload"
      @download="tableEl?.exportCsv({ filename: 'applications.csv' })"
    />
    <DataTable
      ref="tableEl"
      v-bind="tableProps"
    />
  </div>
</template>
```

### Server

```vue
<script setup lang="ts">
  import CollectionControls from '@aziontech/ui/collection-controls'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import {
    type CollectionFetchParams,
    type CollectionFetchResult,
    matchesQuery,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { ref } from 'vue'

  interface Connector {
    name: string
    type: string
    owner: string
  }

  const records: Connector[] = [
    { name: 'origin-primary', type: 'HTTP', owner: 'Jane Doe' },
    { name: 'site-assets', type: 'Object Storage', owner: 'John Smith' },
    { name: 'live-ingest', type: 'Live Ingest', owner: 'Alex Morgan' }
  ]

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false },
    { accessorKey: 'type', header: 'Type' },
    { accessorKey: 'owner', header: 'Owner' }
  ]

  const fetchConnectors = async (
    params: CollectionFetchParams
  ): Promise<CollectionFetchResult<Connector>> => {
    const supported = {
      ...params.filter,
      tokens: params.filter.tokens.filter((token) => token.propertyKey !== 'owner')
    }
    const matching = records.filter((record) =>
      matchesQuery(record, supported, [{ key: 'type', label: 'Type' }], ['name'])
    )
    const start = (params.page - 1) * params.pageSize
    return { items: matching.slice(start, start + params.pageSize), total: matching.length }
  }

  const { propertyFilterProps, preferencesProps, tableProps, loading, refresh } = useCollection({
    fetch: fetchConnectors,
    columns,
    propertyFiltering: {
      properties: [
        { key: 'type', label: 'Type', options: [{ value: 'HTTP' }, { value: 'Object Storage' }] },
        { key: 'owner', label: 'Owner' }
      ]
    },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] }
  })

  const tableEl = ref<TableExposed<Connector> | null>(null)
</script>

<template>
  <div class="flex flex-col gap-(--layout-group-gap)">
    <CollectionControls
      :property-filter-props="propertyFilterProps"
      :preferences-props="preferencesProps"
      label="Filter connectors"
      :loading="loading"
      download-scope="page"
      :filterable-keys="['type']"
      @refresh="refresh()"
      @download="tableEl?.exportCsv({ filename: 'connectors.csv' })"
    />
    <DataTable
      ref="tableEl"
      v-bind="tableProps"
    />
  </div>
</template>
```

### Loading

```vue
<script setup lang="ts">
  import CollectionControls from '@aziontech/ui/collection-controls'
  import { useCollection } from '@aziontech/ui/use-collection'

  const { propertyFilterProps, preferencesProps } = useCollection({
    items: [
      { name: 'production', status: 'Live' },
      { name: 'staging', status: 'Inactive' }
    ],
    columns: [
      { accessorKey: 'name', header: 'Name', hideable: false },
      { accessorKey: 'status', header: 'Status' }
    ],
    propertyFiltering: { properties: [{ key: 'status', label: 'Status' }] },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] }
  })
</script>

<template>
  <CollectionControls
    :property-filter-props="propertyFilterProps"
    :preferences-props="preferencesProps"
    label="Filter applications"
    loading
  />
</template>
```
