# ViewConnectors API (`view/view-connectors`)

> The sections of [ViewConnectors](../view-connectors.md) this page holds in full: Building blocks.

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

Loading keeps the heading and shows skeleton rows with the controls disabled. A failed load swaps the table for a danger `Alert` with Try again. No match fills the table's empty slot with a no-match `ListState` (No matching connectors) and Clear filters. No connectors at all shows a flush `Card` with one medium `EmptyState` (the connectors glyph) and Create connector.

### G. Create and settings form — `PageHeader`, `SettingsGroup`, `SettingsRow`, `Card`, `SaveBar` (required)

`parts/connector-form.vue`, one page body in two modes. Create: a small `PageHeader` Create connector, and a persistent centred `SaveBar` with Cancel and Create connector; Escape cancels. Settings: the small `PageHeader` carries the connector's name, its type in the description and its status `StatusIndicator` and ID in the meta slot; a floating `SaveBar` with Discard and Save (⌘ S) mounts only once a field changes. Every exit of a changed form asks first through `useLeaveGuard` and its `ConfirmDialog` (Keep editing, Discard changes): Cancel, Escape, and, with `installLeaveGuard(router)` in the app entry, a route change.

### H. General band — `Input`, `RadioGroup`, `Switch` (required)

Name, the type as three card radios (HTTP, Object Storage, Live Ingest) and Active. On the settings page the type cannot change, so it is plain text at full contrast (its label and what it does) under a sentence that says why, never a set of disabled cards.

### I. Origin band — `AttributeEditor`, `NumberInput`, `Select`, `Input`, `Switch` (required)

By type. HTTP: an `AttributeEditor` of addresses (address, port, Primary or Backup role, weight from 1 to 10; at least one row), then the Load balancer switch, which unfolds Method (Round robin, Least connections, IP hash) and Retries one level deeper. Object Storage: the bucket `Select` of the account's buckets and the prefix. Live Ingest: the endpoint.

### J. Connection band — `SettingsGroup collapsible`, `RadioGroup`, `Input`, `NumberInput`, `Switch` (optional)

The Advanced band, closed on load: transport policy (Preserve, HTTPS only, HTTP only), host header, path prefix, connection and read timeouts (1 to 300 seconds) and Follow redirects. Its defaults are what the API applies when the fields are left out. A save press that finds an error in it unfolds it.

### K. Validation and save failure — `FieldError`, `Alert` (required)

Fields turn invalid only after a save press: a `FieldError` under each, the address cells marked in the `AttributeEditor`, focus on the first. A failed save shows a danger `Alert` under the title (The connector was not created, or Your changes were not saved) with Try again, and keeps every value.
