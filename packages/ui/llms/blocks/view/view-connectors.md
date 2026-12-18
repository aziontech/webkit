# ViewConnectors (`view/view-connectors`)

> The Connectors screens of the console: the list page and the create and settings form, driven by one resource definition (`lib/connector-resource.ts`, checked by `defineResource`). The list is the `view/view-table` shape with the connector's own columns: a medium `PageHeader` (Connectors, its one-line description, the outlined medium Documentation and the primary medium Create connector), the `CollectionControls` row (its filter over Name, Type, Status and Target, with the API codes read through the definition's labels: HTTP, Object Storage, Live Ingest; Refresh, Download CSV and the preferences), and a flush `Card` holding a borderless `DataTable` on `useCollection` (Name as a `TableCellLink` to the connector, Type, Status as `TableCellStatus`, a hidden ID as `TableCellId`, Target as a `TableCellLink` with its glyph: the bucket links to Object Storage, the addresses copy and show the rest behind `+N`, and Last modified as `TableCellTime`), the row menu from the definition (Edit, Clone, then Delete) and the typed `ConfirmDialog` whose sentence of consequence comes from the definition. Loading keeps the heading and shows skeleton rows; a failed load swaps the table for a danger `Alert` with Retry; no match fills the table with Clear filters; an account with none shows a flush `Card` with one medium `EmptyState` and the only Create connector. The form (`parts/connector-form.vue`) is one page body in two modes: create, with a persistent centred `SaveBar` (Cancel and Create connector, Escape cancels through the unsaved-changes guard), and settings, titled with the connector's name, its status `StatusIndicator` and ID, where a floating `SaveBar` (Discard and Save, ⌘ S) mounts only once a field changes. Three `SettingsGroup` bands of `SettingsRow`s in flush `Card`s: General (Name, the type as card radios, locked once created, and Active), Origin (by type: an `AttributeEditor` of addresses with port, Primary or Backup role and weight, plus the load balancer switch with its method and retries; an Object Storage bucket `Select` and prefix; or the Live Ingest endpoint) and Connection, a collapsed Advanced band (transport policy, host header, path prefix, timeouts, follow redirects). Fields turn invalid only after a save press, with a `FieldError` under each and focus on the first; the block emits `submit` with the typed values and the app passes `saving` or `saveError`.

- Surface: app
- Source: `blocks/view/view-connectors/view-connectors.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-connectors")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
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

### A. Page heading — `PageHeader`, `Button` (required)

Medium `PageHeader` with the definition's plural noun (Connectors) and description, the outlined medium Documentation (opens in a new tab) and the primary medium Create connector at the same height. While the list is empty the heading hides its own Create; the empty card holds the only one.

### B. Controls row — `CollectionControls` (required)

`CollectionControls`, the controls row of `view/view-table`: a `PropertyFilter` labelled Filter connectors over Name, Type, Status and Target (Type and Status suggest their values by label: HTTP, Object Storage, Live Ingest; Active, Inactive), then Refresh, Download CSV and `CollectionPreferences`, every control medium.

### C. Connectors table — `Card`, `DataTable`, `DataTablePagination` (required)

A flush `Card` around a borderless `DataTable` bound to `useCollection` (`url: true`, page sizes 10, 25 and 50, preferences saved under `connectors-table`). The columns come from the definition: Name (the principal column, never hidden), Type, Status, ID (hidden by default), Target and Last modified.

### D. Cell presets — `TableCellLink`, `TableCellStatus`, `TableCellId`, `TableCellTime` (required)

Name is a `TableCellLink` to `/connectors/:id`. Type prints the definition's label, never the API code (`live_ingest` reads Live Ingest). Status is a `TableCellStatus` whose label and severity come from the definition. Target is a `TableCellLink` with the type's glyph: a bucket links to Object Storage; HTTP addresses show the first, copy it, and list the rest behind `+N`. Last modified is `TableCellTime` with the last editor. Type, Status and Last modified take a measured `minWidth` and Target grows (`connectorColumnSizes` in `lib/connector-resource.ts`), so at tablet width the host a person scans for keeps room beside its `+N` and copy button.

### E. Row menu and delete — `TableCellActions`, `ConfirmDialog`, `Alert` (required)

`parts/connector-row-actions.vue` draws the definition's `rowActions` (Edit and Clone, then Delete alone in the last group, in danger). Delete opens a `ConfirmDialog` with the warning `Alert`, the definition's sentence of consequence and the connector name as the confirmation phrase; while `deleting` the dialog stays open, and a `deleteError` replaces the warning.

### F. List states — `Alert`, `Card`, `EmptyState`, `ListState`, `Button` (required)

Loading keeps the heading and shows skeleton rows with the controls disabled. A failed load swaps the table for a danger `Alert` with Retry. No match fills the table's empty slot with a no-match `ListState` (No matching connectors) and Clear filters. No connectors at all shows a flush `Card` with one medium `EmptyState` (the connectors glyph) and Create connector.

### G. Create and settings form — `PageHeader`, `SettingsGroup`, `SettingsRow`, `Card`, `SaveBar` (required)

`parts/connector-form.vue`, one page body in two modes. Create: a small `PageHeader` Create connector, and a persistent centred `SaveBar` with Cancel and Create connector; Escape cancels. Settings: the small `PageHeader` carries the connector's name, its type in the description and its status `StatusIndicator` and ID in the meta slot; a floating `SaveBar` with Discard and Save (⌘ S) mounts only once a field changes. Every exit of a changed form asks first through `useLeaveGuard` and its `ConfirmDialog` (Keep editing, Discard changes): Cancel, Escape, and, with `installLeaveGuard(router)` in the app entry, a route change.

### H. General band — `Input`, `RadioGroup`, `Switch` (required)

Name, the type as three card radios (HTTP, Object Storage, Live Ingest) and Active. On the settings page the type cannot change, so it is plain text at full contrast (its label and what it does) under a sentence that says why, never a set of disabled cards.

### I. Origin band — `AttributeEditor`, `NumberInput`, `Select`, `Input`, `Switch` (required)

By type. HTTP: an `AttributeEditor` of addresses (address, port, Primary or Backup role, weight from 1 to 10; at least one row), then the Load balancer switch, which unfolds Method (Round robin, Least connections, IP hash) and Retries one level deeper. Object Storage: the bucket `Select` of the account's buckets and the prefix. Live Ingest: the endpoint.

### J. Connection band — `SettingsGroup collapsible`, `RadioGroup`, `Input`, `NumberInput`, `Switch` (optional)

The Advanced band, closed on load: transport policy (Preserve, HTTPS only, HTTP only), host header, path prefix, connection and read timeouts (1 to 300 seconds) and Follow redirects. Its defaults are what the API applies when the fields are left out. A save press that finds an error in it unfolds it.

### K. Validation and save failure — `FieldError`, `Alert` (required)

Fields turn invalid only after a save press: a `FieldError` under each, the address cells marked in the `AttributeEditor`, focus on the first. A failed save shows a danger `Alert` under the title (The connector was not created, or Your changes were not saved) with Retry, and keeps every value.

## Data

The block calls no API. `view-connectors.vue` exports `ViewConnectorsRecord`, `ViewConnectorsType`, `ViewConnectorsStatus` and `ViewConnectorsProps`; `parts/connector-form.vue` exports `ViewConnectorsFormValues`, `ViewConnectorsAddress`, `ViewConnectorsRole`, `ViewConnectorsTransport`, `ViewConnectorsBalanceMethod` and `ViewConnectorsFormProps`. `sample.ts` holds the rows, the buckets and the two saved connectors the variants show; a left-out prop renders them, never while `loading` or `error` is set. `lib/connector-resource.ts` holds `connectorResourceOf(copy)` and `connectorResource` (the definition, built from `lib/connectors-copy.ts`), the checks (`connectorErrors`, `addressErrors`) and `blankConnector`, the values the API applies when a field is left out.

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
- **Actions:** Create connector, Documentation, Clear filters, Retry, Cancel, Discard, Save.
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

- `view/view-table`: the list shape this block repeats with its own columns.
- `view/view-custom-pages`: Custom Pages, served from a connector.
- `view/view-file-browser`: the files of an Object Storage bucket.
- `create/create-page`: the creation layout the create page renders in.
- `edit/edit-resource`: a workload's settings, where a connector is chosen.

## Variants

- `List` — primary (the files below)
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

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-connectors`.

- `blocks/view/view-connectors/view-connectors.vue` (`List`)
- `blocks/view/view-connectors/sample.ts`
- `blocks/view/view-connectors/lib/connectors-copy.ts`
- `blocks/view/view-connectors/lib/connector-resource.ts`
- `blocks/view/view-connectors/parts/connector-row-actions.vue`
- `blocks/view/view-connectors/parts/connector-form.vue`
- `blocks/view/view-connectors/parts/connector-general-group.vue`
- `blocks/view/view-connectors/parts/connector-origin-group.vue`
- `blocks/view/view-connectors/parts/connector-connection-group.vue`
