# ViewConnectors (`view/view-connectors`)

> The Connectors screens of the console, driven by one resource definition (`lib/connector-resource.ts`, checked by `defineResource`): the list page and the create and settings form. The list is the `view/view-table` shape with the connector's own columns: a medium `PageHeader` (Connectors, its one-line description, the outlined medium Documentation and the primary medium Create connector), the controls row (`PropertyFilter` over Name, Type, Status and Target, with the API codes read through the definition's labels: HTTP, Object Storage, Live Ingest; Refresh, Download CSV and `CollectionPreferences`), and a flush `Card` holding a borderless `DataTable` on `useCollection` (Name as a `TableCellLink` to the connector, Type, Status as `TableCellStatus`, a hidden ID as `TableCellId`, Target as a `TableCellLink` with its glyph: the bucket links to Object Storage, the addresses copy and show the rest behind `+N`, and Last modified as `TableCellTime`), the row menu from the definition (Edit, Clone, then Delete) and the typed `ConfirmDialog` whose sentence of consequence comes from the definition. Loading keeps the heading and shows skeleton rows; a failed load swaps the table for a danger `Alert` with Retry; no match fills the table with Clear filters; an account with none shows a flush `Card` with one medium `EmptyState` and the only Create connector. The form (`parts/connector-form.vue`) is one page body in two modes: create, with a persistent centred `SaveBar` (Cancel and Create connector, Escape cancels through the unsaved-changes guard), and settings, titled with the connector's name, its status `Tag` and ID, where a floating `SaveBar` (Discard and Save, ⌘ S) mounts only once a field changes. Three `SettingsGroup` bands of `SettingsRow`s in flush `Card`s: General (Name, the type as card radios, locked once created, and Active), Origin (by type: an `AttributeEditor` of addresses with port, Primary or Backup role and weight, plus the load balancer switch with its method and retries; an Object Storage bucket `Select` and prefix; or the Live Ingest endpoint) and Connection, a collapsed Advanced band (transport policy, host header, path prefix, timeouts, follow redirects). Fields turn invalid only after a save press, with a `FieldError` under each and focus on the first; the block emits `submit` with the typed values and the app passes `saving` or `saveError`.

- Surface: app
- Source: `blocks/view/view-connectors/view-connectors.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-connectors")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [PropertyFilter](../../components/property-filter.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-escape-to-cancel`, `use-unsaved-changes`, `utils/focus-invalid`, `utils/resource-definition`
- Skills: `azion-ui-azion-resources`, `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-create-surface`, `azion-ui-states`

## Asked as

connectors; connector list; connectors page; origin connectors; create connector; connector settings; edit connector; http origin; origin addresses; load balancer origin; object storage connector; bucket connector; live ingest connector; origin failover; backup origin; lista de conectores; conectores; criar conector; configurações do conector; origem http; balanceamento de origem; conector de bucket; lista de conectores de origen; conectores de origen; crear conector; configuración del conector; origen http; balanceo de carga de origen

The Connectors screens of the console: the list of connectors and the page that creates or edits one. A connector is where an application sends the requests it does not answer itself: HTTP origins (with load balancing and backups), an Object Storage bucket or a Live Ingest endpoint. Both screens read one typed `ResourceDefinition` (`lib/connector-resource.ts`), written by a person and checked by `defineResource`, so the noun, the columns, the labels of the API codes, the filters, the row menu, the empty sentence and the delete consequence live in one place. Both are page bodies for `ConsoleLayout`; the create page is rendered by the app's creation layout, without the rail.

## When to use

- The console's Connectors module: the list at `/connectors`, the create page at `/connectors/new` and the settings page at `/connectors/:id`.
- A shared console engine that draws Connectors: copy this block once and feed it the API through props.

## When not to use

- Another resource's list: start from `view/view-table` with that resource's own definition.
- Picking a connector inside another form (a Custom Pages row, a workload rule): use a `Select` of the connectors, as `view/view-custom-pages` does.
- Uploading files to a bucket: `view/view-file-browser`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Medium `PageHeader` with the definition's plural noun (Connectors) and description, the outlined medium Documentation (opens in a new tab) and the primary medium Create connector at the same height. While the list is empty the heading hides its own Create; the empty card holds the only one.

### B. Controls row — `PropertyFilter`, `Tooltip`, `IconButton`, `CollectionPreferences` (required)

`parts/connector-list-controls.vue`, the controls row of `view/view-table`: a `PropertyFilter` labelled Filter connectors over Name, Type, Status and Target (Type and Status suggest their values by label: HTTP, Object Storage, Live Ingest; Active, Inactive), then Refresh, Download CSV and `CollectionPreferences`, every control medium.

### C. Connectors table — `Card`, `DataTable`, `DataTablePagination` (required)

A flush `Card` around a borderless `DataTable` bound to `useCollection` (`url: true`, page sizes 10, 25 and 50, preferences saved under `connectors-table`). The columns come from the definition: Name (the principal column, never hidden), Type, Status, ID (hidden by default), Target and Last modified.

### D. Cell presets — `TableCellLink`, `TableCellStatus`, `TableCellId`, `TableCellTime` (required)

Name is a `TableCellLink` to `/connectors/:id`. Type prints the definition's label, never the API code (`live_ingest` reads Live Ingest). Status is a `TableCellStatus` whose label and severity come from the definition. Target is a `TableCellLink` with the type's glyph: a bucket links to Object Storage; HTTP addresses show the first, copy it, and list the rest behind `+N`. Last modified is `TableCellTime` with the last editor.

### E. Row menu and delete — `TableCellActions`, `ConfirmDialog`, `Alert` (required)

`parts/connector-row-actions.vue` draws the definition's `rowActions` (Edit and Clone, then Delete alone in the last group, in danger). Delete opens a `ConfirmDialog` with the warning `Alert`, the definition's sentence of consequence and the connector name as the confirmation phrase; while `deleting` the dialog stays open, and a `deleteError` replaces the warning.

### F. List states — `Alert`, `Card`, `EmptyState`, `Button` (required)

Loading keeps the heading and shows skeleton rows with the controls disabled. A failed load swaps the table for a danger `Alert` with Retry. No match fills the table's empty slot with No matching connectors and Clear filters. No connectors at all shows a flush `Card` with one medium `EmptyState` (the connectors glyph) and Create connector.

### G. Create and settings form — `PageHeader`, `SettingsGroup`, `SettingsRow`, `Card`, `SaveBar` (required)

`parts/connector-form.vue`, one page body in two modes. Create: a small `PageHeader` Create connector, and a persistent centred `SaveBar` with Cancel and Create connector; Escape cancels. Settings: the small `PageHeader` carries the connector's name, its type in the description and its status `Tag` and ID in the meta slot; a floating `SaveBar` with Discard and Save (⌘ S) mounts only once a field changes. Every exit of a changed form asks first through `useUnsavedChanges` and its `ConfirmDialog` (Keep editing, Discard changes).

### H. General band — `Input`, `RadioGroup`, `Switch` (required)

Name, the type as three card radios (HTTP, Object Storage, Live Ingest; locked on the settings page, with a sentence that says why) and Active.

### I. Origin band — `AttributeEditor`, `NumberInput`, `Select`, `Input`, `Switch` (required)

By type. HTTP: an `AttributeEditor` of addresses (address, port, Primary or Backup role, weight from 1 to 10; at least one row), then the Load balancer switch, which unfolds Method (Round robin, Least connections, IP hash) and Retries one level deeper. Object Storage: the bucket `Select` of the account's buckets and the prefix. Live Ingest: the endpoint.

### J. Connection band — `SettingsGroup collapsible`, `RadioGroup`, `Input`, `NumberInput`, `Switch` (optional)

The Advanced band, closed on load: transport policy (Preserve, HTTPS only, HTTP only), host header, path prefix, connection and read timeouts (1 to 300 seconds) and Follow redirects. Its defaults are what the API applies when the fields are left out. A save press that finds an error in it unfolds it.

### K. Validation and save failure — `FieldError`, `Alert` (required)

Fields turn invalid only after a save press: a `FieldError` under each, the address cells marked in the `AttributeEditor`, focus on the first. A failed save shows a danger `Alert` under the title (The connector was not created, or Your changes were not saved) with Retry, and keeps every value.

## Data

The block calls no API. `view-connectors.vue` exports `ViewConnectorsRecord`, `ViewConnectorsType`, `ViewConnectorsStatus` and `ViewConnectorsProps`; `parts/connector-form.vue` exports `ViewConnectorsFormValues`, `ViewConnectorsAddress`, `ViewConnectorsRole`, `ViewConnectorsTransport`, `ViewConnectorsBalanceMethod` and `ViewConnectorsFormProps`. `sample.ts` holds the rows, the buckets and the two saved connectors the variants show; a left-out prop renders them, never while `loading` or `error` is set. `lib/connector-resource.ts` holds `connectorResource` (the definition), the checks (`connectorErrors`, `addressErrors`) and `blankConnector`, the values the API applies when a field is left out.

| List prop     | Type                                    | What it does                                                                                        |
| ------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `connectors`  | `ViewConnectorsRecord[]`                | The rows, filtered, sorted and paged in the browser. `[]` is an account with none.                  |
| `loading`     | `boolean`                               | A request is in flight: with no rows the first load, with rows a refresh.                           |
| `error`       | `string`                                | Why the load failed; the danger `Alert` with Retry replaces the table.                              |
| `defaultText` | `string`                                | Search text the filter starts with.                                                                 |
| `deleting`    | `boolean`                               | The delete is in flight; the dialog stays open and Delete spins.                                    |
| `deleteError` | `string`                                | Why the delete was refused; the dialog stays open and the row stays.                                |
| `fetch`       | `(params) => Promise<{ items, total }>` | Server mode, in place of `connectors`: the server filters, sorts and pages; Refresh calls it again. |

| List event   | Payload                         | When                                                      |
| ------------ | ------------------------------- | --------------------------------------------------------- |
| `create`     | `(event)`                       | Create connector, in the heading or the empty card.       |
| `refresh`    | `(event)`                       | Refresh.                                                  |
| `retry`      | `(event)`                       | Retry in the error alert.                                 |
| `row-action` | `(event, { value, connector })` | Edit or Clone in the row menu, or Enter on a focused row. |
| `delete`     | `(event, connector)`            | The delete dialog was confirmed.                          |

| Form prop     | Type                       | What it does                                                                             |
| ------------- | -------------------------- | ---------------------------------------------------------------------------------------- |
| `mode`        | `'create' \| 'edit'`       | The create page or the settings page.                                                    |
| `connector`   | `ViewConnectorsFormValues` | The saved connector (edit) or the starting values (create). A new value resets the form. |
| `connectorId` | `string`                   | The ID shown beside the title.                                                           |
| `buckets`     | `string[]`                 | The account's buckets, for an Object Storage connector.                                  |
| `loading`     | `boolean`                  | The connector is loading: skeleton bands.                                                |
| `error`       | `string`                   | Why it could not load: a danger `Alert` with Retry.                                      |
| `saving`      | `boolean`                  | The save is in flight: the fields lock and the primary action spins.                     |
| `saveError`   | `string`                   | Why the save failed, under the title with Retry.                                         |

The form emits `submit(event, values)` only once the values pass `connectorErrors`, `cancel(event)` after the unsaved-changes guard lets the person leave, and `retry(event)` from the load error.

## Live on API v6

The review of the console against API v6 names no path for Connectors, and this repository holds no pinned v6 contract, so every path below is not pinned yet. Pin them from the contract before the screen goes live.

| Block surface                | Request                                   | Path           |
| ---------------------------- | ----------------------------------------- | -------------- |
| List (`connectors`, `fetch`) | List connectors, paged on the server      | not pinned yet |
| Delete (`delete`)            | Delete one connector                      | not pinned yet |
| Settings (`connector`)       | Read one connector                        | not pinned yet |
| Create (`submit`, `create`)  | Create a connector                        | not pinned yet |
| Settings (`submit`, `edit`)  | Update a connector                        | not pinned yet |
| Buckets (`buckets`)          | List the account's Object Storage buckets | not pinned yet |

The record and the form keep their own shape; an adapter beside the page maps the API onto it. The field names in the second column are the workspace API's names before v6 and must be checked against the pinned contract.

| Block field                                                          | API field (to confirm on v6)                       | When the API has no such field                                                                 |
| -------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `id`, `name`, `active` → `status`                                    | `id`, `name`, `active`                             | Required; without them there is no row.                                                        |
| `type`                                                               | `type` (`http`, `storage`, `live_ingest`)          | An unknown code prints its definition label or, if there is none, the code; add it to `codes`. |
| `addresses[]`                                                        | `attributes.addresses[]`                           | Required for HTTP.                                                                             |
| `addresses[].role`, `addresses[].weight`                             | the address's server role and weight               | Keep the column; record the gap. The block does not drop a column to match the API.            |
| `loadBalancer`, `balanceMethod`, `maxRetries`                        | `attributes.modules.load_balancer`                 | Keep the band; record the gap.                                                                 |
| `transport`, `hostHeader`, `pathPrefix`, `followRedirects`, timeouts | `attributes.connection_options`                    | Send nothing for a field the API lacks; the default is what the API applies.                   |
| `bucket`, `prefix`                                                   | `attributes.bucket`, `attributes.prefix`           | Required for Object Storage.                                                                   |
| `endpoint`                                                           | the Live Ingest endpoint                           | Required for Live Ingest.                                                                      |
| `target`, `targets`                                                  | derived: the addresses, the bucket or the endpoint | Derived in the adapter, never typed by the API.                                                |
| `lastEditor`, `modifiedAt`                                           | `last_editor`, `last_modified`                     | Show the muted dash of `TableCellTime`; do not hide the column.                                |

The screen keeps its full standard when the API lacks a field: the gap is recorded for the API team, and the UI does not degrade to mirror it (owner rule, F12-BN-3).

## Do

- Read every label, column, filter, menu item and the delete sentence from the definition; change the definition, not the template, when the resource changes.
- Print the label of an API code (HTTP, Object Storage, Live Ingest; Active, Inactive), never the code.
- Lock the type on the settings page and say why in the row.
- Keep the Connection band closed until a save finds an error in it.
- Pass `saving` and `saveError`; let the block keep the values on a failure.

## Don't

- Don't generate this page from the API schema or swap the bands for a `SchemaForm`.
- Don't add a second Create connector to the controls row or the empty card while the heading shows one.
- Don't show the Save bar on a settings page before a field changes.
- Don't remove the role, the weight or the load balancer because an API version lacks them; record the gap.
- Don't create a connector in a dialog; Connectors is a first-level resource and creates on a page.

## Copy

- **Title:** Connectors; description: one sentence with a period.
- **Actions:** Create connector, Documentation, Clear filters, Retry, Cancel, Discard, Save.
- **Types:** HTTP, Object Storage, Live Ingest. **Statuses:** Active, Inactive.
- **Empty:** No connectors yet, then one sentence on what a connector does.
- **Errors:** say what to enter: Enter a name., Enter a hostname or an IP address., Use a port from 1 to 65535.
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns `main`; the `PageHeader` title is the page's only `h1`, and it names the form.
- `/` focuses the filter; the rows are one tab stop with Arrow keys, Enter opens the focused row (emits `row-action` with `edit`) and Delete opens the delete dialog.
- Every icon-only control has a `Tooltip` and an `aria-label` with the same words; every address cell is named (Address, Port, Role, Weight).
- An invalid field carries `aria-invalid` and `aria-describedby` to its `FieldError`; a save press moves focus to the first one.
- The unsaved-changes and delete dialogs trap focus and return it to their trigger.
- Escape cancels the create page through the guard; on the settings page Escape does nothing.

## States

- List: the sample connectors, every status, with the filter, Refresh, Download CSV, preferences, sorting and pagination wired.
- Loading: the first load; the heading stays, the controls are disabled, Refresh spins and the table shows its skeleton rows.
- Error: the connectors could not load; the heading and the disabled controls stay, and a danger `Alert` with Retry takes the table's place.
- Empty: an account with no connectors (`[]`); a flush card with one `EmptyState` and the only Create connector.
- NoMatch: `defaultText="kubernetes"`; the table's empty slot says No matching connectors with Clear filters.
- Create: the blank HTTP connector with the persistent save bar.
- Settings: the HTTP connector with three addresses and the load balancer on.
- StorageSettings: the Object Storage connector with its bucket and prefix.
- SettingsLoading: skeleton bands under the settings heading.
- SaveError: a failed create with Retry and the values kept.

## Related

- `view/view-table` — the list shape this block repeats with its own columns.
- `view/view-custom-pages` — Custom Pages, served from a connector.
- `view/view-file-browser` — the files of an Object Storage bucket.
- `create/create-page` — the creation layout the create page renders in.
- `edit/edit-resource` — a workload's settings, where a connector is chosen.

## Variants

- `List` — primary (the code below)
- `Loading` — The first load: the heading stays, the filter, Download CSV and preferences are disabled, Refresh spins and the table shows its skeleton rows.
- `Error` — The connectors could not load: the heading and the disabled controls row stay, and a danger Alert with Retry takes the table's place.
- `Empty` — An account with no connectors left: the heading keeps Documentation, and a flush Card with one medium EmptyState holds the only Create connector.
- `NoMatch` — A search that matches no connector: the token stays in the filter and the table's empty slot says No matching connectors with Clear filters.
- `Create` — The create page body: Create connector with a blank HTTP connector (one primary address on port 443, Active on), the Origin band of addresses and the collapsed Connection band, and the persistent centred SaveBar with Cancel and Create connector; a save press flags the empty Name and the address, and emits submit only once the form is valid.
- `Settings` — An HTTP connector's settings page, titled with its name, its Active tag and ID: three addresses (two primaries with weights 3 and 1, a backup on port 8443), the load balancer on with Least connections, HTTPS only under Connection; the type is locked, and Discard and Save appear only once a field changes.
- `StorageSettings` — An Object Storage connector's settings: the Origin band holds the bucket Select and the /public prefix in place of the addresses and the load balancer.
- `SettingsLoading` — The connector is still arriving: the settings heading stays and skeleton bands stand in for the form.
- `SaveError` — A create that failed: a danger Alert under the title says the connector was not created, with Retry, and every value stays as typed.

Each variant is the same screen in another state: `get_block("view/view-connectors", { variant })`, or the file under `blocks/view/view-connectors/variants/`.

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
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import {
    type CollectionFetchParams,
    type CollectionFetchResult,
    type FilteringProperty,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { resourceCode } from '@aziontech/ui/utils/resource-definition'
  import { computed, ref, watch } from 'vue'

  import { connectorLabel, connectorResource as definition } from './lib/connector-resource'
  import ConnectorListControls from './parts/connector-list-controls.vue'
  import ConnectorRowActions from './parts/connector-row-actions.vue'
  import { sampleConnectors } from './sample'

  /** What the connector sends requests to: an HTTP origin, an Object Storage bucket or a Live Ingest endpoint. */
  export type ViewConnectorsType = 'http' | 'storage' | 'live_ingest'

  /** Whether applications can route to the connector. */
  export type ViewConnectorsStatus = 'active' | 'inactive'

  /** One row of the connectors list. */
  export interface ViewConnectorsRecord {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** Display name, linked to the connector's settings. */
    name: string
    /** The kind of target, an API code read through the definition's labels. */
    type: ViewConnectorsType
    /** Whether applications can route to it, an API code read through the definition's labels. */
    status: ViewConnectorsStatus
    /** The first address, the bucket or the endpoint, shown in the row. */
    target: string
    /** Every target, the first one included; the rest open from the row's more link. */
    targets: string[]
    /** Who changed it last. */
    lastEditor: string
    /** When it changed last. */
    modifiedAt: Date
  }

  export interface ViewConnectorsProps {
    /** The connectors to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    connectors?: ViewConnectorsRecord[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the connectors could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The delete request is in flight: the dialog stays open and Delete spins. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning. */
    deleteError?: string
    /** Server mode: loads one page for the filter, sort and page, in place of `connectors`. */
    fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<ViewConnectorsRecord>>
  }

  const props = withDefaults(defineProps<ViewConnectorsProps>(), {
    connectors: undefined,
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
      payload: { value: DropdownMenuItemValue; connector: ViewConnectorsRecord }
    ]
    delete: [event: Event, connector: ViewConnectorsRecord]
  }>()

  const { noun } = definition

  const source = computed<ViewConnectorsRecord[]>(
    () => props.connectors ?? (props.fetch || props.loading || props.error ? [] : sampleConnectors)
  )
  const items = ref<ViewConnectorsRecord[]>([])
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
    filtering: { fields: ['name', 'id', 'target', 'type', 'status'] },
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

  const tableEl = ref<TableExposed<ViewConnectorsRecord> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: `${definition.id}.csv` })

  const pending = ref<ViewConnectorsRecord | null>(null)
  const deleteOpen = ref(false)

  const askDelete = (row: ViewConnectorsRecord) => {
    pending.value = row
    deleteOpen.value = true
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: ViewConnectorsRecord) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, { value: 'edit', connector: row })
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: ViewConnectorsRecord) => {
    if (value === 'delete') askDelete(row)
    else emit('row-action', event, { value, connector: row })
  }

  const confirmDelete = (event: Event) => {
    const connector = pending.value
    if (!connector || props.deleting) return
    emit('delete', event, connector)
    if (props.connectors !== undefined || props.fetch) return
    items.value = items.value.filter((item) => item.id !== connector.id)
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

  const typeIcon = (row: ViewConnectorsRecord) =>
    row.type === 'storage' ? 'az az-object-storage' : row.type === 'http' ? 'az az-server' : ''
</script>

<template>
  <div
    data-block="view/view-connectors"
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
        <ConnectorListControls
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
              icon="az az-connectors"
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
              <template #cell-type="{ value }">
                {{ connectorLabel('type', value) }}
              </template>
              <template #cell-status="{ value }">
                <TableCellStatus
                  :label="connectorLabel('status', value)"
                  :severity="resourceCode(definition, 'status', value).severity ?? 'neutral'"
                />
              </template>
              <template #cell-id="{ value }">
                <TableCellId
                  :value="value"
                  :resource="noun.lower"
                />
              </template>
              <template #cell-target="{ row }">
                <TableCellLink
                  key="bucket"
                  v-if="row.type === 'storage'"
                  :label="row.target"
                  :to="`/object-storage/${row.target}`"
                  destination="Object Storage"
                  :icon="typeIcon(row)"
                />
                <TableCellLink
                  key="addresses"
                  v-else
                  :label="row.target"
                  :icon="typeIcon(row)"
                  :more="row.targets.slice(1).map((label) => ({ label }))"
                  :noun="{ one: 'address', other: 'addresses' }"
                  copyable
                />
              </template>
              <template #cell-modifiedAt="{ row }">
                <TableCellTime
                  :value="row.modifiedAt"
                  :author="row.lastEditor"
                />
              </template>
              <template #cell-actions="{ row }">
                <ConnectorRowActions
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
import type { ViewConnectorsFormValues } from './parts/connector-form.vue'
import type { ViewConnectorsRecord } from './view-connectors.vue'

const referenceTime = Date.UTC(2026, 10, 10, 12)
const hoursAgo = (hours: number) => new Date(referenceTime - hours * 3_600_000)

export const sampleConnectors: ViewConnectorsRecord[] = [
  {
    id: '1742108',
    name: 'acme-store-origin',
    type: 'http',
    status: 'active',
    target: 'origin.example.com',
    targets: ['origin.example.com', 'origin-2.example.com', '192.0.2.40'],
    lastEditor: 'Jane Doe',
    modifiedAt: hoursAgo(3)
  },
  {
    id: '1742115',
    name: 'site-assets',
    type: 'storage',
    status: 'active',
    target: 'site-assets',
    targets: ['site-assets'],
    lastEditor: 'Sam Lee',
    modifiedAt: hoursAgo(26)
  },
  {
    id: '1742131',
    name: 'api-gateway',
    type: 'http',
    status: 'active',
    target: 'api.example.com',
    targets: ['api.example.com', '198.51.100.24'],
    lastEditor: 'Priya Patel',
    modifiedAt: hoursAgo(52)
  },
  {
    id: '1742140',
    name: 'live-events',
    type: 'live_ingest',
    status: 'active',
    target: 'ingest.example.com',
    targets: ['ingest.example.com'],
    lastEditor: 'Alex Morgan',
    modifiedAt: hoursAgo(98)
  },
  {
    id: '1742152',
    name: 'docs-site-origin',
    type: 'http',
    status: 'inactive',
    target: 'docs.example.com',
    targets: ['docs.example.com'],
    lastEditor: 'John Smith',
    modifiedAt: hoursAgo(240)
  },
  {
    id: '1742167',
    name: 'staging-media',
    type: 'storage',
    status: 'inactive',
    target: 'staging-media',
    targets: ['staging-media'],
    lastEditor: 'Jane Doe',
    modifiedAt: hoursAgo(410)
  }
]

export const sampleBuckets = ['site-assets', 'staging-media', 'acme-store-images', 'backups']

export const sampleConnector: ViewConnectorsFormValues = {
  name: 'acme-store-origin',
  type: 'http',
  active: true,
  addresses: [
    { address: 'origin.example.com', port: 443, role: 'primary', weight: 3 },
    { address: 'origin-2.example.com', port: 443, role: 'primary', weight: 1 },
    { address: '192.0.2.40', port: 8443, role: 'backup', weight: 1 }
  ],
  bucket: '',
  prefix: '',
  endpoint: '',
  loadBalancer: true,
  balanceMethod: 'least_connections',
  maxRetries: 2,
  transport: 'force_https',
  hostHeader: 'origin.example.com',
  pathPrefix: '',
  connectionTimeout: 60,
  readTimeout: 120,
  followRedirects: false
}

export const sampleStorageConnector: ViewConnectorsFormValues = {
  ...sampleConnector,
  name: 'site-assets',
  type: 'storage',
  addresses: [],
  bucket: 'site-assets',
  prefix: '/public',
  loadBalancer: false,
  hostHeader: ''
}
```

## `lib/connector-resource.ts`

```ts
import { defineResource, resourceCode } from '@aziontech/ui/utils/resource-definition'

import type { ViewConnectorsAddress, ViewConnectorsFormValues } from '../parts/connector-form.vue'
import type { ViewConnectorsRecord } from '../view-connectors.vue'

export const connectorResource = defineResource<ViewConnectorsRecord, ViewConnectorsFormValues>({
  id: 'connectors',
  noun: {
    singular: 'Connector',
    lower: 'connector',
    plural: 'Connectors',
    pluralLower: 'connectors'
  },
  description: 'Point your applications at the origins, buckets and streams they read from.',
  documentationHref: 'https://example.com/docs/connectors',
  columns: [
    { key: 'name', header: 'Name', cell: 'name-link', sortable: true, narrow: true },
    { key: 'type', header: 'Type', cell: 'text', sortable: true },
    { key: 'status', header: 'Status', cell: 'status', sortable: true, narrow: true },
    { key: 'id', header: 'ID', cell: 'id', hidden: true },
    { key: 'target', header: 'Target', cell: 'link' },
    { key: 'modifiedAt', header: 'Last modified', cell: 'time', sortable: true }
  ],
  codes: {
    type: {
      http: { label: 'HTTP' },
      storage: { label: 'Object Storage' },
      live_ingest: { label: 'Live Ingest' }
    },
    status: {
      active: { label: 'Active', severity: 'success' },
      inactive: { label: 'Inactive', severity: 'neutral' }
    }
  },
  filters: [
    { key: 'name', label: 'Name' },
    { key: 'type', label: 'Type', options: ['http', 'storage', 'live_ingest'] },
    { key: 'status', label: 'Status', options: ['active', 'inactive'] },
    { key: 'target', label: 'Target' }
  ],
  rowActions: [
    { value: 'edit', label: 'Edit' },
    { value: 'duplicate', label: 'Clone' },
    { value: 'delete', label: 'Delete', danger: true }
  ],
  empty: {
    title: 'No connectors yet',
    description: 'Create a connector to send your applications’ requests to an origin or a bucket.'
  },
  firstUse: [
    {
      title: 'HTTP origin',
      description: 'Send requests to your servers, with load balancing across addresses.',
      actionLabel: 'Create connector'
    }
  ],
  deleteConsequence:
    'The connector will be deleted. Applications that route to it stop reaching its origin until they point at another connector.',
  form: [
    {
      title: 'General',
      fields: [
        { key: 'name', label: 'Name', control: 'input', required: true },
        { key: 'type', label: 'Type', control: 'radio-group', required: true },
        { key: 'active', label: 'Active', control: 'switch' }
      ]
    },
    {
      title: 'Origin',
      fields: [
        { key: 'addresses', label: 'Addresses', control: 'key-value', required: true },
        { key: 'bucket', label: 'Bucket', control: 'select', required: true },
        { key: 'prefix', label: 'Prefix', control: 'input' },
        { key: 'endpoint', label: 'Endpoint', control: 'input', required: true }
      ]
    },
    {
      title: 'Load balancer',
      fields: [
        { key: 'loadBalancer', label: 'Load balancer', control: 'switch' },
        { key: 'balanceMethod', label: 'Method', control: 'select' },
        { key: 'maxRetries', label: 'Retries', control: 'number' }
      ]
    },
    {
      title: 'Connection',
      advanced: true,
      fields: [
        { key: 'transport', label: 'Transport policy', control: 'radio-group' },
        { key: 'hostHeader', label: 'Host header', control: 'input' },
        { key: 'pathPrefix', label: 'Path prefix', control: 'input' },
        { key: 'connectionTimeout', label: 'Connection timeout', control: 'number' },
        { key: 'readTimeout', label: 'Read timeout', control: 'number' },
        { key: 'followRedirects', label: 'Follow redirects', control: 'switch' }
      ]
    }
  ]
})

export const connectorLabel = (key: 'type' | 'status', code: string) =>
  resourceCode(connectorResource, key, code).label

const HOST =
  /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i
const IPV4 = /^(\d{1,3})(\.\d{1,3}){3}$/
const IPV6 = /^[0-9a-f:]+$/i

export const isOriginAddress = (value: string) =>
  HOST.test(value) || IPV4.test(value) || (value.includes(':') && IPV6.test(value))

export type ConnectorAddressErrors = Partial<Record<keyof ViewConnectorsAddress, string>>

export function addressErrors(row: ViewConnectorsAddress): ConnectorAddressErrors | undefined {
  const errors: ConnectorAddressErrors = {}
  const address = row.address.trim()
  if (!address) errors.address = 'Enter an address.'
  else if (!isOriginAddress(address)) errors.address = 'Enter a hostname or an IP address.'
  if (row.port === null || row.port < 1 || row.port > 65535)
    errors.port = 'Use a port from 1 to 65535.'
  if (row.weight === null || row.weight < 1 || row.weight > 10) errors.weight = 'Use 1 to 10.'
  return Object.keys(errors).length ? errors : undefined
}

export type ConnectorFieldErrors = Partial<Record<keyof ViewConnectorsFormValues, string>>

function originErrors(values: ViewConnectorsFormValues): ConnectorFieldErrors {
  if (values.type === 'storage')
    return values.bucket ? {} : { bucket: 'Select the bucket the connector reads from.' }
  if (values.type === 'live_ingest')
    return values.endpoint.trim() ? {} : { endpoint: 'Enter the ingest endpoint.' }
  if (!values.addresses.length) return { addresses: 'Add at least one address.' }
  if (!values.addresses.some((row) => row.role === 'primary'))
    return { addresses: 'Keep at least one primary address; backups only take over.' }
  return values.addresses.some((row) => addressErrors(row))
    ? { addresses: 'Fix the addresses marked below.' }
    : {}
}

export function connectorErrors(values: ViewConnectorsFormValues): ConnectorFieldErrors {
  const errors: ConnectorFieldErrors = { ...originErrors(values) }
  const name = values.name.trim()
  if (!name) errors.name = 'Enter a name.'
  else if (name.length > 250) errors.name = 'Use at most 250 characters.'
  if (values.pathPrefix && !values.pathPrefix.startsWith('/'))
    errors.pathPrefix = 'Start the path with a slash, such as /static.'
  if (
    values.connectionTimeout === null ||
    values.connectionTimeout < 1 ||
    values.connectionTimeout > 300
  )
    errors.connectionTimeout = 'Use 1 to 300 seconds.'
  if (values.readTimeout === null || values.readTimeout < 1 || values.readTimeout > 300)
    errors.readTimeout = 'Use 1 to 300 seconds.'
  return errors
}

export const blankConnector = (): ViewConnectorsFormValues => ({
  name: '',
  type: 'http',
  active: true,
  addresses: [{ address: '', port: 443, role: 'primary', weight: 1 }],
  bucket: '',
  prefix: '',
  endpoint: '',
  loadBalancer: false,
  balanceMethod: 'round_robin',
  maxRetries: 2,
  transport: 'preserve',
  hostHeader: '',
  pathPrefix: '',
  connectionTimeout: 60,
  readTimeout: 120,
  followRedirects: false
})

export const cloneConnector = (values: ViewConnectorsFormValues): ViewConnectorsFormValues =>
  JSON.parse(JSON.stringify(values)) as ViewConnectorsFormValues
```

## `parts/connector-list-controls.vue`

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

  export interface ViewConnectorsListControlsProps {
    /** The `propertyFilterProps` of `useCollection`, bound to the filter. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The `preferencesProps` of `useCollection`, bound to the preferences dialog. */
    preferencesProps: CollectionPreferencesProps
    /** The filter's placeholder and accessible name: Filter connectors. */
    label: string
    /** A request is in flight: Refresh spins. */
    loading?: boolean
    /** The list cannot be filtered yet (first load, failed load). */
    disabled?: boolean
    /** Nothing matches, so there is nothing to download. */
    downloadDisabled?: boolean
  }

  withDefaults(defineProps<ViewConnectorsListControlsProps>(), {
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

## `parts/connector-row-actions.vue`

```ts
<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import type { ResourceRowAction } from '@aziontech/ui/utils/resource-definition'
  import { computed } from 'vue'

  export interface ViewConnectorsRowActionsProps {
    /** The record the menu acts on, read in the menu's accessible name. */
    name: string
    /** The menu items, from the resource definition; destructive ones go last, in their own group. */
    actions: ResourceRowAction[]
  }

  const props = defineProps<ViewConnectorsRowActionsProps>()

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

## `parts/connector-form.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref, watch } from 'vue'

  import {
    blankConnector,
    cloneConnector,
    connectorErrors,
    connectorLabel,
    connectorResource
  } from '../lib/connector-resource'
  import { sampleBuckets, sampleConnector } from '../sample'
  import type { ViewConnectorsType } from '../view-connectors.vue'
  import ConnectorConnectionGroup from './connector-connection-group.vue'
  import ConnectorGeneralGroup from './connector-general-group.vue'
  import ConnectorOriginGroup from './connector-origin-group.vue'

  /** Which address takes the traffic: primaries share it, a backup takes over when they all fail. */
  export type ViewConnectorsRole = 'primary' | 'backup'

  /** How a request reaches an HTTP origin. */
  export type ViewConnectorsTransport = 'preserve' | 'force_https' | 'force_http'

  /** How the load balancer picks the next address. */
  export type ViewConnectorsBalanceMethod = 'round_robin' | 'least_connections' | 'ip_hash'

  /** One origin address of an HTTP connector. */
  export interface ViewConnectorsAddress {
    /** Hostname or IP address. */
    address: string
    /** TCP port, from 1 to 65535. */
    port: number | null
    /** Primary or backup. */
    role: ViewConnectorsRole
    /** Share of the traffic among the primaries, from 1 to 10. */
    weight: number | null
  }

  /** Everything the create and settings form edits. */
  export interface ViewConnectorsFormValues {
    /** Unique name. */
    name: string
    /** What the connector sends requests to. */
    type: ViewConnectorsType
    /** Whether applications can route to it. */
    active: boolean
    /** The origin addresses of an HTTP connector. */
    addresses: ViewConnectorsAddress[]
    /** The bucket of an Object Storage connector. */
    bucket: string
    /** The folder inside the bucket. */
    prefix: string
    /** The hostname of a Live Ingest connector. */
    endpoint: string
    /** Spread requests across the primary addresses. */
    loadBalancer: boolean
    /** How the next address is picked. */
    balanceMethod: ViewConnectorsBalanceMethod
    /** Other addresses a failed request tries. */
    maxRetries: number
    /** How a request reaches the origin. */
    transport: ViewConnectorsTransport
    /** The Host header the origin receives; empty sends the visitor's. */
    hostHeader: string
    /** Added before every request path. */
    pathPrefix: string
    /** Seconds to wait for the connection. */
    connectionTimeout: number | null
    /** Seconds to wait for the answer. */
    readTimeout: number | null
    /** Follow a redirect from the origin. */
    followRedirects: boolean
  }

  export interface ViewConnectorsFormProps {
    /** Create a connector, or edit the one in `connector`. */
    mode?: 'create' | 'edit'
    /** The saved connector in edit mode, the starting values in create mode. Left out, the sample (edit) or a blank form (create) renders. */
    connector?: ViewConnectorsFormValues
    /** The ID of the connector being edited, shown beside its title. */
    connectorId?: string
    /** The buckets of the account, offered for an Object Storage connector. Left out, the sample renders. */
    buckets?: string[]
    /** The connector is loading: the page shows its skeleton. */
    loading?: boolean
    /** Why the connector could not load: a danger alert with Retry replaces the form. */
    error?: string
    /** The save is in flight: the fields lock and the primary action spins. */
    saving?: boolean
    /** Why the last save failed, shown under the title with Retry; the values stay. */
    saveError?: string
  }

  const props = withDefaults(defineProps<ViewConnectorsFormProps>(), {
    mode: 'edit',
    connector: undefined,
    connectorId: '1742108',
    buckets: undefined,
    loading: false,
    error: '',
    saving: false,
    saveError: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, values: ViewConnectorsFormValues]
    cancel: [event: Event]
    retry: [event: MouseEvent]
  }>()

  const { noun } = connectorResource
  const creating = computed(() => props.mode === 'create')
  const seed = () =>
    cloneConnector(props.connector ?? (creating.value ? blankConnector() : sampleConnector))

  const form = ref<ViewConnectorsFormValues>(seed())
  const submitted = ref(false)
  const connectionOpen = ref(false)
  const formEl = ref<HTMLFormElement | null>(null)

  const errors = computed(() => (submitted.value ? connectorErrors(form.value) : {}))
  const title = computed(() =>
    creating.value ? `Create ${noun.lower}` : props.connector?.name || sampleConnector.name
  )

  const guard = useUnsavedChanges(() => form.value, { enabled: () => !props.saving })

  watch(
    () => props.connector,
    () => {
      form.value = seed()
      submitted.value = false
      guard.commit(cloneConnector(form.value))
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
    const found = connectorErrors(form.value)
    if (Object.keys(found).length) {
      if (found.pathPrefix || found.connectionTimeout || found.readTimeout)
        connectionOpen.value = true
      await focusFirstInvalid(formEl.value)
      return
    }
    emit('submit', event, cloneConnector(form.value))
  }

  const discard = () => {
    form.value = cloneConnector(guard.discard())
    submitted.value = false
  }
</script>

<template>
  <form
    ref="formEl"
    data-block="view/view-connectors"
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
            ? 'Point your applications at an origin, a bucket or a stream.'
            : `${connectorLabel('type', form.type)} ${noun.lower}`
        "
        size="small"
      >
        <template
          v-if="!creating && !loading && !error"
          #meta
        >
          <Tag
            :label="connectorLabel('status', form.active ? 'active' : 'inactive')"
            :severity="form.active ? 'success' : 'neutral'"
            size="small"
          />
          <span class="text-body-sm text-(--text-muted)">ID {{ connectorId }}</span>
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
          <ConnectorGeneralGroup
            v-model:values="form"
            :errors="errors"
            :lock-type="!creating"
          />
          <ConnectorOriginGroup
            v-model:values="form"
            :errors="errors"
            :show-address-errors="submitted"
            :buckets="buckets ?? sampleBuckets"
          />
          <ConnectorConnectionGroup
            v-model:values="form"
            v-model:open="connectionOpen"
            :errors="errors"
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

## `parts/connector-general-group.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'

  import type { ConnectorFieldErrors } from '../lib/connector-resource'
  import type { ViewConnectorsFormValues } from './connector-form.vue'

  export interface ViewConnectorsGeneralGroupProps {
    /** The messages of the fields that failed the last check. */
    errors: ConnectorFieldErrors
    /** The type cannot change once the connector exists. */
    lockType?: boolean
  }

  withDefaults(defineProps<ViewConnectorsGeneralGroupProps>(), { lockType: false })

  const values = defineModel<ViewConnectorsFormValues>('values', { required: true })

  const typeOptions = [
    {
      value: 'http',
      label: 'HTTP',
      description: 'Your own servers, by hostname or IP address, with load balancing and failover.'
    },
    {
      value: 'storage',
      label: 'Object Storage',
      description: 'A bucket in your account; files are served as they are stored.'
    },
    {
      value: 'live_ingest',
      label: 'Live Ingest',
      description: 'The ingest endpoint of a live stream.'
    }
  ]
</script>

<template>
  <SettingsGroup
    label="General"
    hint="Name the connector and choose what it sends requests to. Applications pick it by name."
    anchor="general"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Name"
            required
            description="A unique name, shown where applications choose a connector."
          >
            <Input
              v-model="values.name"
              size="large"
              class="w-full"
              aria-label="Name"
              placeholder="acme-store-origin"
              autocomplete="off"
              required
              :invalid="!!errors.name"
              :aria-describedby="errors.name ? 'connector-name-message' : undefined"
            />
            <FieldError
              v-if="errors.name"
              id="connector-name-message"
              >{{ errors.name }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            title="Type"
            variant="stacked"
            :description="
              lockType
                ? 'The type cannot change after the connector is created; create another connector for a different target.'
                : ''
            "
          >
            <RadioGroup
              v-model="values.type"
              :options="typeOptions"
              variant="card"
              name="connector-type"
              aria-label="Type"
              :disabled="lockType"
            />
          </SettingsRow>
          <SettingsRow
            title="Active"
            variant="compact"
            description="An inactive connector keeps its settings; applications that route to it get an error page."
          >
            <Switch
              v-model="values.active"
              aria-label="Active"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/connector-origin-group.vue`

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
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { addressErrors, type ConnectorFieldErrors } from '../lib/connector-resource'
  import type { ViewConnectorsAddress, ViewConnectorsFormValues } from './connector-form.vue'

  export interface ViewConnectorsOriginGroupProps {
    /** The messages of the fields that failed the last check. */
    errors: ConnectorFieldErrors
    /** Flag each address that fails its check; set once a save was pressed. */
    showAddressErrors?: boolean
    /** The buckets of the account, offered for an Object Storage connector. */
    buckets?: string[]
  }

  const props = withDefaults(defineProps<ViewConnectorsOriginGroupProps>(), {
    showAddressErrors: false,
    buckets: () => []
  })

  const values = defineModel<ViewConnectorsFormValues>('values', { required: true })

  const ADDRESS_COLUMNS = [
    { key: 'address', label: 'Address', placeholder: 'origin.example.com', required: true },
    { key: 'port', label: 'Port', required: true },
    { key: 'role', label: 'Role' },
    { key: 'weight', label: 'Weight' }
  ]

  const ROLE_OPTIONS = [
    { value: 'primary', label: 'Primary' },
    { value: 'backup', label: 'Backup' }
  ]

  const METHOD_OPTIONS = [
    { value: 'round_robin', label: 'Round robin' },
    { value: 'least_connections', label: 'Least connections' },
    { value: 'ip_hash', label: 'IP hash' }
  ]

  const newAddress = (): ViewConnectorsAddress => ({
    address: '',
    port: 443,
    role: 'primary',
    weight: 1
  })

  const bucketOptions = computed(() => props.buckets.map((value) => ({ value, label: value })))
  const rowErrors = computed(() =>
    props.showAddressErrors ? values.value.addresses.map((row) => addressErrors(row)) : []
  )
  const methodLabel = (value: string) =>
    METHOD_OPTIONS.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <SettingsGroup
    label="Origin"
    :hint="
      values.type === 'http'
        ? 'The servers that answer the requests. Backups take traffic only when every primary fails.'
        : values.type === 'storage'
          ? 'The bucket the files are read from, and the folder inside it.'
          : 'The endpoint the stream is pulled from.'
    "
    anchor="origin"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <template v-if="values.type === 'http'">
            <SettingsRow
              title="Addresses"
              required
              variant="stacked"
              description="Hostnames or IP addresses, each with its port. A higher weight gets more of the traffic."
            >
              <AttributeEditor
                id="connector-addresses"
                v-model:items="values.addresses"
                :definition="ADDRESS_COLUMNS"
                :new-item="newAddress"
                :min-items="1"
                :limit="20"
                :errors="rowErrors"
                add-button-label="Add address"
                remove-button-label="Remove address"
                aria-label="Addresses"
              >
                <template #cell-port="{ value, update, invalid }">
                  <NumberInput
                    :model-value="value"
                    :min="1"
                    :max="65535"
                    :show-buttons="false"
                    nullable
                    aria-label="Port"
                    :invalid="invalid"
                    @update:model-value="update"
                  />
                </template>
                <template #cell-role="{ value, update }">
                  <Select
                    :model-value="value"
                    :options="ROLE_OPTIONS"
                    @update:model-value="update"
                  >
                    <Select.Trigger aria-label="Role" />
                    <Select.Content />
                  </Select>
                </template>
                <template #cell-weight="{ value, update, invalid }">
                  <NumberInput
                    :model-value="value"
                    :min="1"
                    :max="10"
                    nullable
                    aria-label="Weight"
                    :invalid="invalid"
                    @update:model-value="update"
                  />
                </template>
              </AttributeEditor>
              <FieldError
                v-if="errors.addresses"
                id="connector-addresses-message"
                >{{ errors.addresses }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              title="Load balancer"
              variant="compact"
              description="Spread the requests across the primary addresses instead of sending them all to the first."
            >
              <Switch
                v-model="values.loadBalancer"
                aria-label="Load balancer"
              />
            </SettingsRow>
            <template v-if="values.loadBalancer">
              <SettingsRow
                title="Method"
                :depth="1"
                description="How the next address is picked."
              >
                <Select
                  v-model="values.balanceMethod"
                  :options="METHOD_OPTIONS"
                  :display-value="methodLabel"
                  size="large"
                  class="w-full"
                >
                  <Select.Trigger aria-label="Method" />
                  <Select.Content />
                </Select>
              </SettingsRow>
              <SettingsRow
                title="Retries"
                :depth="1"
                description="How many other addresses a failed request tries before it returns an error."
              >
                <NumberInput
                  v-model="values.maxRetries"
                  :min="0"
                  :max="5"
                  size="large"
                  aria-label="Retries"
                />
              </SettingsRow>
            </template>
          </template>
          <template v-else-if="values.type === 'storage'">
            <SettingsRow
              title="Bucket"
              required
              description="An Object Storage bucket of this account."
            >
              <Select
                v-model="values.bucket"
                :options="bucketOptions"
                placeholder="Select a bucket"
                size="large"
                class="w-full"
                required
                :invalid="!!errors.bucket"
              >
                <Select.Trigger
                  aria-label="Bucket"
                  :aria-describedby="errors.bucket ? 'connector-bucket-message' : undefined"
                />
                <Select.Content />
              </Select>
              <FieldError
                v-if="errors.bucket"
                id="connector-bucket-message"
                >{{ errors.bucket }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              title="Prefix"
              description="The folder the files are read from. Leave it empty to read from the root of the bucket."
            >
              <Input
                v-model="values.prefix"
                size="large"
                class="w-full"
                aria-label="Prefix"
                placeholder="/public"
                autocomplete="off"
              />
            </SettingsRow>
          </template>
          <SettingsRow
            v-else
            title="Endpoint"
            required
            description="The hostname the live stream is ingested on."
          >
            <Input
              v-model="values.endpoint"
              size="large"
              class="w-full"
              aria-label="Endpoint"
              placeholder="ingest.example.com"
              autocomplete="off"
              required
              :invalid="!!errors.endpoint"
              :aria-describedby="errors.endpoint ? 'connector-endpoint-message' : undefined"
            />
            <FieldError
              v-if="errors.endpoint"
              id="connector-endpoint-message"
              >{{ errors.endpoint }}</FieldError
            >
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/connector-connection-group.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import NumberInput from '@aziontech/ui/number-input'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'

  import type { ConnectorFieldErrors } from '../lib/connector-resource'
  import type { ViewConnectorsFormValues } from './connector-form.vue'

  export interface ViewConnectorsConnectionGroupProps {
    /** The messages of the fields that failed the last check. */
    errors: ConnectorFieldErrors
  }

  defineProps<ViewConnectorsConnectionGroupProps>()

  const values = defineModel<ViewConnectorsFormValues>('values', { required: true })
  const open = defineModel<boolean>('open', { default: false })

  const TRANSPORT_OPTIONS = [
    {
      value: 'preserve',
      label: 'Preserve',
      description: 'Reach the origin over the protocol the visitor used.'
    },
    {
      value: 'force_https',
      label: 'HTTPS only',
      description: 'Always reach the origin over HTTPS.'
    },
    { value: 'force_http', label: 'HTTP only', description: 'Always reach the origin over HTTP.' }
  ]
</script>

<template>
  <SettingsGroup
    label="Connection"
    hint="How requests reach the origin. The defaults suit most origins."
    v-model:open="open"
    anchor="connection"
    collapsible
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            v-if="values.type === 'http'"
            title="Transport policy"
            variant="stacked"
          >
            <RadioGroup
              v-model="values.transport"
              :options="TRANSPORT_OPTIONS"
              name="connector-transport"
              aria-label="Transport policy"
            />
          </SettingsRow>
          <SettingsRow
            key="host-header"
            v-if="values.type === 'http'"
            title="Host header"
            description="The Host the origin receives. Leave it empty to send the visitor's host."
          >
            <Input
              v-model="values.hostHeader"
              size="large"
              class="w-full"
              aria-label="Host header"
              placeholder="origin.example.com"
              autocomplete="off"
            />
          </SettingsRow>
          <SettingsRow
            title="Path prefix"
            description="Added before every request path, such as /static."
          >
            <Input
              v-model="values.pathPrefix"
              size="large"
              class="w-full"
              aria-label="Path prefix"
              placeholder="/static"
              autocomplete="off"
              :invalid="!!errors.pathPrefix"
              :aria-describedby="errors.pathPrefix ? 'connector-path-prefix-message' : undefined"
            />
            <FieldError
              v-if="errors.pathPrefix"
              id="connector-path-prefix-message"
              >{{ errors.pathPrefix }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            title="Connection timeout"
            description="Seconds to wait for the origin to accept the connection, from 1 to 300."
          >
            <NumberInput
              v-model="values.connectionTimeout"
              :min="1"
              :max="300"
              nullable
              size="large"
              aria-label="Connection timeout in seconds"
              :invalid="!!errors.connectionTimeout"
              :aria-describedby="
                errors.connectionTimeout ? 'connector-connection-timeout-message' : undefined
              "
            />
            <FieldError
              v-if="errors.connectionTimeout"
              id="connector-connection-timeout-message"
              >{{ errors.connectionTimeout }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            title="Read timeout"
            description="Seconds to wait for the origin's answer, from 1 to 300."
          >
            <NumberInput
              v-model="values.readTimeout"
              :min="1"
              :max="300"
              nullable
              size="large"
              aria-label="Read timeout in seconds"
              :invalid="!!errors.readTimeout"
              :aria-describedby="errors.readTimeout ? 'connector-read-timeout-message' : undefined"
            />
            <FieldError
              v-if="errors.readTimeout"
              id="connector-read-timeout-message"
              >{{ errors.readTimeout }}</FieldError
            >
          </SettingsRow>
          <SettingsRow
            key="follow-redirects"
            v-if="values.type === 'http'"
            title="Follow redirects"
            variant="compact"
            description="Follow a redirect from the origin instead of passing it to the visitor."
          >
            <Switch
              v-model="values.followRedirects"
              aria-label="Follow redirects"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```
