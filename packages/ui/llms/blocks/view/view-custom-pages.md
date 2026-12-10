# ViewCustomPages (`view/view-custom-pages`)

> The Custom Pages screens of the console, driven by one resource definition (`lib/custom-page-resource.ts`, checked by `defineResource`): the list page and the create and settings form. The list is the `view/view-table` shape with its own columns: a medium `PageHeader` (Custom Pages, its one-line description, the outlined medium Documentation and the primary medium Create custom page), the controls row (`PropertyFilter` over Name, Status and Connector, Refresh, Download CSV and `CollectionPreferences`), and a flush `Card` holding a borderless `DataTable` on `useCollection`: Name as a `TableCellLink`, Status as `TableCellStatus`, the status codes each set replaces as `TableCellTags` with `+N`, the connector that serves them as a `TableCellLink` to Connectors, a hidden ID and Last modified as `TableCellTime`; the row menu from the definition (Edit, Clone, then Delete) and the typed `ConfirmDialog` with the definition's sentence of consequence. Loading, failed load with Retry, no match with Clear filters and the empty card with the only Create custom page follow `view/view-table`. The form (`parts/custom-page-form.vue`) is one page body in two modes: create, with a persistent centred `SaveBar` (Cancel and Create custom page, Escape cancels through the unsaved-changes guard), and settings, titled with the set's name, its status `Tag` and ID, where a floating `SaveBar` (Discard and Save, ⌘ S) mounts only once a field changes. Two `SettingsGroup` bands: General (Name and Active) and Pages, an `AttributeEditor` with one row per status code: the code (a `Select` of the error codes plus Any other error), the connector that serves the file (a `Select` of the account's connectors), the path, the edge cache TTL and an optional response code that replaces the one the visitor receives. A repeated code, a relative path or a missing connector turn the row invalid after a save press, with a `FieldError` under the band and focus on the first; the block emits `submit` with the typed values.

- Surface: app
- Source: `blocks/view/view-custom-pages/view-custom-pages.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-custom-pages")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [PropertyFilter](../../components/property-filter.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-escape-to-cancel`, `use-unsaved-changes`, `utils/focus-invalid`, `utils/resource-definition`
- Skills: `azion-ui-azion-resources`, `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-create-surface`, `azion-ui-states`

## Asked as

custom pages; custom error pages; error pages; custom 404 page; custom 500 page; error page list; create custom page; custom page settings; branded error page; maintenance page; status code pages; páginas customizadas; páginas de erro; página de erro personalizada; página 404; criar página customizada; configurações da página de erro; páginas personalizadas; páginas de error; página de error personalizada; crear página personalizada; configuración de páginas de error

The Custom Pages screens of the console: the list of custom pages and the page that creates or edits one. A custom page tells an application what to answer when a request ends in an error: for each status code (400 to 504, or any other error), the connector and path that serve the page, how long it is cached and the response code sent back. Both screens read one typed `ResourceDefinition` (`lib/custom-page-resource.ts`), written by a person and checked by `defineResource`. Both are page bodies for `ConsoleLayout`; the create page is rendered by the app's creation layout, without the rail.

## When to use

- The console's Custom Pages module: the list at `/custom-pages`, the create page at `/custom-pages/new` and the settings page at `/custom-pages/:id`.
- A shared console engine that draws Custom Pages: copy this block once and feed it the API through props.

## When not to use

- Another resource's list: start from `view/view-table` with that resource's own definition.
- The connector that serves the pages: `view/view-connectors`.
- A full-screen error state inside the console itself: `state/*` blocks.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Medium `PageHeader` with the definition's plural noun (Custom Pages) and description, the outlined medium Documentation (opens in a new tab) and the primary medium Create custom page. While the list is empty the heading hides its own Create; the empty card holds the only one.

### B. Controls row — `PropertyFilter`, `Tooltip`, `IconButton`, `CollectionPreferences` (required)

`parts/custom-page-list-controls.vue`, the controls row of `view/view-table`: a `PropertyFilter` labelled Filter custom pages over Name, Status and Connector, then Refresh, Download CSV and `CollectionPreferences`.

### C. Custom pages table — `Card`, `DataTable`, `DataTablePagination` (required)

A flush `Card` around a borderless `DataTable` bound to `useCollection` (`url: true`, page sizes 10, 25 and 50, preferences saved under `custom-pages-table`). Columns from the definition: Name (principal), Status, Status codes, Connector, ID (hidden by default) and Last modified.

### D. Cell presets — `TableCellLink`, `TableCellStatus`, `TableCellTags`, `TableCellId`, `TableCellTime` (required)

Name links to `/custom-pages/:id`. Status reads its label and severity from the definition. Status codes is a `TableCellTags` of the codes the page answers (Any other error for `default`). Connector is a `TableCellLink` to `/connectors/:id`. Last modified is `TableCellTime` with the last editor.

### E. Row menu and delete — `TableCellActions`, `ConfirmDialog`, `Alert` (required)

`parts/custom-page-row-actions.vue` draws Edit and Clone, then Delete alone in the last group, in danger. Delete opens a `ConfirmDialog` with the definition's sentence of consequence and the page name as the confirmation phrase; `deleting` keeps it open, `deleteError` replaces the warning.

### F. List states — `Alert`, `Card`, `EmptyState`, `Button` (required)

Loading keeps the heading and shows skeleton rows. A failed load swaps the table for a danger `Alert` with Retry. No match shows No matching custom pages and Clear filters. No custom pages at all shows a flush `Card` with one medium `EmptyState` (the custom pages glyph) and Create custom page.

### G. Create and settings form — `PageHeader`, `SettingsGroup`, `SettingsRow`, `SaveBar` (required)

`parts/custom-page-form.vue`, one page body in two modes. Create: a small `PageHeader` Create custom page and a persistent centred `SaveBar` with Cancel and Create custom page; Escape cancels. Settings: the small `PageHeader` carries the page's name, how many error pages it holds and its status `Tag` and ID; a floating `SaveBar` with Discard and Save (⌘ S) mounts only once a field changes. Every exit of a changed form asks first through `useUnsavedChanges`.

### H. General band — `Input`, `Switch` (required)

Name and Active.

### I. Error pages band — `AttributeEditor`, `Select`, `Input`, `NumberInput` (required)

`parts/custom-page-entries-group.vue`: one row per status code, with the code (`Select`, each code once), the connector (`Select` of the account's connectors), the path (starts with `/`), the cache TTL in seconds and the response code sent back. Add page takes the next unused code. At least one row.

### J. Validation and save failure — `FieldError`, `Alert` (required)

Fields turn invalid only after a save press: a `FieldError` under each field, the row cells marked in the `AttributeEditor`, focus on the first. A failed save shows a danger `Alert` under the title (The custom page was not created, or Your changes were not saved) with Retry, and keeps every value.

## Data

The block calls no API. `view-custom-pages.vue` exports `ViewCustomPagesRecord`, `ViewCustomPagesStatus` and `ViewCustomPagesProps`; `parts/custom-page-form.vue` exports `ViewCustomPagesFormValues`, `ViewCustomPagesEntry` and `ViewCustomPagesConnectorOption`. `sample.ts` holds the rows, the connector options and the saved custom page the variants show; a left-out prop renders them, never while `loading` or `error` is set. `lib/custom-page-resource.ts` holds `customPageResource`, the status codes (`ERROR_CODES`), the checks (`customPageErrors`, `entryErrors`) and `blankCustomPage`.

| List prop     | Type                                    | What it does                                                                       |
| ------------- | --------------------------------------- | ---------------------------------------------------------------------------------- |
| `customPages` | `ViewCustomPagesRecord[]`               | The rows, filtered, sorted and paged in the browser. `[]` is an account with none. |
| `loading`     | `boolean`                               | A request is in flight.                                                            |
| `error`       | `string`                                | Why the load failed; the danger `Alert` with Retry replaces the table.             |
| `defaultText` | `string`                                | Search text the filter starts with.                                                |
| `deleting`    | `boolean`                               | The delete is in flight.                                                           |
| `deleteError` | `string`                                | Why the delete was refused.                                                        |
| `fetch`       | `(params) => Promise<{ items, total }>` | Server mode, in place of `customPages`.                                            |

| List event   | Payload                          | When                                                      |
| ------------ | -------------------------------- | --------------------------------------------------------- |
| `create`     | `(event)`                        | Create custom page, in the heading or the empty card.     |
| `refresh`    | `(event)`                        | Refresh.                                                  |
| `retry`      | `(event)`                        | Retry in the error alert.                                 |
| `row-action` | `(event, { value, customPage })` | Edit or Clone in the row menu, or Enter on a focused row. |
| `delete`     | `(event, customPage)`            | The delete dialog was confirmed.                          |

| Form prop      | Type                               | What it does                                                         |
| -------------- | ---------------------------------- | -------------------------------------------------------------------- |
| `mode`         | `'create' \| 'edit'`               | The create page or the settings page.                                |
| `customPage`   | `ViewCustomPagesFormValues`        | The saved page (edit) or the starting values (create).               |
| `customPageId` | `string`                           | The ID shown beside the title.                                       |
| `connectors`   | `ViewCustomPagesConnectorOption[]` | The account's connectors, for the connector column.                  |
| `loading`      | `boolean`                          | The page is loading: skeleton bands.                                 |
| `error`        | `string`                           | Why it could not load: a danger `Alert` with Retry.                  |
| `saving`       | `boolean`                          | The save is in flight: the fields lock and the primary action spins. |
| `saveError`    | `string`                           | Why the save failed, under the title with Retry.                     |

The form emits `submit(event, values)` only once the values pass `customPageErrors`, `cancel(event)` after the unsaved-changes guard lets the person leave, and `retry(event)` from the load error.

## Live on API v6

The review of the console against API v6 names no path for Custom Pages, and this repository holds no pinned v6 contract, so every path below is not pinned yet. Pin them from the contract before the screen goes live.

| Block surface                 | Request                                | Path           |
| ----------------------------- | -------------------------------------- | -------------- |
| List (`customPages`, `fetch`) | List custom pages, paged on the server | not pinned yet |
| Delete (`delete`)             | Delete one custom page                 | not pinned yet |
| Settings (`customPage`)       | Read one custom page                   | not pinned yet |
| Create (`submit`, `create`)   | Create a custom page                   | not pinned yet |
| Settings (`submit`, `edit`)   | Update a custom page                   | not pinned yet |
| Connectors (`connectors`)     | List the account's connectors          | not pinned yet |

An adapter beside the page maps the API onto the block's shape. The field names in the second column are the workspace API's names before v6 and must be checked against the pinned contract.

| Block field                                | API field (to confirm on v6)                        | When the API has no such field                                                      |
| ------------------------------------------ | --------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `id`, `name`, `active` → `status`          | `id`, `name`, `active`                              | Required.                                                                           |
| `pages[].code`                             | `pages[].code` (`400` … `504`, `default`)           | An unknown code prints the code; add it to `ERROR_CODES`.                           |
| `pages[].connector`                        | `pages[].page.attributes.connector`                 | Required.                                                                           |
| `pages[].path`                             | `pages[].page.attributes.uri`                       | Required.                                                                           |
| `pages[].ttl`, `pages[].responseCode`      | `pages[].page.attributes.ttl`, `custom_status_code` | Keep the column; record the gap. The block does not drop a column to match the API. |
| `codes`, `connector`, `connectorId` (list) | derived from `pages[]` and the connector names      | Derived in the adapter.                                                             |
| `lastEditor`, `modifiedAt`                 | `last_editor`, `last_modified`                      | Show the muted dash of `TableCellTime`; do not hide the column.                     |

The screen keeps its full standard when the API lacks a field: the gap is recorded for the API team, and the UI does not degrade to mirror it (owner rule, F12-BN-3).

## Do

- Read every label, column, filter, menu item and the delete sentence from the definition.
- Print Any other error for the fallback row, never a bare `default`.
- Link each row's connector to its settings page.
- Offer each status code once; Add page takes the next free one.
- Pass `saving` and `saveError`; let the block keep the values on a failure.

## Don't

- Don't generate this page from the API schema or swap the bands for a `SchemaForm`.
- Don't let a person type a connector ID; pick it from the account's connectors.
- Don't show the Save bar on a settings page before a field changes.
- Don't drop the TTL or the response code because an API version lacks them; record the gap.
- Don't create a custom page in a dialog; it creates on a page.

## Copy

- **Title:** Custom Pages; description: one sentence with a period.
- **Actions:** Create custom page, Add page, Documentation, Clear filters, Retry, Cancel, Discard, Save.
- **Statuses:** Active, Inactive.
- **Empty:** No custom pages yet, then one sentence on what a custom page does.
- **Errors:** say what to enter: Enter a name., Select a connector., Start the path with a slash, such as /404.html.
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns `main`; the `PageHeader` title is the page's only `h1`, and it names the form.
- `/` focuses the filter; the rows are one tab stop with Arrow keys, Enter opens the focused row and Delete opens the delete dialog.
- Every icon-only control has a `Tooltip` and an `aria-label`; every cell of an error page row is named (Status code, Connector, Path, Cache TTL, Response code).
- An invalid field carries `aria-invalid` and `aria-describedby` to its `FieldError`; a save press moves focus to the first one.
- The unsaved-changes and delete dialogs trap focus and return it to their trigger.
- Escape cancels the create page through the guard; on the settings page Escape does nothing.

## States

- List: the sample custom pages, every status, with the filter, Refresh, Download CSV, preferences, sorting and pagination wired.
- Loading: the first load; the heading stays, the controls are disabled, Refresh spins and the table shows its skeleton rows.
- Error: the custom pages could not load; the heading and the disabled controls stay, and a danger `Alert` with Retry takes the table's place.
- Empty: an account with no custom pages (`[]`); a flush card with one `EmptyState` and the only Create custom page.
- NoMatch: `defaultText="kubernetes"`; the table's empty slot says No matching custom pages with Clear filters.
- Create: a blank custom page with one page row and the persistent save bar.
- Settings: a custom page with five error pages.
- SettingsLoading: skeleton bands under the settings heading.
- SaveError: a failed create with Retry and the values kept.

## Related

- `view/view-connectors` — the connectors that serve the pages.
- `view/view-table` — the list shape this block repeats.
- `create/create-page` — the creation layout the create page renders in.

## Variants

- `List` — primary (the code below)
- `Loading` — The first load: the heading stays, the filter, Download CSV and preferences are disabled, Refresh spins and the table shows its skeleton rows.
- `Error` — The custom pages could not load: the heading and the disabled controls row stay, and a danger Alert with Retry takes the table's place.
- `Empty` — An account with no custom pages left: the heading keeps Documentation, and a flush Card with one medium EmptyState holds the only Create custom page.
- `NoMatch` — A search that matches no custom page: the token stays in the filter and the table's empty slot says No matching custom pages with Clear filters.
- `Create` — The create page body: Create custom page with a blank name and one 404 row, the persistent centred SaveBar with Cancel and Create custom page; a save press flags the empty Name and the row with no connector, and emits submit only once the form is valid.
- `Settings` — A custom page set's settings, titled with its name, its Active tag and ID: five rows (404, 500, 502, 503 and 504) served from the site-assets connector, the 404 cached for 300 seconds and two codes answered as 503; Discard and Save appear only once a field changes.
- `SettingsLoading` — The custom page set is still arriving: the settings heading stays and skeleton bands stand in for the form.
- `SaveError` — A create that failed: a danger Alert under the title says the custom page was not created, with Retry, and every row stays as typed.

Each variant is the same screen in another state: `get_block("view/view-custom-pages", { variant })`, or the file under `blocks/view/view-custom-pages/variants/`.

## Code (`List`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTags from '@aziontech/ui/table-cell-tags'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import {
    type CollectionFetchParams,
    type CollectionFetchResult,
    type FilteringProperty,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { resourceCode } from '@aziontech/ui/utils/resource-definition'
  import { computed, ref, watch } from 'vue'

  import {
    customPageResource as definition,
    customPageStatusLabel
  } from './lib/custom-page-resource'
  import CustomPageListControls from './parts/custom-page-list-controls.vue'
  import CustomPageRowActions from './parts/custom-page-row-actions.vue'
  import { sampleCustomPages } from './sample'

  /** Whether workloads can use the custom page. */
  export type ViewCustomPagesStatus = 'active' | 'inactive'

  /** One row of the custom pages list. */
  export interface ViewCustomPagesRecord {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** Display name, linked to the custom page's settings. */
    name: string
    /** Whether workloads can use it, an API code read through the definition's labels. */
    status: ViewCustomPagesStatus
    /** The status codes it replaces, in ascending order. */
    codes: string[]
    /** The name of the connector most of its pages are served from. */
    connector: string
    /** The ID of that connector, for the link to it. */
    connectorId: string
    /** Who changed it last. */
    lastEditor: string
    /** When it changed last. */
    modifiedAt: Date
  }

  export interface ViewCustomPagesProps {
    /** The custom pages to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    customPages?: ViewCustomPagesRecord[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the custom pages could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The delete request is in flight: the dialog stays open and Delete spins. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning. */
    deleteError?: string
    /** Server mode: loads one page for the filter, sort and page, in place of `customPages`. */
    fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<ViewCustomPagesRecord>>
  }

  const props = withDefaults(defineProps<ViewCustomPagesProps>(), {
    customPages: undefined,
    loading: false,
    error: '',
    defaultText: '',
    deleting: false,
    deleteError: '',
    fetch: undefined
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [
      event: Event,
      payload: { value: DropdownMenuItemValue; customPage: ViewCustomPagesRecord }
    ]
    delete: [event: Event, customPage: ViewCustomPagesRecord]
  }>()

  const { noun } = definition

  const source = computed<ViewCustomPagesRecord[]>(
    () =>
      props.customPages ?? (props.fetch || props.loading || props.error ? [] : sampleCustomPages)
  )
  const items = ref<ViewCustomPagesRecord[]>([])
  watch(source, (next) => (items.value = [...next]), { immediate: true })

  const properties: FilteringProperty[] = definition.filters.map((filter) => ({
    key: filter.key,
    label: filter.label,
    options: filter.options?.map((value) => ({
      value,
      label: resourceCode(definition, filter.key, value).label
    }))
  }))

  const columns: TableColumn[] = [
    ...definition.columns.map((column, index) => ({
      accessorKey: column.key,
      header: column.header,
      sortable: column.sortable ?? false,
      principal: index === 0,
      hideable: index !== 0,
      narrow: column.narrow ? undefined : false
    })),
    { id: 'actions', type: 'action', hideable: false }
  ]

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters,
    refresh,
    error: fetchError,
    loading: fetching
  } = useCollection({
    ...(props.fetch ? { fetch: props.fetch } : { items }),
    columns,
    filtering: { fields: ['name', 'id', 'connector', 'status'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: `${definition.id}-table`,
      defaults: {
        columns: definition.columns
          .filter((column) => column.hidden)
          .map((column) => ({ id: column.key, visible: false }))
      }
    },
    url: true
  })

  const failure = computed(() =>
    props.error || fetchError.value
      ? props.error || `Couldn't load the ${noun.pluralLower}. Check your connection and retry.`
      : ''
  )
  const firstLoad = computed(
    () =>
      (props.loading && items.value.length === 0) ||
      (fetching.value && !tableProps.value.data.length)
  )
  const blocked = computed(() => firstLoad.value || failure.value !== '')

  const reload = (event: MouseEvent, name: 'refresh' | 'retry') => {
    if (props.fetch) void refresh()
    if (name === 'refresh') emit('refresh', event)
    else emit('retry', event)
  }

  const tableEl = ref<TableExposed<ViewCustomPagesRecord> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: `${definition.id}.csv` })

  const pending = ref<ViewCustomPagesRecord | null>(null)
  const deleteOpen = ref(false)

  const askDelete = (row: ViewCustomPagesRecord) => {
    pending.value = row
    deleteOpen.value = true
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: ViewCustomPagesRecord) => {
    if (event instanceof KeyboardEvent)
      emit('row-action', event, { value: 'edit', customPage: row })
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: ViewCustomPagesRecord) => {
    if (value === 'delete') askDelete(row)
    else emit('row-action', event, { value, customPage: row })
  }

  const confirmDelete = (event: Event) => {
    const customPage = pending.value
    if (!customPage || props.deleting) return
    emit('delete', event, customPage)
    if (props.customPages !== undefined || props.fetch) return
    items.value = items.value.filter((item) => item.id !== customPage.id)
    deleteOpen.value = false
  }

  watch(
    () => props.deleting,
    (now, before) => {
      if (!before || now || props.deleteError) return
      deleteOpen.value = false
      if (props.fetch) void refresh()
    }
  )
</script>

<template>
  <div
    data-block="view/view-custom-pages"
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
      <PageHeader
        :title="noun.plural"
        :description="definition.description"
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            :href="definition.documentationHref"
            target="_blank"
          />
          <Button
            v-if="failure || loading || status !== 'empty'"
            :label="`Create ${noun.lower}`"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
        <CustomPageListControls
          :property-filter-props="propertyFilterProps"
          :preferences-props="preferencesProps"
          :label="`Filter ${noun.pluralLower}`"
          :loading="loading || fetching"
          :disabled="blocked"
          :download-disabled="blocked || !matchingItems.length"
          @refresh="(event: MouseEvent) => reload(event, 'refresh')"
          @download="exportCsv"
        />
        <Alert
          v-if="failure"
          severity="danger"
          :label="failure"
          action-label="Retry"
          @action="(event: MouseEvent) => reload(event, 'retry')"
        />
        <Card
          key="empty"
          v-else-if="status === 'empty' && !loading"
          :padded="false"
        >
          <template #default>
            <EmptyState
              size="medium"
              icon="az az-custom-pages"
              :title="definition.empty.title"
              :description="definition.empty.description"
            >
              <template #actions>
                <Button
                  :label="`Create ${noun.lower}`"
                  icon="az az-plus"
                  variant="primary"
                  size="medium"
                  @click="(event: MouseEvent) => emit('create', event)"
                />
              </template>
            </EmptyState>
          </template>
        </Card>
        <Card
          key="table"
          v-else
          :padded="false"
        >
          <template #default>
            <DataTable
              ref="tableEl"
              v-bind="tableProps"
              :loading="loading || fetching"
              sortable
              :bordered="false"
              @row-click="onRowOpen"
              @row-remove="(_event, row) => askDelete(row)"
            >
              <template #cell-name="{ row }">
                <TableCellLink
                  :label="row.name"
                  :to="`/${definition.id}/${row.id}`"
                  :destination="noun.plural"
                />
              </template>
              <template #cell-status="{ value }">
                <TableCellStatus
                  :label="customPageStatusLabel(value)"
                  :severity="resourceCode(definition, 'status', value).severity ?? 'neutral'"
                />
              </template>
              <template #cell-id="{ value }">
                <TableCellId
                  :value="value"
                  :resource="noun.lower"
                />
              </template>
              <template #cell-codes="{ row }">
                <TableCellTags
                  :items="row.codes"
                  :noun="{ one: 'status code', other: 'status codes' }"
                />
              </template>
              <template #cell-connector="{ row }">
                <TableCellLink
                  :label="row.connector"
                  :to="`/connectors/${row.connectorId}`"
                  destination="Connectors"
                  icon="az az-connectors"
                />
              </template>
              <template #cell-modifiedAt="{ row }">
                <TableCellTime
                  :value="row.modifiedAt"
                  :author="row.lastEditor"
                />
              </template>
              <template #cell-actions="{ row }">
                <CustomPageRowActions
                  :name="row.name"
                  :actions="definition.rowActions"
                  @select="(event, value) => onRowAction(event, value, row)"
                />
              </template>
              <template #empty>
                <EmptyState
                  size="medium"
                  icon="az az-filter-off"
                  :title="`No matching ${noun.pluralLower}`"
                  :description="`No ${noun.lower} matches these filters.`"
                >
                  <template #actions>
                    <Button
                      label="Clear filters"
                      variant="outline"
                      size="small"
                      @click="clearFilters"
                    />
                  </template>
                </EmptyState>
              </template>
              <template #pagination>
                <DataTablePagination
                  v-bind="paginationProps"
                  manual
                />
              </template>
            </DataTable>
          </template>
        </Card>
      </section>
    </div>
    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="`Delete ${noun.lower}`"
      size="medium"
      :confirm-label="`Delete ${noun.lower}`"
      :loading="deleting"
      :confirmation-phrase="pending?.name ?? ''"
      @confirm="confirmDelete"
    >
      <div class="flex flex-col gap-(--spacing-md)">
        <Alert
          v-if="deleteError"
          key="delete-error"
          severity="danger"
          :label="deleteError"
        />
        <Alert
          v-else
          key="delete-warning"
          severity="warning"
          label="Once confirmed, this action can't be reversed."
        />
        <p class="m-0 text-body-sm text-(--text-muted)">
          {{ definition.deleteConsequence }}
        </p>
      </div>
    </ConfirmDialog>
  </div>
</template>
```

## `sample.ts`

```ts
import type {
  ViewCustomPagesConnectorOption,
  ViewCustomPagesFormValues
} from './parts/custom-page-form.vue'
import type { ViewCustomPagesRecord } from './view-custom-pages.vue'

const referenceTime = Date.UTC(2026, 10, 10, 12)
const daysAgo = (days: number) => new Date(referenceTime - days * 86_400_000)

export const sampleCustomPages: ViewCustomPagesRecord[] = [
  {
    id: '30418',
    name: 'acme-store-errors',
    status: 'active',
    codes: ['404', '500', '502', '503', '504'],
    connector: 'site-assets',
    connectorId: '1742115',
    lastEditor: 'Jane Doe',
    modifiedAt: daysAgo(1)
  },
  {
    id: '30422',
    name: 'maintenance',
    status: 'active',
    codes: ['503'],
    connector: 'site-assets',
    connectorId: '1742115',
    lastEditor: 'Sam Lee',
    modifiedAt: daysAgo(6)
  },
  {
    id: '30435',
    name: 'docs-site-errors',
    status: 'active',
    codes: ['403', '404', '429'],
    connector: 'docs-site-origin',
    connectorId: '1742152',
    lastEditor: 'Priya Patel',
    modifiedAt: daysAgo(14)
  },
  {
    id: '30441',
    name: 'api-errors',
    status: 'inactive',
    codes: ['400', '401', '403', '404', '429', '500'],
    connector: 'api-gateway',
    connectorId: '1742131',
    lastEditor: 'Alex Morgan',
    modifiedAt: daysAgo(40)
  }
]

export const sampleConnectorOptions: ViewCustomPagesConnectorOption[] = [
  { id: '1742115', name: 'site-assets' },
  { id: '1742108', name: 'acme-store-origin' },
  { id: '1742131', name: 'api-gateway' },
  { id: '1742152', name: 'docs-site-origin' }
]

export const sampleCustomPage: ViewCustomPagesFormValues = {
  name: 'acme-store-errors',
  active: true,
  pages: [
    { code: '404', connector: '1742115', path: '/errors/404.html', ttl: 300, responseCode: null },
    { code: '500', connector: '1742115', path: '/errors/500.html', ttl: 0, responseCode: null },
    { code: '502', connector: '1742115', path: '/errors/5xx.html', ttl: 0, responseCode: 503 },
    { code: '503', connector: '1742115', path: '/errors/5xx.html', ttl: 0, responseCode: null },
    { code: '504', connector: '1742115', path: '/errors/5xx.html', ttl: 0, responseCode: 503 }
  ]
}
```

## `lib/custom-page-resource.ts`

```ts
import { defineResource, resourceCode } from '@aziontech/ui/utils/resource-definition'

import type { ViewCustomPagesEntry, ViewCustomPagesFormValues } from '../parts/custom-page-form.vue'
import type { ViewCustomPagesRecord } from '../view-custom-pages.vue'

export const customPageResource = defineResource<ViewCustomPagesRecord, ViewCustomPagesFormValues>({
  id: 'custom-pages',
  noun: {
    singular: 'Custom Page',
    lower: 'custom page',
    plural: 'Custom Pages',
    pluralLower: 'custom pages'
  },
  description: 'Replace the default error pages with your own, served from a connector.',
  documentationHref: 'https://example.com/docs/custom-pages',
  columns: [
    { key: 'name', header: 'Name', cell: 'name-link', sortable: true, narrow: true },
    { key: 'status', header: 'Status', cell: 'status', sortable: true, narrow: true },
    { key: 'codes', header: 'Status codes', cell: 'tags' },
    { key: 'connector', header: 'Connector', cell: 'reference' },
    { key: 'id', header: 'ID', cell: 'id', hidden: true },
    { key: 'modifiedAt', header: 'Last modified', cell: 'time', sortable: true }
  ],
  codes: {
    status: {
      active: { label: 'Active', severity: 'success' },
      inactive: { label: 'Inactive', severity: 'neutral' }
    }
  },
  filters: [
    { key: 'name', label: 'Name' },
    { key: 'status', label: 'Status', options: ['active', 'inactive'] },
    { key: 'connector', label: 'Connector' }
  ],
  rowActions: [
    { value: 'edit', label: 'Edit' },
    { value: 'duplicate', label: 'Clone' },
    { value: 'delete', label: 'Delete', danger: true }
  ],
  empty: {
    title: 'No custom pages yet',
    description: 'Create a custom page to show your own page when a request ends in an error.'
  },
  firstUse: [
    {
      title: 'Error pages',
      description: 'Serve a branded page for 404, 500 and the other status codes.',
      actionLabel: 'Create custom page'
    }
  ],
  deleteConsequence:
    'The custom page will be deleted. Workloads that use it show the default error pages again.',
  form: [
    {
      title: 'General',
      fields: [
        { key: 'name', label: 'Name', control: 'input', required: true },
        { key: 'active', label: 'Active', control: 'switch' }
      ]
    },
    {
      title: 'Pages',
      fields: [{ key: 'pages', label: 'Pages', control: 'key-value', required: true }]
    }
  ]
})

export const customPageStatusLabel = (code: string) =>
  resourceCode(customPageResource, 'status', code).label

export const ERROR_CODES = [
  '400',
  '401',
  '403',
  '404',
  '405',
  '406',
  '408',
  '409',
  '410',
  '411',
  '414',
  '415',
  '416',
  '426',
  '429',
  '431',
  '500',
  '501',
  '502',
  '503',
  '504'
]

export const codeLabel = (code: string) => (code === 'default' ? 'Any other error' : code)

export type CustomPageEntryErrors = Partial<Record<keyof ViewCustomPagesEntry, string>>

export function entryErrors(
  entry: ViewCustomPagesEntry,
  repeated: boolean
): CustomPageEntryErrors | undefined {
  const errors: CustomPageEntryErrors = {}
  if (repeated) errors.code = 'Each status code has one page.'
  if (!entry.connector) errors.connector = 'Select a connector.'
  if (!entry.path.startsWith('/')) errors.path = 'Start the path with a slash, such as /404.html.'
  if (entry.ttl === null || entry.ttl < 0 || entry.ttl > 31_536_000)
    errors.ttl = 'Use 0 to 31,536,000 seconds.'
  if (entry.responseCode !== null && (entry.responseCode < 100 || entry.responseCode > 599))
    errors.responseCode = 'Use a code from 100 to 599, or leave it empty.'
  return Object.keys(errors).length ? errors : undefined
}

export const pageErrors = (pages: ViewCustomPagesEntry[]) =>
  pages.map((entry, index) =>
    entryErrors(entry, pages.findIndex((other) => other.code === entry.code) !== index)
  )

export type CustomPageFieldErrors = Partial<Record<keyof ViewCustomPagesFormValues, string>>

export function customPageErrors(values: ViewCustomPagesFormValues): CustomPageFieldErrors {
  const errors: CustomPageFieldErrors = {}
  const name = values.name.trim()
  if (!name) errors.name = 'Enter a name.'
  else if (name.length > 250) errors.name = 'Use at most 250 characters.'
  if (!values.pages.length) errors.pages = 'Add a page for at least one status code.'
  else if (pageErrors(values.pages).some(Boolean)) errors.pages = 'Fix the pages marked below.'
  return errors
}

export const blankCustomPage = (): ViewCustomPagesFormValues => ({
  name: '',
  active: true,
  pages: [{ code: '404', connector: '', path: '/404.html', ttl: 0, responseCode: null }]
})

export const copyCustomPage = (values: ViewCustomPagesFormValues) => ({
  ...values,
  pages: values.pages.map((entry) => ({ ...entry }))
})
```

## `parts/custom-page-list-controls.vue`

```ts
<script setup lang="ts">
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '@aziontech/ui/use-collection'

  export interface ViewCustomPagesListControlsProps {
    /** The `propertyFilterProps` of `useCollection`, bound to the filter. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The `preferencesProps` of `useCollection`, bound to the preferences dialog. */
    preferencesProps: CollectionPreferencesProps
    /** The filter's placeholder and accessible name: Filter custom pages. */
    label: string
    /** A request is in flight: Refresh spins. */
    loading?: boolean
    /** The list cannot be filtered yet (first load, failed load). */
    disabled?: boolean
    /** Nothing matches, so there is nothing to download. */
    downloadDisabled?: boolean
  }

  withDefaults(defineProps<ViewCustomPagesListControlsProps>(), {
    loading: false,
    disabled: false,
    downloadDisabled: false
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()
</script>

<template>
  <header class="flex items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow">
      <PropertyFilter
        v-bind="propertyFilterProps"
        :show-clear="loading || propertyFilterProps.totalCount > 0"
        :placeholder="label"
        :aria-label="label"
        :disabled="disabled"
      />
    </div>
    <div class="flex shrink-0 items-center gap-(--spacing-xs)">
      <Tooltip
        content="Refresh"
        class="shrink-0"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :loading="loading"
          aria-label="Refresh"
          @click="(event: MouseEvent) => emit('refresh', event)"
        />
      </Tooltip>
      <Tooltip
        content="Download CSV"
        class="shrink-0"
      >
        <IconButton
          icon="az az-download"
          variant="outline"
          size="medium"
          :disabled="downloadDisabled"
          aria-label="Download CSV"
          @click="(event: MouseEvent) => emit('download', event)"
        />
      </Tooltip>
      <CollectionPreferences
        v-bind="preferencesProps"
        title="Table preferences"
        :disabled="disabled"
      />
    </div>
  </header>
</template>
```

## `parts/custom-page-row-actions.vue`

```ts
<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import type { ResourceRowAction } from '@aziontech/ui/utils/resource-definition'
  import { computed } from 'vue'

  export interface ViewCustomPagesRowActionsProps {
    /** The record the menu acts on, read in the menu's accessible name. */
    name: string
    /** The menu items, from the resource definition; destructive ones go last, in their own group. */
    actions: ResourceRowAction[]
  }

  const props = defineProps<ViewCustomPagesRowActionsProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const ICONS: Record<string, string> = {
    edit: 'az az-pencil',
    view: 'az az-eye',
    duplicate: 'az az-copy',
    delete: 'az az-trash'
  }

  const groups = computed(() =>
    [props.actions.filter((a) => !a.danger), props.actions.filter((a) => a.danger)].filter(
      (group) => group.length
    )
  )
</script>

<template>
  <TableCellActions
    :name="name"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuGroup
      v-for="(group, index) in groups"
      :key="index"
    >
      <DropdownMenuItem
        v-for="action in group"
        :key="action.value"
        :value="action.value"
        :label="action.label"
        :severity="action.danger ? 'danger' : 'neutral'"
      >
        <template
          v-if="ICONS[action.value]"
          #leading
          ><i
            :class="ICONS[action.value]"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
  </TableCellActions>
</template>
```

## `parts/custom-page-form.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Skeleton from '@aziontech/ui/skeleton'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref, watch } from 'vue'

  import {
    blankCustomPage,
    copyCustomPage,
    customPageErrors,
    customPageResource,
    customPageStatusLabel
  } from '../lib/custom-page-resource'
  import { sampleConnectorOptions, sampleCustomPage } from '../sample'
  import CustomPageEntriesGroup from './custom-page-entries-group.vue'

  /** One page of the set: the file a status code shows. */
  export interface ViewCustomPagesEntry {
    /** The status code it replaces, or default for any code not listed. */
    code: string
    /** The ID of the connector that serves the file. */
    connector: string
    /** The path of the file on the connector. */
    path: string
    /** Seconds the page stays in the edge cache; 0 does not cache it. */
    ttl: number | null
    /** The code the visitor receives; empty keeps the original. */
    responseCode: number | null
  }

  /** Everything the create and settings form edits. */
  export interface ViewCustomPagesFormValues {
    /** Unique name. */
    name: string
    /** Whether workloads can use it. */
    active: boolean
    /** One page per status code. */
    pages: ViewCustomPagesEntry[]
  }

  /** A connector a page can be served from. */
  export interface ViewCustomPagesConnectorOption {
    /** Connector ID, the value a page stores. */
    id: string
    /** Connector name, the label of the option. */
    name: string
  }

  export interface ViewCustomPagesFormProps {
    /** Create a custom page, or edit the one in `customPage`. */
    mode?: 'create' | 'edit'
    /** The saved custom page in edit mode, the starting values in create mode. Left out, the sample (edit) or a blank form (create) renders. */
    customPage?: ViewCustomPagesFormValues
    /** The ID of the custom page being edited, shown beside its title. */
    customPageId?: string
    /** The connectors a page can be served from. Left out, the sample renders. */
    connectors?: ViewCustomPagesConnectorOption[]
    /** The custom page is loading: the page shows its skeleton. */
    loading?: boolean
    /** Why the custom page could not load: a danger alert with Retry replaces the form. */
    error?: string
    /** The save is in flight: the fields lock and the primary action spins. */
    saving?: boolean
    /** Why the last save failed, shown under the title with Retry; the values stay. */
    saveError?: string
  }

  const props = withDefaults(defineProps<ViewCustomPagesFormProps>(), {
    mode: 'edit',
    customPage: undefined,
    customPageId: '30418',
    connectors: undefined,
    loading: false,
    error: '',
    saving: false,
    saveError: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, values: ViewCustomPagesFormValues]
    cancel: [event: Event]
    retry: [event: MouseEvent]
  }>()

  const { noun } = customPageResource
  const creating = computed(() => props.mode === 'create')
  const seed = () =>
    copyCustomPage(props.customPage ?? (creating.value ? blankCustomPage() : sampleCustomPage))

  const form = ref<ViewCustomPagesFormValues>(seed())
  const submitted = ref(false)
  const formEl = ref<HTMLFormElement | null>(null)

  const errors = computed(() => (submitted.value ? customPageErrors(form.value) : {}))
  const title = computed(() =>
    creating.value ? `Create ${noun.lower}` : props.customPage?.name || sampleCustomPage.name
  )

  const guard = useUnsavedChanges(() => form.value, { enabled: () => !props.saving })

  watch(
    () => props.customPage,
    () => {
      form.value = seed()
      submitted.value = false
      guard.commit(copyCustomPage(form.value))
    }
  )

  const leave = async (event: Event) => {
    if (await guard.confirmLeave()) emit('cancel', event)
  }

  useEscapeToCancel((event) => void leave(event), {
    enabled: () => creating.value && !props.saving
  })

  const submit = async (event: Event) => {
    if (props.saving) return
    submitted.value = true
    const found = customPageErrors(form.value)
    if (Object.keys(found).length) {
      await focusFirstInvalid(formEl.value)
      return
    }
    emit('submit', event, copyCustomPage(form.value))
  }

  const discard = () => {
    form.value = copyCustomPage(guard.discard())
    submitted.value = false
  }
</script>

<template>
  <form
    ref="formEl"
    data-block="view/view-custom-pages"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
    :aria-label="title"
    novalidate
    @submit.prevent="submit"
  >
    <div class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col">
      <PageHeader
        :title="title"
        :description="
          creating
            ? 'Choose the page each error shows, served from one of your connectors.'
            : `${form.pages.length} error ${form.pages.length === 1 ? 'page' : 'pages'}`
        "
        size="small"
      >
        <template
          v-if="!creating && !loading && !error"
          #meta
        >
          <Tag
            :label="customPageStatusLabel(form.active ? 'active' : 'inactive')"
            :severity="form.active ? 'success' : 'neutral'"
            size="small"
          />
          <span class="text-body-sm text-(--text-muted)">ID {{ customPageId }}</span>
        </template>
      </PageHeader>
      <div
        v-if="loading"
        class="layout-section-start flex flex-col gap-(--layout-group-gap)"
        aria-busy="true"
        :aria-label="`Loading ${noun.lower}`"
      >
        <Skeleton
          v-for="band in 3"
          :key="band"
          height="8rem"
        />
      </div>
      <div
        v-else-if="error"
        class="layout-section-start"
      >
        <Alert
          severity="danger"
          :label="error"
          action-label="Retry"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
      </div>
      <template v-else>
        <div
          v-if="saveError"
          class="layout-section-start"
        >
          <Alert
            severity="danger"
            :title="creating ? `The ${noun.lower} was not created` : 'Your changes were not saved'"
            :label="saveError"
            action-label="Retry"
            @action="submit"
          />
        </div>
        <fieldset
          :disabled="saving"
          class="layout-section-start mx-0 flex min-w-0 flex-col gap-(--layout-section-gap) border-0 p-0"
        >
          <legend class="sr-only">{{ title }}</legend>
          <SettingsGroup
            label="General"
            hint="Name the set of pages; workloads pick it by name."
            anchor="general"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <SettingsRow
                    title="Name"
                    required
                    description="A unique name, shown where workloads choose their error pages."
                  >
                    <Input
                      v-model="form.name"
                      size="large"
                      class="w-full"
                      aria-label="Name"
                      placeholder="acme-store-errors"
                      autocomplete="off"
                      required
                      :invalid="!!errors.name"
                      :aria-describedby="errors.name ? 'custom-page-name-message' : undefined"
                    />
                    <FieldError
                      v-if="errors.name"
                      id="custom-page-name-message"
                      >{{ errors.name }}</FieldError
                    >
                  </SettingsRow>
                  <SettingsRow
                    title="Active"
                    variant="compact"
                    description="An inactive set keeps its pages; workloads that use it show the default error pages."
                  >
                    <Switch
                      v-model="form.active"
                      aria-label="Active"
                    />
                  </SettingsRow>
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>
          <CustomPageEntriesGroup
            v-model:values="form"
            :error="errors.pages"
            :show-row-errors="submitted"
            :connectors="connectors ?? sampleConnectorOptions"
          />
        </fieldset>
      </template>
    </div>
    <SaveBar
      key="create"
      v-if="creating"
      variant="centered"
    >
      <template #actions>
        <Button
          type="button"
          label="Cancel"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="leave"
        />
        <Button
          type="submit"
          variant="primary"
          size="medium"
          :loading="saving"
          :disabled="loading || !!error"
          :label="`Create ${noun.lower}`"
        />
      </template>
    </SaveBar>
    <SaveBar
      key="edit"
      v-else-if="guard.isDirty.value || saving"
      shortcut="meta+s"
      @save="submit"
    >
      <span>{{ saving ? 'Saving changes…' : 'You have unsaved changes.' }}</span>
      <template #actions>
        <Button
          type="button"
          label="Discard"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="discard"
        />
        <Button
          type="submit"
          variant="primary"
          size="medium"
          :loading="saving"
        >
          Save
          <Kbd
            meta
            size="small"
            aria-hidden="true"
            >S</Kbd
          >
        </Button>
      </template>
    </SaveBar>
    <ConfirmDialog
      v-bind="guard.dialogProps.value"
      data-testid="unsaved-changes-dialog"
    >
      <template #actions>
        <Button
          :label="guard.labels.value.keepEditing"
          variant="ghost"
          size="medium"
          data-autofocus
          @click="guard.keepEditing"
        />
        <Button
          :label="guard.labels.value.discard"
          variant="danger"
          size="medium"
          @click="guard.discardAndLeave"
        />
      </template>
    </ConfirmDialog>
  </form>
</template>
```

## `parts/custom-page-entries-group.vue`

```ts
<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { codeLabel, ERROR_CODES, pageErrors } from '../lib/custom-page-resource'
  import type {
    ViewCustomPagesConnectorOption,
    ViewCustomPagesEntry,
    ViewCustomPagesFormValues
  } from './custom-page-form.vue'

  export interface ViewCustomPagesEntriesGroupProps {
    /** The message of the pages list when it failed the last check. */
    error?: string
    /** Flag each page that fails its check; set once a save was pressed. */
    showRowErrors?: boolean
    /** The connectors a page can be served from. */
    connectors: ViewCustomPagesConnectorOption[]
  }

  const props = withDefaults(defineProps<ViewCustomPagesEntriesGroupProps>(), {
    error: '',
    showRowErrors: false
  })

  const values = defineModel<ViewCustomPagesFormValues>('values', { required: true })

  const COLUMNS = [
    { key: 'code', label: 'Status code', required: true },
    { key: 'connector', label: 'Connector', required: true },
    { key: 'path', label: 'Path', placeholder: '/404.html', required: true },
    { key: 'ttl', label: 'Cache TTL (seconds)' },
    { key: 'responseCode', label: 'Response code' }
  ]

  const codeOptions = [...ERROR_CODES, 'default'].map((value) => ({
    value,
    label: codeLabel(value)
  }))
  const connectorOptions = computed(() =>
    props.connectors.map((option) => ({ value: option.id, label: option.name }))
  )

  const nextCode = () =>
    ERROR_CODES.find((code) => !values.value.pages.some((entry) => entry.code === code)) ??
    'default'

  const newEntry = (): ViewCustomPagesEntry => ({
    code: nextCode(),
    connector: values.value.pages[0]?.connector ?? '',
    path: '',
    ttl: 0,
    responseCode: null
  })

  const rowErrors = computed(() => (props.showRowErrors ? pageErrors(values.value.pages) : []))
  const connectorName = (id: string) =>
    props.connectors.find((option) => option.id === id)?.name ?? ''
</script>

<template>
  <SettingsGroup
    label="Pages"
    hint="The page each status code shows. A page is a file the connector serves; Any other error covers the codes you do not list."
    anchor="pages"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Error pages"
            required
            variant="stacked"
            description="Pick a status code, the connector and the path of the file. Cache TTL keeps the page at the edge; Response code replaces the code the visitor receives."
          >
            <AttributeEditor
              id="custom-page-entries"
              v-model:items="values.pages"
              :definition="COLUMNS"
              :new-item="newEntry"
              :min-items="1"
              :limit="ERROR_CODES.length + 1"
              :errors="rowErrors"
              add-button-label="Add page"
              remove-button-label="Remove page"
              aria-label="Error pages"
            >
              <template #cell-code="{ value, update, invalid }">
                <Select
                  :model-value="value"
                  :options="codeOptions"
                  :display-value="codeLabel"
                  :invalid="invalid"
                  @update:model-value="update"
                >
                  <Select.Trigger aria-label="Status code" />
                  <Select.Content />
                </Select>
              </template>
              <template #cell-connector="{ value, update, invalid }">
                <Select
                  :model-value="value"
                  :options="connectorOptions"
                  :display-value="connectorName"
                  placeholder="Select a connector"
                  :invalid="invalid"
                  @update:model-value="update"
                >
                  <Select.Trigger aria-label="Connector" />
                  <Select.Content />
                </Select>
              </template>
              <template #cell-path="{ value, update, invalid }">
                <Input
                  :model-value="value"
                  aria-label="Path"
                  placeholder="/404.html"
                  autocomplete="off"
                  :spellcheck="false"
                  :invalid="invalid"
                  @update:model-value="update"
                />
              </template>
              <template #cell-ttl="{ value, update, invalid }">
                <NumberInput
                  :model-value="value"
                  :min="0"
                  :max="31536000"
                  :show-buttons="false"
                  nullable
                  aria-label="Cache TTL in seconds"
                  :invalid="invalid"
                  @update:model-value="update"
                />
              </template>
              <template #cell-responseCode="{ value, update, invalid }">
                <NumberInput
                  :model-value="value"
                  :min="100"
                  :max="599"
                  :show-buttons="false"
                  nullable
                  placeholder="Original"
                  aria-label="Response code"
                  :invalid="invalid"
                  @update:model-value="update"
                />
              </template>
            </AttributeEditor>
            <FieldError
              v-if="error"
              id="custom-page-entries-message"
              >{{ error }}</FieldError
            >
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```
