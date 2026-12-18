# ViewRevocationLists (`view/view-revocation-lists`)

> The Certificate Revocation Lists page and its detail page. The list page is the console list shape: a medium `PageHeader` with Documentation and Create revocation list, then a controls row (a `PropertyFilter` over Name, Issuer and Status, Refresh, Download CSV and `CollectionPreferences`) over a `DataTable` run by `useCollection`: Name links to the list's page, Status is a `TableCellStatus` read from the next update (Current, Expiring soon within seven days, Expired), then Issuer, Revoked, Used by (the workloads whose mutual TLS checks it), Next update and a hidden ID; the row menu holds View details, Replace, Download and Delete. Create revocation list and Replace open one `Drawer`: paste the PEM or upload a PEM or DER file, and the browser reads the list before anything is sent, showing its issuer, last and next update, CRL number and revoked count, refusing a list that is not a CRL, already expired, from another issuer or older than the one it replaces, and keeping the values with a danger Alert when the save fails; ⌘ Enter submits and closing with changes asks first. Delete asks in a `ConfirmDialog` that names the workloads still using the list and takes the list's name as its confirmation phrase. The detail page (the revocation-list-detail part) shows the facts in a `KeyValueList` card, a warning or danger `Alert` with Replace list when the list is about to expire or has expired, the revoked certificates in their own filterable, sortable table (serial number with copy, revocation date, RFC 5280 reason), and a Danger zone with Delete. The parser is the shared `@aziontech/ui/utils/pem`. Laid out with the theme's `layout-boundary`, `layout-column` and `layout-section-start`; a page body for the default slot of ConsoleLayout.

- Surface: app
- Source: `blocks/view/view-revocation-lists/view-revocation-lists.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-revocation-lists")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Textarea](../../components/textarea.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-file-picker`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`, `utils/pem`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-create-surface`, `azion-ui-states`

## Asked as

certificate revocation lists; certificate revocation list; revocation list; revocation lists; crl; crls; upload crl; replace crl; revoked certificates; mutual tls revocation; mtls crl; client certificate revocation; lista de revogação de certificados; listas de revogação; certificados revogados; enviar crl; substituir crl; lista de revocación de certificados; listas de revocación; certificados revocados; subir crl; reemplazar crl

The list of certificate revocation lists (CRLs) an account has uploaded, and the page of one list. A workload with mutual TLS rejects every client certificate a list names, so the person here has three jobs: keep each list current before its issuer's next update, see which workloads a list protects, and find out whether one certificate is revoked. The list page answers the first two at a glance (Status and Used by); the detail page answers the third with the revoked certificates in their own table. Create and Replace share one drawer that reads the list in the browser, so a wrong file, an expired list or a list from another issuer is refused before anything is sent.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. The detail page is the part `parts/revocation-list-detail.vue`, rendered at `/certificate-revocation-lists/:id`.

## When to use

- The Certificate Revocation Lists module the sidebar routes to, under Certificates.
- A page that shows one CRL: its issuer, its dates, the workloads that use it and the certificates it revokes.
- Uploading or replacing a CRL in PEM or DER, with what the file holds shown before it is saved.

## When not to use

- Server certificates and the trusted CA certificates of mutual TLS: use the `Certificate` state of `create/create-drawer` to add one, and a resource list such as `view/view-table` to list them.
- Turning mutual TLS on for a workload and choosing its trusted CA: use `edit/edit-resource` (the workload settings).
- Lists of IP addresses, countries or ASNs: use the `NetworkList` state of `edit/edit-variables`.
- An account that has never uploaded a list and needs the concept taught first: use `state/state-first-use`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size: "Certificate Revocation Lists" and one sentence that says what a list does. Its actions are the outlined medium Documentation (a new tab) and the primary medium Create revocation list. While the account has no list, the heading hides Create and the empty card owns it. On the detail page the title is the list's name and the description names its issuer; the actions are the outlined Download and the primary Replace list.

### B. Listing controls — `PropertyFilter`, `IconButton`, `Tooltip`, `CollectionPreferences` (required)

`parts/revocation-list-controls.vue`: one `PropertyFilter` over Name, Issuer and Status (Status offers Current, Expiring soon and Expired; it is computed in the browser, so the server mode leaves it out), then Refresh and Download CSV as outlined medium `IconButton`s with a `Tooltip` each, and `CollectionPreferences` last. The filter, Download CSV and the preferences disable while the first load runs or the load failed; Refresh stays live.

### C. Failed load — `Alert` (required)

When `error` is set or the server fetch rejects, a danger `Alert` with the message and Retry takes the table's place; the heading and the disabled controls stay. On the detail page it takes the page body.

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

The block takes its records through props and emits every action; it calls no API. `RevocationList`, `RevocationListDetail`, `RevokedCertificate`, `RevocationListValues` and `ViewRevocationListsProps` are exported from `view-revocation-lists.vue`; `sample.ts` holds the sample lists, the detail of `devices-crl`, a real PEM for the drawer and the fixed clock `sampleReferenceTime` the sample statuses are computed against. Status is never a field of the record: the page computes it from `nextUpdate` and `now`. The relative times of the tables (Next update, Revoked) read the same clock through a `ConfigProvider` with that `now`, so a row never reads Current beside a next update in the past.

| Prop              | Type                                    | What it does                                                                                                                                                              |
| ----------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `revocationLists` | `RevocationList[]`                      | The rows, filtered, sorted and paged in the browser. `[]` is an account with none.                                                                                        |
| `loading`         | `boolean`                               | With no rows, the first load (skeleton rows, disabled controls); with rows, a refresh.                                                                                    |
| `error`           | `string`                                | Why the load failed, in the danger `Alert` with Retry.                                                                                                                    |
| `defaultText`     | `string`                                | Search text the filter starts with.                                                                                                                                       |
| `now`             | `Date`                                  | The time statuses are computed against. Left out, the page reads the clock once it mounts (the sample uses its fixed clock); pass it when the page renders on the server. |
| `saving`          | `boolean`                               | The create or replace request is in flight; the drawer locks and closes when it ends with no `saveError`.                                                                 |
| `saveError`       | `string`                                | Why the save failed, shown in the drawer with the values kept.                                                                                                            |
| `deleting`        | `boolean`                               | The delete request is in flight; the dialog closes when it ends with no `deleteError`.                                                                                    |
| `deleteError`     | `string`                                | Why the delete was refused.                                                                                                                                               |
| `defaultPem`      | `string`                                | The PEM the drawer opens with.                                                                                                                                            |
| `fetch`           | `(params) => Promise<{ items, total }>` | Server mode, in place of `revocationLists`; Refresh, Retry and a finished delete call it again.                                                                           |
| `labels`          | `ViewRevocationListsLabels`             | Copy that replaces the English defaults of `lib/revocation-lists-copy.ts`, key by key; the detail part takes the same prop.                                               |

| Model                | Type             | What it holds                                    |
| -------------------- | ---------------- | ------------------------------------------------ |
| `v-model:createOpen` | `boolean`        | The create drawer is open.                       |
| `v-model:replaceKey` | `string \| null` | The ID of the list the drawer replaces, or none. |

| Event        | Payload                     | When                                                                               |
| ------------ | --------------------------- | ---------------------------------------------------------------------------------- |
| `create`     | `(event, values)`           | The drawer was submitted in create mode; `values` holds the PEM and what was read. |
| `replace`    | `(event, { list, values })` | The drawer was submitted for a row.                                                |
| `delete`     | `(event, list)`             | The delete dialog was confirmed.                                                   |
| `refresh`    | `(event)`                   | Refresh.                                                                           |
| `retry`      | `(event)`                   | Retry in the error alert.                                                          |
| `row-action` | `(event, { value, list })`  | View details or Download in a row menu, or Enter on a row (`value` is `view`).     |

The detail part takes `list`, `loading`, `error`, `now`, `saving`, `saveError`, `deleting`, `deleteError` and `defaultPem`, the models `replaceOpen` and `deleteOpen`, and emits `replace`, `delete`, `download` and `retry`. Parse a PEM in the app the same way with `parsePemRevocationList` from `@aziontech/ui/utils/pem`, which the drawer uses.

## Live on API v6

Not pinned yet: the console review names no CRL path in the v6 contract, so no request here is tied to an endpoint. When one is pinned, map it like this and keep the page as it is:

| Block                                                                     | API v6         | When the API has no such field                                                                               |
| ------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------ |
| list, `fetch`                                                             | not pinned yet | Pass `revocationLists`; the page filters and pages in the browser.                                           |
| `create`                                                                  | not pinned yet | Send `values.pem`; `issuer`, the dates and the count were read by the browser and need no upload.            |
| `replace`                                                                 | not pinned yet | Send the new PEM for the list's ID.                                                                          |
| `delete`                                                                  | not pinned yet | No change.                                                                                                   |
| `row-action` Download, detail `download`                                  | not pinned yet | Build the file from the PEM the app keeps.                                                                   |
| `issuer`, `lastUpdate`, `nextUpdate`, `revokedCount`, `number`, `revoked` | not pinned yet | Read them from the stored PEM with `parsePemRevocationList`; never drop the columns.                         |
| `usedBy`                                                                  | not pinned yet | Compute it from the workloads whose mutual TLS names the list; keep the column and the consequence sentence. |

The drawer checks the name only against the rows it has loaded, and the issuer by its common name: the API must still refuse a duplicate name and verify the full issuer and signature. In server mode the Status filter is left out and the Status cell is computed from `nextUpdate` on each render. The gaps (no CRL path, no entries list, no reverse reference to workloads) are recorded as decision F12-BC-3 in `contributing/docs/DECISIONS.md`; the screen does not lose a column or a check because of them.

## Do

- Read the list in the browser and show what it holds before the save, so a wrong file never reaches the API.
- Compute Status from the next update and the current time; warn seven days ahead, on the list page and on the detail page.
- Name the workloads that stop checking certificates in the delete dialog.
- Keep one drawer for Create and Replace, so the checks and the details read the same.
- Keep the revoked certificates filterable by serial number: finding one certificate is why people open the page.

## Don't

- Don't store a status on the record or trust one from the server; the clock moves and the status with it.
- Don't accept an expired list, a list from another issuer, or an older list as a replacement.
- Don't hide Used by or the revoked certificates when the API cannot return them; compute them in the app.
- Don't delete a list without the typed confirmation, and don't drop the row before the API answers.
- Don't show the PEM text on the detail page; Download gives the file.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/revocation-lists-copy.ts`; pass `labels` with any key (`{ createRevocationList: 'Criar lista' }`) to replace it.
- **Title:** "Certificate Revocation Lists", the product name. Description: "Lists of revoked client certificates that workloads reject during mutual TLS."
- **Actions:** "Create revocation list", "Replace list", "Download", "Delete revocation list".
- **Statuses:** "Current", "Expiring soon", "Expired"; on the detail page "Expires in 5 days", "Expired 3 days ago".
- **Notices:** "Acme Devices CA publishes the next list on Nov 15, 2026. Replace this one when it does, or it expires."; "This list expired on Nov 15, 2026. Certificates Acme Devices CA revoked since then are still accepted. Replace it with the latest list."
- **Field errors:** "Paste or upload the revocation list.", "This is not a certificate revocation list. A PEM list starts with -----BEGIN X509 CRL----- and ends with -----END X509 CRL-----.", "This list expired on Nov 1, 2026. Download the latest list from Acme Contractors CA and upload it.", "This list is issued by Acme Devices CA, not Acme Partners CA. Upload a list from Acme Partners CA, or create a new revocation list.", "This list is older than the one in use, published on Oct 25, 2026. Upload the latest list from Acme Partners CA."
- **Empty:** "No revocation lists yet"; "No revoked certificates"; no match "No matching revocation lists".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns the one `main`; the `PageHeader` title is the page's only `h1`.
- The filter has an `aria-label` that matches its placeholder; every icon-only button has an `aria-label` and a `Tooltip` with the same words.
- The rows are one tab stop with arrow keys; Enter opens the focused list and Delete opens its confirmation.
- The drawer traps focus, is named by its title, returns focus to its trigger, and announces the file it read through `useAnnouncer`; ⌘ Enter submits only while keyboard shortcuts are on.
- Field errors are tied to their fields with `Field.Error`; the save error is an `Alert` read when it appears.
- The status is text, never colour alone: each `TableCellStatus` and `StatusIndicator` carries its word.

## States

- Default: the sample lists, one of each status; the filter, sort, pages, Refresh, Download CSV and preferences work, and Create adds a sample row, Replace updates one and Delete removes one after the confirmation; with records or `fetch` passed, they only emit.
- Empty: `revocationLists` is `[]`; the heading keeps Documentation and a flush card holds the empty state with Create revocation list.
- Loading: the first load; the controls are disabled, Refresh spins and the table shows skeleton rows.
- Error: the load failed; a danger `Alert` with Retry takes the table's place and the controls stay, disabled.
- NoMatch: `defaultText="vendors"`; the token stays and the table says No matching revocation lists with Clear filters.
- Create: the drawer open with a pasted PEM and its details read.
- CreateError: the drawer with `saveError` above the footer and the values kept.
- Replace: the drawer replacing `partners-crl`; it keeps the name, shows the new list's details, and refuses a list from another issuer or older than the current one.
- Detail: the page of `devices-crl`, expiring in five days, with the warning notice, the facts, the revoked certificates and the Danger zone.
- DetailExpired: the same list after its next update; Status reads Expired and the notice is danger.
- DetailLoading: the actions are disabled and the facts and the table show skeletons.
- DetailError: a danger `Alert` with Retry in place of the body.
- DetailDelete: the delete confirmation open from the Danger zone.

## Related

- `create/create-drawer`: its `Certificate` state adds the server and trusted CA certificates these lists go with.
- `edit/edit-resource`: the workload settings where mutual TLS chooses its trusted CA.
- `view/view-table`: the list shape this page follows.
- `edit/edit-delete-dialog`: the confirmation behind Delete.
- `@aziontech/ui/utils/pem`: the parser the drawer uses, for the app's own checks.

## Variants

- `Default` — primary (the files below)
- `Empty` — No revocation list yet: the heading keeps Documentation and hides its Create, and a flush Card holds a medium EmptyState that says what a list does, with the primary Create revocation list.
- `Loading` — The first load: the heading stays, the filter, Download CSV and preferences are disabled, Refresh spins and the table shows its skeleton rows.
- `Error` — The lists could not load: the heading and the disabled controls stay, and a danger Alert with Retry takes the table's place.
- `NoMatch` — A search that matches no list: the filter keeps its token and the table says No matching revocation lists with Clear filters.
- `Create` — The Create revocation list drawer with a pasted PEM: a Name field, the PEM with Upload file, and what the browser read from it (issuer, last and next update, CRL number, revoked count) before the list is sent.
- `CreateError` — The save failed: the drawer keeps the name and the PEM, and a danger Alert above the footer says why.
- `Replace` — Replace from a row menu: the drawer keeps the list's name, shows the new list's details and refuses one from another issuer or older than the current list.
- `Detail` — The detail page of a list that expires within seven days: the facts card with Expires in N days, a warning Alert with Replace list, the revoked certificates table and the Danger zone.
- `DetailExpired` — The same list after its next update has passed: Status reads Expired and a danger Alert says certificates revoked since then are still accepted.
- `DetailLoading` — The detail page while the list loads: the heading actions are disabled and the facts and table show their skeletons.
- `DetailError` — The list could not load: a danger Alert with Retry takes the page body.
- `DetailDelete` — Delete from the Danger zone: the ConfirmDialog names the workloads still using the list and asks for its name before Delete.

Each variant is the same screen in another state: `get_block("view/view-revocation-lists", { variant })`, or the file under `blocks/view/view-revocation-lists/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-revocation-lists`.

- `blocks/view/view-revocation-lists/view-revocation-lists.vue` (`Default`)
- `blocks/view/view-revocation-lists/composables/use-close-on-success.ts`
- `blocks/view/view-revocation-lists/composables/use-revocation-clock.ts`
- `blocks/view/view-revocation-lists/composables/use-revocation-collection.ts`
- `blocks/view/view-revocation-lists/composables/use-row-menu-focus.ts`
- `blocks/view/view-revocation-lists/lib/revocation-list-form.ts`
- `blocks/view/view-revocation-lists/lib/revocation-lists-copy.ts`
- `blocks/view/view-revocation-lists/lib/revocation-status.ts`
- `blocks/view/view-revocation-lists/lib/revocation-table.ts`
- `blocks/view/view-revocation-lists/parts/delete-revocation-list-dialog.vue`
- `blocks/view/view-revocation-lists/parts/revocation-list-controls.vue`
- `blocks/view/view-revocation-lists/parts/revocation-list-detail.vue`
- `blocks/view/view-revocation-lists/parts/revocation-list-drawer.vue`
- `blocks/view/view-revocation-lists/parts/revocation-list-facts.vue`
- `blocks/view/view-revocation-lists/parts/revocation-list-row-actions.vue`
- `blocks/view/view-revocation-lists/parts/revocation-lists-empty.vue`
- `blocks/view/view-revocation-lists/parts/revoked-certificates-table.vue`
- `blocks/view/view-revocation-lists/sample.ts`
