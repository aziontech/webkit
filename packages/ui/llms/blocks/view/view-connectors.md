# ViewConnectors (`view/view-connectors`)

> The Connectors list of the console and its create and settings form, for the origins an application reads from: HTTP addresses, an Object Storage bucket or Live Ingest. Use it for that product, or copy its form for a resource whose fields change with its type. For a plain list, use `view/view-table`.

- Surface: app
- Source: `blocks/view/view-connectors/view-connectors.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-connectors")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), `FieldError`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [NumberInput](../../components/number-input.md), [PageHeader](../../components/page-header.md), [RadioGroup](../../components/radio-group.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, `use-collection`, `use-escape-to-cancel`, `use-leave-guard`, `utils/focus-invalid`, `utils/resource-definition`
- Skills: `azion-ui-product-screens`, `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-create-surface`, `azion-ui-states`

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

- A. Page heading — `PageHeader`, `Button` (required)
- B. Controls row — `CollectionControls` (required)
- C. Connectors table — `Card`, `DataTable`, `DataTablePagination` (required)
- D. Cell presets — `TableCellLink`, `TableCellStatus`, `TableCellId`, `TableCellTime` (required)
- E. Row menu and delete — `TableCellActions`, `ConfirmDialog`, `Alert` (required)
- F. List states — `Alert`, `Card`, `EmptyState`, `ListState`, `Button` (required)
- G. Create and settings form — `PageHeader`, `SettingsGroup`, `SettingsRow`, `Card`, `SaveBar` (required)
- H. General band — `Input`, `RadioGroup`, `Switch` (required)
- I. Origin band — `AttributeEditor`, `NumberInput`, `Select`, `Input`, `Switch` (required)
- J. Connection band — `SettingsGroup collapsible`, `RadioGroup`, `Input`, `NumberInput`, `Switch` (optional)
- K. Validation and save failure — `FieldError`, `Alert` (required)

What each part takes: [view-connectors/api.md](view-connectors/api.md#building-blocks).

## Data

The block calls no API. `view-connectors.vue` exports `ViewConnectorsRecord`, `ViewConnectorsType`, `ViewConnectorsStatus` and `ViewConnectorsProps`; `parts/connector-form.vue` exports `ViewConnectorsFormValues`, `ViewConnectorsAddress`, `ViewConnectorsRole`, `ViewConnectorsTransport`, `ViewConnectorsBalanceMethod` and `ViewConnectorsFormProps`. `sample.ts` holds the rows, the buckets and the two saved connectors the variants show; the page and the form never read it. With `connectors` left out the list is empty; the form in edit mode with no `connector` and nothing loading opens blank, so check that the connector exists before you render it. `lib/connector-resource.ts` holds `connectorResourceOf(copy)` and `connectorResource` (the definition, built from `lib/connectors-copy.ts`), the checks (`connectorErrors`, `addressErrors`) and `blankConnector`, the values the API applies when a field is left out.

| Prop | Type | What it does |
| --- | --- | --- |
| `connectors` | `ViewConnectorsRecord[]` | The rows, filtered, sorted and paged in the browser. `[]` is an account with none. |
| `loading` | `boolean` | A request is in flight: with no rows the first load, with rows a refresh. |
| `error` | `string` | Why the load failed; the danger `Alert` with Try again replaces the table. |
| `defaultText` | `string` | Search text the filter starts with. |
| `deleting` | `boolean` | The delete is in flight; the dialog stays open and Delete spins. |
| `deleteError` | `string` | Why the delete was refused; the dialog stays open and the row stays. |
| `fetch` | `(params) => Promise<{ items, total }>` | Server mode, in place of `connectors`: the server filters, sorts and pages; Refresh calls it again. |
| `labels` | `ViewConnectorsLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event)` | Create connector, in the heading or the empty card. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `row-action` | `(event, { value, connector })` | Edit or Clone in the row menu, or Enter on a focused row. |
| `delete` | `(event, connector)` | The delete dialog was confirmed. |

The form, `parts/connector-form.vue`, takes:

| Prop | Type | What it does |
| --- | --- | --- |
| `mode` | `'create' \| 'edit'` | The create page or the settings page. |
| `connector` | `ViewConnectorsFormValues` | The saved connector (edit) or the starting values (create). A new value resets the form. |
| `connectorId` | `string` | The ID shown beside the title. |
| `buckets` | `string[]` | The account's buckets, for an Object Storage connector. |
| `loading` | `boolean` | The connector is loading: skeleton bands. |
| `error` | `string` | Why it could not load: a danger `Alert` with Try again. |
| `saving` | `boolean` | The save is in flight: the fields lock and the primary action spins. |
| `saveError` | `string` | Why the save failed, under the title with Try again. |

The form emits `submit(event, values)` only once the values pass `connectorErrors`, `cancel(event)` after the unsaved-changes guard lets the person leave, and `retry(event)` from the load error.

### When a value is missing

| Block field | When there is none |
| --- | --- |
| `id`, `name`, `status`, `type` | required; a `type` with no entry in `codes` prints the code, so add it there |
| `addresses` (HTTP), `bucket` (Object Storage), `endpoint` (Live Ingest) | required for that type |
| `target`, `targets` | derive them from the addresses, the bucket or the endpoint |
| `addresses[].role`, `addresses[].weight`, `loadBalancer`, `balanceMethod`, `maxRetries` | keep the column and the band |
| `transport`, `hostHeader`, `pathPrefix`, `followRedirects`, timeouts | leave them out of the request; the server's default applies |
| `lastEditor`, `modifiedAt` | the muted dash of `TableCellTime`; the column stays |

## Do

- Read every label, column, filter, menu item and the delete sentence from the definition; change the definition, not the template, when the resource changes.
- Print the label of an API code (HTTP, Object Storage, Live Ingest; Active, Inactive), never the code.
- Lock the type on the settings page: show it as plain text and say why in the row.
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
- **Actions:** Create connector, Documentation, Clear filters, Try again, Cancel, Discard, Save.
- **Types:** HTTP, Object Storage, Live Ingest. **Statuses:** Active, Inactive.
- **Empty:** No connectors yet, then one sentence on what a connector does.
- **Errors:** say what to enter: Enter a name., Enter a hostname or an IP address., Use a port from 1 to 65535.
- **Translate or reword through `labels`:** every string lives in `lib/connectors-copy.ts`; pass `labels` with any key (`{ title: 'Origins' }`) to replace it. The list and the form pass them to their parts, and `connectorResourceOf(copy)` builds the definition and the field messages from the same catalog.
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns `main`; the `PageHeader` title is the page's only `h1`, and it names the form.
- `/` focuses the filter; the rows are one tab stop with Arrow keys, Enter opens the focused row (emits `row-action` with `edit`) and Delete opens the delete dialog.
- Every icon-only control has a `Tooltip` and an `aria-label` with the same words; every address cell is named (Address, Port, Role, Weight).
- An invalid field carries `aria-invalid` and `aria-describedby` to its `FieldError`; a save press moves focus to the first one.
- The unsaved-changes and delete dialogs trap focus and return it to their trigger.
- Escape cancels the create page through the guard; on the settings page Escape does nothing.

## States

- List: the connectors passed in `connectors`, every status, with the filter, Refresh, Download CSV, preferences, sorting and pagination wired.
- Loading: the first load; the heading stays, the controls are disabled, Refresh spins and the table shows its skeleton rows.
- Error: the connectors could not load; the heading and the disabled controls stay, and a danger `Alert` with Try again takes the table's place.
- Empty: an account with no connectors (`[]`); a flush card with one `EmptyState` and the only Create connector.
- NoMatch: `defaultText="kubernetes"`; the table's empty slot says No matching connectors with Clear filters.
- Create: the blank HTTP connector with the persistent save bar.
- Settings: the HTTP connector with three addresses and the load balancer on.
- StorageSettings: the Object Storage connector with its bucket and prefix.
- SettingsLoading: skeleton bands under the settings heading.
- SaveError: a failed create with Try again and the values kept.

## Related

- `view/view-table`: the list shape this block repeats with its own columns.
- `view/view-custom-pages`: Custom Pages, served from a connector.
- `view/view-file-browser`: the files of an Object Storage bucket.
- `create/create-page`: the creation layout the create page renders in.
- `edit/edit-resource`: a workload's settings, where a connector is chosen.

## Variants

- `List` — primary (the files below)
- `Loading` — Use while the first request runs: pass `loading` with no rows.
- `Error` — Use when the connectors could not load: pass the message in `error`, and answer `retry`.
- `Empty` — Use when the account has no connectors: pass `[]`. The empty state holds the one Create.
- `NoMatch` — Use to check a filter that hides every row: the token stays and Clear filters brings the rows back.
- `Create` — Use to create a connector: `mode="create"` on the form part, with its save bar always on screen.
- `Settings` — Use to edit an HTTP connector: pass it in `connector`. The type is locked and the save bar shows after a change.
- `StorageSettings` — Use to edit an Object Storage connector: the Origin band holds a bucket and a prefix in place of addresses.
- `SettingsLoading` — Use while the connector to edit loads: pass `loading` to the form.
- `SaveError` — Use when the save failed: pass the reason in `saveError`. Every value stays as typed.

Each variant is the same screen in another state: `get_block("view/view-connectors", { variant })`, or the file under `blocks/view/view-connectors/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-connectors`, or read every file on [view-connectors/code.md](view-connectors/code.md).

- `blocks/view/view-connectors/view-connectors.vue` (`List`)
- `blocks/view/view-connectors/sample.ts`
- `blocks/view/view-connectors/lib/connectors-copy.ts`
- `blocks/view/view-connectors/lib/connector-resource.ts`
- `blocks/view/view-connectors/parts/connector-row-actions.vue`
- `blocks/view/view-connectors/parts/connector-form.vue`
- `blocks/view/view-connectors/parts/connector-general-group.vue`
- `blocks/view/view-connectors/parts/connector-origin-group.vue`
- `blocks/view/view-connectors/parts/connector-connection-group.vue`
