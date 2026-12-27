# ViewRevocationLists API (`view/view-revocation-lists`)

> The sections of [ViewRevocationLists](../view-revocation-lists.md) this page holds in full: Building blocks, Data, Live on API v6.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size: "Certificate Revocation Lists" and one sentence that says what a list does. Its actions are the outlined medium Documentation (a new tab) and the primary medium Create revocation list. While the account has no list, the heading hides Create and the empty card owns it. On the detail page the title is the list's name and the description names its issuer; the actions are the outlined Download and the primary Replace list.

### B. Listing controls — `PropertyFilter`, `IconButton`, `Tooltip`, `CollectionPreferences` (required)

`parts/revocation-list-controls.vue`: one `PropertyFilter` over Name, Issuer and Status (Status offers Current, Expiring soon and Expired; it is computed in the browser, so the server mode leaves it out), then Refresh and Download CSV as outlined medium `IconButton`s with a `Tooltip` each, and `CollectionPreferences` last. The filter, Download CSV and the preferences disable while the first load runs or the load failed; Refresh stays live.

### C. Failed load — `Alert` (required)

When `error` is set or the server fetch rejects, a danger `Alert` with the message and Try again takes the table's place; the heading and the disabled controls stay. On the detail page it takes the page body.

### D. Empty listing — `Card`, `EmptyState` (required)

`parts/revocation-lists-empty.vue`, for no list at all: a flush `Card` holding a medium `EmptyState` with the shield glyph, "No revocation lists yet", one sentence on what a list does and the primary Create revocation list.

### E. Lists table — `DataTable`, `DataTablePagination`, `ListState` (required)

`DataTable :bordered="false"` inside the flush card, bound with `v-bind="tableProps"` from one `useCollection` call that holds the filter, the sort, the page, the saved preferences (`storageKey: 'revocation-lists-table'`) and the URL. Columns: Name (principal), Status, Issuer, Revoked (right-aligned, tabular numbers), Used by (the number of workloads, sorted by that number; "Not in use" in muted text), Next update and a hidden ID. Revoked, Used by, Next update and ID hide on a phone. `<DataTablePagination v-bind="paginationProps" manual />` is the footer, and a no-match `ListState` with Clear filters fills the table when the filter matches nothing.

### F. Cell presets — `TableCellLink`, `TableCellStatus`, `TableCellTime`, `TableCellId`, `ConfigProvider` (required)

Name is `TableCellLink` to the list's page. Status is `TableCellStatus`: Current is success, Expiring soon (the next update is seven days away or less) is warning, Expired is danger. Next update is `TableCellTime` (relative, absolute in the tooltip), read on the block's clock: the table sits in a `ConfigProvider` with the `now` the statuses use, so Expiring soon and in 5 days always agree. ID is `TableCellId` with a copy button named "Copy revocation list ID".

### G. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`parts/revocation-list-row-actions.vue`: an ellipsis `TableCellActions` named after the row, with View details, Replace and Download in one group and Delete alone in the last. Replace opens the drawer for that row (the `replaceKey` model); Delete opens the confirmation; the others reach the app as `row-action`. Enter on a focused row is View details, and Delete or Backspace is Delete.

### H. Create and Replace drawer — `Drawer`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Input`, `Textarea`, `Kbd` (required)

`parts/revocation-list-drawer.vue`, a large `Drawer` with a panel header, body and footer. Create asks for a Name (unique in the account) and the list; Replace keeps the name and asks only for the new list. The list is a monospace `Textarea` for the PEM with an Upload file button that takes a `.crl`, `.pem` or `.der` file and converts DER to PEM. As soon as the text parses, a Details section shows what the browser read with `RevocationListFacts`: issuer, revoked count, last update, next update and CRL number. The field error says what is wrong: not a CRL, already expired, from another issuer than the list it replaces, or older than it. The footer's primary button (Create revocation list or Replace list) shows ⌘ Enter as a `Kbd`; it spins while `saving` and the drawer locks. A failed save keeps the values and shows `saveError` in a danger `Alert` above the footer. Closing with changes, or a route change while the drawer is open (`useLeaveGuard`, with `installLeaveGuard(router)` in the app entry), asks first with the unsaved-changes `ConfirmDialog`.

### I. Delete confirmation — `ConfirmDialog` (required)

`parts/delete-revocation-list-dialog.vue`, the `edit/edit-delete-dialog` contract on a medium `ConfirmDialog`: a warning `Alert`, one sentence of consequence that names the workloads still using the list ("acme-store and partner-api stop rejecting the 2 certificates it revokes, and accept those client certificates again."), and the list's name as the typed confirmation phrase. Delete spins while `deleting`; the dialog closes when it ends with no `deleteError`, and a refusal shows in a danger `Alert` with the dialog still open.

### J. Detail facts — `KeyValueList`, `StatusIndicator`, `TableCellLink` (required)

On the detail page, a `Card` with `parts/revocation-list-facts.vue` in three columns: Issuer, Revoked certificates, Last update, Next update with a `StatusIndicator` ("Expires in 5 days", "Expired 3 days ago", "Current"), CRL number and Used by (a `TableCellLink` to each workload, its tooltip `Open <name> in Workloads`, or "Not in use"). Above it, a warning `Alert` when the list expires within seven days and a danger one when it has expired, each with Replace list.

### K. Revoked certificates — `Subheader`, `CopyText` (required)

Under a `Subheader`, `parts/revoked-certificates-table.vue`: a client-mode `useCollection` over the list's entries with a `PropertyFilter` over Serial number and Reason and Download CSV; columns Serial number (monospace `CopyText`), Revoked (newest first) and Reason (the RFC 5280 reason name, "No reason given" when the list has none). A list that revokes nothing shows "No revoked certificates" in its card.

### L. Danger zone — `SettingsGroup`, `SettingsRow`, `Item` (required)

The last band of the detail page: a "Danger zone" `SettingsGroup` with one `SettingsRow` that explains what deleting does and a danger Delete revocation list button that opens the same confirmation.

## Data

The block takes its records through props and emits every action; it calls no API. `RevocationList`, `RevocationListDetail`, `RevokedCertificate`, `RevocationListValues` and `ViewRevocationListsProps` are exported from `view-revocation-lists.vue`; `sample.ts` holds the lists, the detail of `devices-crl`, a real PEM for the drawer and the fixed clock `sampleReferenceTime` the preview and the variants pass; the block never reads it. With `revocationLists` and `fetch` left out the page says No revocation lists yet, and the detail part with no `list`, nothing loading and no `error` says Revocation list not found. Status is never a field of the record: the page computes it from `nextUpdate` and `now`. The relative times of the tables (Next update, Revoked) read the same clock through a `ConfigProvider` with that `now`, so a row never reads Current beside a next update in the past.

| Prop | Type | What it does |
| --- | --- | --- |
| `revocationLists` | `RevocationList[]` | The rows, filtered, sorted and paged in the browser. `[]` is an account with none. |
| `loading` | `boolean` | With no rows, the first load (skeleton rows, disabled controls); with rows, a refresh. |
| `error` | `string` | Why the load failed, in the danger `Alert` with Try again. |
| `defaultText` | `string` | Search text the filter starts with. |
| `now` | `Date` | The time statuses are computed against. Left out, the page reads the clock when it opens; pass it when the page renders on the server. |
| `saving` | `boolean` | The create or replace request is in flight; the drawer locks and closes when it ends with no `saveError`. |
| `saveError` | `string` | Why the save failed, shown in the drawer with the values kept. |
| `deleting` | `boolean` | The delete request is in flight; the dialog closes when it ends with no `deleteError`. |
| `deleteError` | `string` | Why the delete was refused. |
| `defaultPem` | `string` | The PEM the drawer opens with. |
| `fetch` | `(params) => Promise<{ items, total }>` | Server mode, in place of `revocationLists`; Refresh, Try again and a finished create, replace or delete call it again. |
| `labels` | `ViewRevocationListsLabels` | Copy that replaces the English defaults of `lib/revocation-lists-copy.ts`, key by key; the detail part takes the same prop. |

| Model | Type | What it holds |
| --- | --- | --- |
| `v-model:createOpen` | `boolean` | The create drawer is open. |
| `v-model:replaceKey` | `string \| null` | The ID of the list the drawer replaces, or none. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event, values)` | The drawer was submitted in create mode; `values` holds the PEM and what was read. |
| `replace` | `(event, { list, values })` | The drawer was submitted for a row. |
| `delete` | `(event, list)` | The delete dialog was confirmed. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `row-action` | `(event, { value, list })` | View details or Download in a row menu, or Enter on a row (`value` is `view`). |

The detail part takes `list`, `loading`, `error`, `now`, `saving`, `saveError`, `deleting`, `deleteError` and `defaultPem`, the models `replaceOpen` and `deleteOpen`, and emits `replace`, `delete`, `download` and `retry`. Parse a PEM in the app the same way with `parsePemRevocationList` from `@aziontech/ui/utils/pem`, which the drawer uses.

## Live on API v6

Not pinned yet: the console review names no CRL path in the v6 contract, so no request here is tied to an endpoint. When one is pinned, map it like this and keep the page as it is:

| Block | API v6 | When the API has no such field |
| --- | --- | --- |
| list, `fetch` | not pinned yet | Pass `revocationLists`; the page filters and pages in the browser. |
| `create` | not pinned yet | Send `values.pem`; `issuer`, the dates and the count were read by the browser and need no upload. |
| `replace` | not pinned yet | Send the new PEM for the list's ID. |
| `delete` | not pinned yet | No change. |
| `row-action` Download, detail `download` | not pinned yet | Build the file from the PEM the app keeps. |
| `issuer`, `lastUpdate`, `nextUpdate`, `revokedCount`, `number`, `revoked` | not pinned yet | Read them from the stored PEM with `parsePemRevocationList`; never drop the columns. |
| `usedBy` | not pinned yet | Compute it from the workloads whose mutual TLS names the list; keep the column and the consequence sentence. |

The drawer checks the name only against the rows it has loaded, and the issuer by its common name: the API must still refuse a duplicate name and verify the full issuer and signature. In server mode the Status filter is left out and the Status cell is computed from `nextUpdate` on each render. The API has no CRL path, no entries list and no reverse reference to workloads yet; the screen keeps every column and check.
