# ViewRevocationLists (`view/view-revocation-lists`)

> The Certificate Revocation Lists page and its detail page. The list page is the console list shape: a medium `PageHeader` with Documentation and Create revocation list, then a controls row (a `PropertyFilter` over Name, Issuer and Status, Refresh, Download CSV and `CollectionPreferences`) over a `DataTable` run by `useCollection`: Name links to the list's page, Status is a `TableCellStatus` read from the next update (Current, Expiring soon within seven days, Expired), then Issuer, Revoked, Used by (the workloads whose mutual TLS checks it), Next update and a hidden ID; the row menu holds View details, Replace, Download and Delete. Create revocation list and Replace open one `Drawer`: paste the PEM or upload a PEM or DER file, and the browser reads the list before anything is sent, showing its issuer, last and next update, CRL number and revoked count, refusing a list that is not a CRL, already expired, from another issuer or older than the one it replaces, and keeping the values with a danger Alert when the save fails; ⌘ Enter submits and closing with changes asks first. Delete asks in a `ConfirmDialog` that names the workloads still using the list and takes the list's name as its confirmation phrase. The detail page (the revocation-list-detail part) shows the facts in a `KeyValueList` card, a warning or danger `Alert` with Replace list when the list is about to expire or has expired, the revoked certificates in their own filterable, sortable table (serial number with copy, revocation date, RFC 5280 reason), and a Danger zone with Delete. The parser is the shared `@aziontech/ui/utils/pem`. Laid out with the theme's `layout-boundary`, `layout-column` and `layout-section-start`; a page body for the default slot of ConsoleLayout.

- Surface: app
- Source: `blocks/view/view-revocation-lists/view-revocation-lists.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-revocation-lists")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Textarea](../../components/textarea.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-file-picker`, `use-locale`, `use-shortcuts`, `use-unsaved-changes`, `utils/focus-invalid`, `utils/pem`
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

### E. Lists table — `DataTable`, `DataTablePagination` (required)

`DataTable :bordered="false"` inside the flush card, bound with `v-bind="tableProps"` from one `useCollection` call that holds the filter, the sort, the page, the saved preferences (`storageKey: 'revocation-lists-table'`) and the URL. Columns: Name (principal), Status, Issuer, Revoked (right-aligned, tabular numbers), Used by (the number of workloads, sorted by that number; "Not in use" in muted text), Next update and a hidden ID. Revoked, Used by, Next update and ID hide on a phone. `<DataTablePagination v-bind="paginationProps" manual />` is the footer.

### F. Cell presets — `TableCellLink`, `TableCellStatus`, `TableCellTime`, `TableCellId` (required)

Name is `TableCellLink` to the list's page. Status is `TableCellStatus`: Current is success, Expiring soon (the next update is seven days away or less) is warning, Expired is danger. Next update is `TableCellTime` (relative, absolute in the tooltip). ID is `TableCellId` with a copy button named "Copy revocation list ID".

### G. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`parts/revocation-list-row-actions.vue`: an ellipsis `TableCellActions` named after the row, with View details, Replace and Download in one group and Delete alone in the last. Replace opens the drawer for that row (the `replaceKey` model); Delete opens the confirmation; the others reach the app as `row-action`. Enter on a focused row is View details, and Delete or Backspace is Delete.

### H. Create and Replace drawer — `Drawer`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Input`, `Textarea`, `Kbd` (required)

`parts/revocation-list-drawer.vue`, a large `Drawer` with a panel header, body and footer. Create asks for a Name (unique in the account) and the list; Replace keeps the name and asks only for the new list. The list is a monospace `Textarea` for the PEM with an Upload file button that takes a `.crl`, `.pem` or `.der` file and converts DER to PEM. As soon as the text parses, a Details section shows what the browser read with `RevocationListFacts`: issuer, revoked count, last update, next update and CRL number. The field error says what is wrong: not a CRL, already expired, from another issuer than the list it replaces, or older than it. The footer's primary button (Create revocation list or Replace list) shows ⌘ Enter as a `Kbd`; it spins while `saving` and the drawer locks. A failed save keeps the values and shows `saveError` in a danger `Alert` above the footer. Closing with changes asks first with the unsaved-changes `ConfirmDialog`.

### I. Delete confirmation — `ConfirmDialog` (required)

`parts/delete-revocation-list-dialog.vue`, the `edit/edit-delete-dialog` contract on a medium `ConfirmDialog`: a warning `Alert`, one sentence of consequence that names the workloads still using the list ("acme-store and partner-api stop rejecting the 2 certificates it revokes, and accept those client certificates again."), and the list's name as the typed confirmation phrase. Delete spins while `deleting`; the dialog closes when it ends with no `deleteError`, and a refusal shows in a danger `Alert` with the dialog still open.

### J. Detail facts — `KeyValueList`, `StatusIndicator`, `Link` (required)

On the detail page, a `Card` with `parts/revocation-list-facts.vue` in three columns: Issuer, Revoked certificates, Last update, Next update with a `StatusIndicator` ("Expires in 5 days", "Expired 3 days ago", "Current"), CRL number and Used by (links to each workload, or "Not in use"). Above it, a warning `Alert` when the list expires within seven days and a danger one when it has expired, each with Replace list.

### K. Revoked certificates — `Subheader`, `CopyText` (required)

Under a `Subheader`, `parts/revoked-certificates-table.vue`: a client-mode `useCollection` over the list's entries with a `PropertyFilter` over Serial number and Reason and Download CSV; columns Serial number (monospace `CopyText`), Revoked (newest first) and Reason (the RFC 5280 reason name, "No reason given" when the list has none). A list that revokes nothing shows "No revoked certificates" in its card.

### L. Danger zone — `SettingsGroup`, `SettingsRow`, `Item` (required)

The last band of the detail page: a "Danger zone" `SettingsGroup` with one `SettingsRow` that explains what deleting does and a danger Delete revocation list button that opens the same confirmation.

## Data

The block takes its records through props and emits every action; it calls no API. `RevocationList`, `RevocationListDetail`, `RevokedCertificate`, `RevocationListValues` and `ViewRevocationListsProps` are exported from `view-revocation-lists.vue`; `sample.ts` holds the sample lists, the detail of `devices-crl`, a real PEM for the drawer and the fixed clock `sampleReferenceTime` the sample statuses are computed against. Status is never a field of the record: the page computes it from `nextUpdate` and `now`.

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

- `create/create-drawer` — its `Certificate` state adds the server and trusted CA certificates these lists go with.
- `edit/edit-resource` — the workload settings where mutual TLS chooses its trusted CA.
- `view/view-table` — the list shape this page follows.
- `edit/edit-delete-dialog` — the confirmation behind Delete.
- `@aziontech/ui/utils/pem` — the parser the drawer uses, for the app's own checks.

## Variants

- `Default` — primary (the code below)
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

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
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
    useCollection
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import { useCloseOnSuccess } from './composables/use-close-on-success'
  import { useRevocationClock } from './composables/use-revocation-clock'
  import { useRowMenuFocus } from './composables/use-row-menu-focus'
  import { countLabel, revocationStatus, STATUS_SEVERITY } from './lib/revocation-status'
  import {
    REVOCATION_LIST_COLUMNS,
    revocationListComparators,
    revocationListProperties,
    type RevocationListRow,
    sampleRowFrom
  } from './lib/revocation-table'
  import DeleteRevocationListDialog from './parts/delete-revocation-list-dialog.vue'
  import RevocationListControls from './parts/revocation-list-controls.vue'
  import RevocationListDrawer from './parts/revocation-list-drawer.vue'
  import RevocationListRowActions from './parts/revocation-list-row-actions.vue'
  import RevocationListsEmpty from './parts/revocation-lists-empty.vue'
  import { sampleRevocationLists } from './sample'

  /** Whether a list is still in date: Expiring soon within seven days of its next update. */
  export type RevocationListStatus = 'Current' | 'Expiring soon' | 'Expired'

  /** A workload that checks client certificates against a list. */
  export interface RevocationListWorkload {
    /** Workload ID, used in its link. */
    id: string
    /** Workload name. */
    name: string
  }

  /** One certificate revocation list, a row of the table. */
  export interface RevocationList {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** Display name, unique in the account, linked to the list's page. */
    name: string
    /** The common name of the certificate authority that published it. */
    issuer: string
    /** When the issuer published this list. */
    lastUpdate: Date
    /** When the issuer publishes the next one; null when the list names no date. */
    nextUpdate: Date | null
    /** How many certificates it revokes. */
    revokedCount: number
    /** The workloads whose mutual TLS checks client certificates against it. */
    usedBy: RevocationListWorkload[]
    /** When it was uploaded or replaced last. */
    modifiedAt: Date
    /** Who uploaded or replaced it last. */
    modifiedBy: string
  }

  /** One certificate a list revokes. */
  export interface RevokedCertificate {
    /** The serial number in uppercase hexadecimal. */
    serialNumber: string
    /** When the issuer revoked it. */
    revokedAt: Date
    /** The RFC 5280 reason code; null when the list gives none. */
    reason: number | null
  }

  /** A list with its CRL number and its entries, for its own page. */
  export interface RevocationListDetail extends RevocationList {
    /** The CRL number in hexadecimal; empty when the list has none. */
    number: string
    /** The certificates it revokes. */
    revoked: RevokedCertificate[]
  }

  /** What Create and Replace send: the PEM and what the browser read from it. */
  export interface RevocationListValues {
    /** The list's name; on replace, the current name. */
    name: string
    /** The list in PEM, as pasted or converted from the uploaded DER file. */
    pem: string
    /** The issuer read from the list. */
    issuer: string
    /** When the issuer published it. */
    lastUpdate: Date
    /** When the issuer publishes the next one. */
    nextUpdate: Date | null
    /** The CRL number. */
    number: string
    /** How many certificates it revokes. */
    revokedCount: number
  }

  export interface ViewRevocationListsProps {
    /** The lists; filtered, sorted and paged in the browser. Left out, the sample renders. */
    revocationLists?: RevocationList[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the lists could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The time statuses are computed against. Left out, the sample clock with the sample, the current time otherwise. */
    now?: Date
    /** The create or replace request is in flight: the drawer locks and its button spins. */
    saving?: boolean
    /** Why the create or replace failed, shown in the drawer; the form keeps its values. */
    saveError?: string
    /** The delete request is in flight: the dialog stays open and Delete spins. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog in place of the warning. */
    deleteError?: string
    /** The list pasted when the drawer opens, for a preview. */
    defaultPem?: string
    /** Server mode: loads one page for the filter, sort and page, in place of `revocationLists`. */
    fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<RevocationList>>
  }

  const props = withDefaults(defineProps<ViewRevocationListsProps>(), {
    revocationLists: undefined,
    loading: false,
    error: '',
    defaultText: '',
    now: undefined,
    saving: false,
    saveError: '',
    deleting: false,
    deleteError: '',
    defaultPem: '',
    fetch: undefined
  })

  const emit = defineEmits<{
    create: [event: Event, values: RevocationListValues]
    replace: [event: Event, payload: { list: RevocationList; values: RevocationListValues }]
    delete: [event: Event, list: RevocationList]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [event: Event, payload: { value: DropdownMenuItemValue; list: RevocationList }]
  }>()

  const createOpen = defineModel<boolean>('createOpen', { default: false })
  const replaceKey = defineModel<string | null>('replaceKey', { default: null })

  const { formatNumber } = useLocale()
  const clock = useRevocationClock(
    () => props.now,
    () => Boolean(props.revocationLists || props.fetch)
  )
  const statusOf = (list: RevocationList) => revocationStatus(list.nextUpdate, clock.value)
  const withStatus = (list: RevocationList): RevocationListRow => ({
    ...list,
    status: statusOf(list)
  })

  const sampleRows = ref<RevocationList[]>(sampleRevocationLists)
  const sampleMode = computed(() => props.revocationLists === undefined && !props.fetch)
  const items = computed(() =>
    (
      props.revocationLists ?? (props.fetch || props.loading || props.error ? [] : sampleRows.value)
    ).map(withStatus)
  )

  const fetchRows = props.fetch
    ? (params: CollectionFetchParams) =>
        props.fetch!(params).then((page) => ({ ...page, items: page.items.map(withStatus) }))
    : undefined

  const properties = computed(() => revocationListProperties(Boolean(props.fetch)))

  const collection = useCollection<RevocationListRow, TableColumn>({
    ...(fetchRows ? { fetch: fetchRows } : { items }),
    columns: REVOCATION_LIST_COLUMNS,
    filtering: { fields: ['name', 'issuer', 'status', 'id'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    sorting: { comparators: revocationListComparators },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'revocation-lists-table',
      defaults: { columns: [{ id: 'id', visible: false }] }
    },
    url: true
  })
  const { paginationProps, tableProps, propertyFilterProps, preferencesProps, status } = collection
  const { matchingItems, clearFilters, refresh, error: fetchError, loading: fetching } = collection

  const failure = computed(() =>
    props.error || fetchError.value ? props.error || "Couldn't load the revocation lists." : ''
  )
  const firstLoad = computed(
    () =>
      (props.loading && !items.value.length) || (fetching.value && !tableProps.value.data.length)
  )
  const blocked = computed(() => firstLoad.value || failure.value !== '')
  const loadedRows = computed<RevocationList[]>(() => [...items.value, ...tableProps.value.data])
  const takenNames = computed(() => [...new Set(loadedRows.value.map((list) => list.name))])
  const picked = ref<RevocationList | null>(null)
  const replacing = computed(() => {
    if (replaceKey.value === null) return null
    if (picked.value?.id === replaceKey.value) return picked.value
    return loadedRows.value.find((list) => list.id === replaceKey.value) ?? null
  })
  const drawerOpen = computed({
    get: () => createOpen.value || replacing.value !== null,
    set: (open: boolean) => {
      if (open) return
      createOpen.value = false
      replaceKey.value = null
    }
  })

  const reload = (event: MouseEvent, name: 'refresh' | 'retry') => {
    if (props.fetch) void refresh()
    if (name === 'refresh') emit('refresh', event)
    else emit('retry', event)
  }

  const tableEl = ref<TableExposed<RevocationListRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: 'revocation-lists.csv' })

  const pending = ref<RevocationList | null>(null)
  const deleteOpen = ref(false)
  useCloseOnSuccess(
    deleteOpen,
    () => props.deleting,
    () => props.deleteError,
    () => {
      if (props.fetch) void refresh()
    }
  )
  useCloseOnSuccess(
    drawerOpen,
    () => props.saving,
    () => props.saveError
  )

  const rootEl = ref<HTMLElement | null>(null)
  useRowMenuFocus(drawerOpen, rootEl, () => picked.value?.name ?? '')

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: RevocationList) => {
    if (value === 'replace') {
      picked.value = row
      replaceKey.value = row.id
    } else if (value === 'delete') {
      pending.value = row
      deleteOpen.value = true
    } else emit('row-action', event, { value, list: row })
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: RevocationList) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, { value: 'view', list: row })
  }

  const toSampleRow = (values: RevocationListValues, base?: RevocationList) =>
    sampleRowFrom(values, clock.value, String(7_120_400 + sampleRows.value.length), base)

  const onSubmit = (event: Event, values: RevocationListValues) => {
    const list = replacing.value
    if (list) emit('replace', event, { list, values })
    else emit('create', event, values)
    if (!sampleMode.value) return
    sampleRows.value = list
      ? sampleRows.value.map((row) => (row.id === list.id ? toSampleRow(values, row) : row))
      : [...sampleRows.value, toSampleRow(values)]
    drawerOpen.value = false
  }

  const confirmDelete = (event: Event) => {
    const list = pending.value
    if (!list || props.deleting) return
    emit('delete', event, list)
    if (!sampleMode.value) return
    sampleRows.value = sampleRows.value.filter((item) => item.id !== list.id)
    deleteOpen.value = false
  }
</script>

<template>
  <div
    ref="rootEl"
    data-block="view/view-revocation-lists"
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
      <PageHeader
        title="Certificate Revocation Lists"
        description="Lists of revoked client certificates that workloads reject during mutual TLS."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/certificate-revocation-lists"
            target="_blank"
          />
          <Button
            v-if="failure || loading || status !== 'empty'"
            label="Create revocation list"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="createOpen = true"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
        <RevocationListControls
          :property-filter-props="propertyFilterProps"
          :preferences-props="preferencesProps"
          label="Filter revocation lists"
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
        <RevocationListsEmpty
          v-else-if="status === 'empty' && !loading"
          key="lists-empty"
          @create="createOpen = true"
        />
        <Card
          v-else
          key="lists-table"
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
              @row-remove="(event, row) => onRowAction(event, 'delete', row)"
            >
              <template #cell-name="{ row }">
                <TableCellLink
                  :label="row.name"
                  :to="`/certificate-revocation-lists/${row.id}`"
                  destination="Certificate Revocation Lists"
                />
              </template>
              <template #cell-status="{ row }">
                <TableCellStatus
                  :label="statusOf(row)"
                  :severity="STATUS_SEVERITY[statusOf(row)]"
                />
              </template>
              <template #cell-revokedCount="{ value }">
                <span class="tabular-nums">{{ formatNumber(value) }}</span>
              </template>
              <template #cell-usedBy="{ row }">
                <span v-if="row.usedBy.length">{{
                  countLabel(row.usedBy.length, 'workload', 'workloads', formatNumber)
                }}</span>
                <span
                  v-else
                  class="text-(--text-muted)"
                  >Not in use</span
                >
              </template>
              <template #cell-nextUpdate="{ value }">
                <TableCellTime :value="value ?? ''" />
              </template>
              <template #cell-id="{ value }">
                <TableCellId
                  :value="value"
                  resource="revocation list"
                />
              </template>
              <template #cell-actions="{ row }">
                <RevocationListRowActions
                  :name="row.name"
                  @select="(event, value) => onRowAction(event, value, row)"
                />
              </template>
              <template #empty>
                <EmptyState
                  size="medium"
                  icon="az az-filter-off"
                  title="No matching revocation lists"
                  description="No revocation list matches these filters."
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
    <RevocationListDrawer
      v-model:open="drawerOpen"
      :replacing="replacing"
      :taken-names="takenNames"
      :loading="saving"
      :error="saveError"
      :now="clock"
      :default-pem="defaultPem"
      @submit="onSubmit"
    />
    <DeleteRevocationListDialog
      v-model:open="deleteOpen"
      :list="pending"
      :deleting="deleting"
      :error="deleteError"
      @confirm="confirmDelete"
    />
  </div>
</template>
```

## `composables/use-close-on-success.ts`

```ts
import { type Ref, watch } from 'vue'

export function useCloseOnSuccess(
  open: Ref<boolean>,
  busy: () => boolean,
  failure: () => string,
  onSuccess: () => void = () => {}
): void {
  watch(busy, (now, before) => {
    if (!before || now || failure()) return
    open.value = false
    onSuccess()
  })
}
```

## `composables/use-revocation-clock.ts`

```ts
import { computed, type ComputedRef, type MaybeRefOrGetter, onMounted, ref, toValue } from 'vue'

import { sampleReferenceTime } from '../sample'

export function useRevocationClock(
  now: MaybeRefOrGetter<Date | undefined>,
  live: MaybeRefOrGetter<boolean>
): ComputedRef<number> {
  const mountedAt = ref<number | null>(null)
  onMounted(() => {
    mountedAt.value = Date.now()
  })
  return computed(
    () =>
      toValue(now)?.getTime() ??
      (toValue(live) && mountedAt.value !== null ? mountedAt.value : sampleReferenceTime)
  )
}
```

## `composables/use-row-menu-focus.ts`

```ts
import { nextTick, type Ref, watch } from 'vue'

export function useRowMenuFocus(
  open: Ref<boolean>,
  rootEl: Ref<HTMLElement | null>,
  rowName: () => string
): void {
  watch(open, async (isOpen) => {
    const name = rowName()
    if (isOpen || !name) return
    await nextTick()
    await nextTick()
    const triggers = rootEl.value?.querySelectorAll<HTMLElement>('button[aria-label]') ?? []
    const label = `Actions for ${name}`
    ;[...triggers].find((button) => button.getAttribute('aria-label') === label)?.focus()
  })
}
```

## `lib/revocation-list-form.ts`

```ts
import { derToPem, type PemInvalid, type PemRevocationList } from '@aziontech/ui/utils/pem'

import type { RevocationList } from '../view-revocation-lists.vue'
import { daysUntil } from './revocation-status'

export type RevocationListFormErrors = Partial<Record<'name' | 'pem', string>>

export interface RevocationListFormInput {
  name: string
  pem: string
  parsed: PemRevocationList | PemInvalid | null
  replacing: RevocationList | null
  takenNames: string[]
  now: number
  formatDate: (date: Date) => string
}

const PEM_HINT =
  'This is not a certificate revocation list. A PEM list starts with -----BEGIN X509 CRL----- and ends with -----END X509 CRL-----.'

const nameError = ({ name, replacing, takenNames }: RevocationListFormInput) => {
  if (replacing) return ''
  const trimmed = name.trim()
  if (!trimmed) return 'Name is required.'
  const taken = takenNames.some((other) => other.toLowerCase() === trimmed.toLowerCase())
  return taken ? 'A revocation list with this name already exists.' : ''
}

const pemError = (input: RevocationListFormInput) => {
  const { pem, parsed, replacing, now, formatDate } = input
  if (!pem.trim()) return 'Paste or upload the revocation list.'
  if (!parsed || parsed.invalid) return PEM_HINT
  if (parsed.nextUpdate && daysUntil(parsed.nextUpdate, now) < 0)
    return `This list expired on ${formatDate(parsed.nextUpdate)}. Download the latest list from ${parsed.issuer || 'the certificate authority'} and upload it.`
  if (!replacing) return ''
  if (parsed.issuer !== replacing.issuer)
    return `This list is issued by ${parsed.issuer || 'an unnamed authority'}, not ${replacing.issuer}. Upload a list from ${replacing.issuer}, or create a new revocation list.`
  if (parsed.lastUpdate.getTime() < replacing.lastUpdate.getTime())
    return `This list is older than the one in use, published on ${formatDate(replacing.lastUpdate)}. Upload the latest list from ${replacing.issuer}.`
  return ''
}

export const revocationListErrors = (input: RevocationListFormInput): RevocationListFormErrors => {
  const errors: RevocationListFormErrors = {}
  const name = nameError(input)
  const pem = pemError(input)
  if (name) errors.name = name
  if (pem) errors.pem = pem
  return errors
}

export const readRevocationListFile = async (file: File) => {
  const bytes = new Uint8Array(await file.arrayBuffer())
  const text = new TextDecoder().decode(bytes)
  return text.includes('-----BEGIN') ? text : derToPem(bytes, 'X509 CRL')
}
```

## `lib/revocation-status.ts`

```ts
import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

import type { RevocationListStatus } from '../view-revocation-lists.vue'

export const EXPIRING_WITHIN_DAYS = 7
const DAY = 86_400_000

export const daysUntil = (date: Date, now: number) => Math.floor((date.getTime() - now) / DAY)

export const revocationStatus = (nextUpdate: Date | null, now: number): RevocationListStatus => {
  if (!nextUpdate) return 'Current'
  const days = daysUntil(nextUpdate, now)
  if (days < 0) return 'Expired'
  return days <= EXPIRING_WITHIN_DAYS ? 'Expiring soon' : 'Current'
}

export const STATUS_SEVERITY: Record<RevocationListStatus, StatusIndicatorSeverity> = {
  Current: 'success',
  'Expiring soon': 'warning',
  Expired: 'danger'
}

export const STATUS_OPTIONS: RevocationListStatus[] = ['Current', 'Expiring soon', 'Expired']

const REASONS: Record<number, string> = {
  0: 'Unspecified',
  1: 'Key compromise',
  2: 'CA compromise',
  3: 'Affiliation changed',
  4: 'Superseded',
  5: 'Cessation of operation',
  6: 'Certificate hold',
  8: 'Removed from list',
  9: 'Privilege withdrawn',
  10: 'Attribute authority compromise'
}

export const reasonLabel = (code: number | null) =>
  code === null ? 'No reason given' : (REASONS[code] ?? `Reason code ${code}`)

export const countLabel = (
  count: number,
  one: string,
  other: string,
  format: (value: number) => string = String
) => `${format(count)} ${count === 1 ? one : other}`
```

## `lib/revocation-table.ts`

```ts
import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty } from '@aziontech/ui/use-collection'

import type {
  RevocationList,
  RevocationListStatus,
  RevocationListValues
} from '../view-revocation-lists.vue'
import { STATUS_OPTIONS } from './revocation-status'

export type RevocationListRow = RevocationList & { status: RevocationListStatus }

export const REVOCATION_LIST_COLUMNS: TableColumn[] = [
  { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
  { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 128 },
  { accessorKey: 'issuer', header: 'Issuer', sortable: true, grow: 2, narrow: false },
  { accessorKey: 'revokedCount', header: 'Revoked', sortable: true, align: 'end', narrow: false },
  { accessorKey: 'usedBy', header: 'Used by', minWidth: 112, narrow: false },
  {
    accessorKey: 'nextUpdate',
    header: 'Next update',
    sortable: true,
    minWidth: 104,
    narrow: false
  },
  { accessorKey: 'id', header: 'ID', minWidth: 80, narrow: false },
  { id: 'actions', type: 'action', hideable: false }
]

export const revocationListComparators: Record<
  string,
  (a: RevocationListRow, b: RevocationListRow) => number
> = {
  usedBy: (a, b) => a.usedBy.length - b.usedBy.length,
  status: (a, b) => STATUS_OPTIONS.indexOf(a.status) - STATUS_OPTIONS.indexOf(b.status)
}

export const sampleRowFrom = (
  values: RevocationListValues,
  modifiedAt: number,
  id: string,
  base?: RevocationList
): RevocationList => ({
  id: base?.id ?? id,
  name: values.name,
  issuer: values.issuer,
  lastUpdate: values.lastUpdate,
  nextUpdate: values.nextUpdate,
  revokedCount: values.revokedCount,
  usedBy: base?.usedBy ?? [],
  modifiedAt: new Date(modifiedAt),
  modifiedBy: 'Jane Doe'
})

export const revocationListProperties = (serverMode: boolean): FilteringProperty[] => [
  { key: 'name', label: 'Name' },
  { key: 'issuer', label: 'Issuer' },
  ...(serverMode
    ? []
    : [{ key: 'status', label: 'Status', options: STATUS_OPTIONS.map((value) => ({ value })) }])
]
```

## `parts/delete-revocation-list-dialog.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { countLabel } from '../lib/revocation-status'
  import type { RevocationList } from '../view-revocation-lists.vue'

  export interface DeleteRevocationListDialogProps {
    /** The list the dialog deletes; null while nothing is picked. */
    list: RevocationList | null
    /** The delete request is in flight: Delete spins and the dialog stays open. */
    deleting?: boolean
    /** Why the delete was refused, shown in place of the warning. */
    error?: string
  }

  const props = withDefaults(defineProps<DeleteRevocationListDialogProps>(), {
    deleting: false,
    error: ''
  })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatNumber, formatList } = useLocale()

  const consequence = computed(() => {
    const list = props.list
    if (!list) return ''
    const revoked = countLabel(list.revokedCount, 'certificate', 'certificates', formatNumber)
    if (!list.usedBy.length)
      return `No workload checks client certificates against it, so nothing stops rejecting the ${revoked} it revokes.`
    const names = formatList(list.usedBy.map((workload) => workload.name))
    const verb = list.usedBy.length === 1 ? 'stops' : 'stop'
    return `${names} ${verb} rejecting the ${revoked} it revokes, and accept those client certificates again.`
  })
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    title="Delete revocation list"
    size="medium"
    confirm-label="Delete revocation list"
    :loading="deleting"
    :confirmation-phrase="list?.name ?? ''"
    @confirm="(event: Event) => emit('confirm', event)"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        v-if="error"
        key="delete-error"
        severity="danger"
        :label="error"
      />
      <Alert
        v-else
        key="delete-warning"
        severity="warning"
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">{{ consequence }}</p>
    </div>
  </ConfirmDialog>
</template>
```

## `parts/revocation-list-controls.vue`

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

  export interface RevocationListControlsProps {
    /** The `propertyFilterProps` of `useCollection`, bound to the filter. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The `preferencesProps` of `useCollection`; left out, the row has no preferences dialog. */
    preferencesProps?: CollectionPreferencesProps
    /** The filter's placeholder and accessible name. */
    label: string
    /** Shows Refresh, which spins while `loading`. */
    refreshable?: boolean
    /** A request is in flight: Refresh spins. */
    loading?: boolean
    /** The list cannot be filtered yet (first load, failed load). */
    disabled?: boolean
    /** Nothing matches, so there is nothing to download. */
    downloadDisabled?: boolean
  }

  withDefaults(defineProps<RevocationListControlsProps>(), {
    preferencesProps: undefined,
    refreshable: true,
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
        v-if="refreshable"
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
        v-if="preferencesProps"
        v-bind="preferencesProps"
        title="Table preferences"
        :disabled="disabled"
      />
    </div>
  </header>
</template>
```

## `parts/revocation-list-detail.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { useCloseOnSuccess } from '../composables/use-close-on-success'
  import { useRevocationClock } from '../composables/use-revocation-clock'
  import { revocationStatus } from '../lib/revocation-status'
  import { sampleRevocationListDetail } from '../sample'
  import type {
    RevocationList,
    RevocationListDetail,
    RevocationListValues
  } from '../view-revocation-lists.vue'
  import DeleteRevocationListDialog from './delete-revocation-list-dialog.vue'
  import RevocationListDrawer from './revocation-list-drawer.vue'
  import RevocationListFacts from './revocation-list-facts.vue'
  import RevokedCertificatesTable from './revoked-certificates-table.vue'

  export interface RevocationListDetailProps {
    /** The list the page shows. Left out, the sample renders. */
    list?: RevocationListDetail
    /** The list is loading: the heading keeps its place and every value is a skeleton. */
    loading?: boolean
    /** Why the list could not load; a danger alert with Retry replaces the page body. */
    error?: string
    /** The time the status is computed against. Left out, the sample clock with the sample, the current time otherwise. */
    now?: Date
    /** The replace request is in flight. */
    saving?: boolean
    /** Why the replace failed, shown in the drawer. */
    saveError?: string
    /** The delete request is in flight. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog. */
    deleteError?: string
    /** The list pasted when the replace drawer opens, for a preview. */
    defaultPem?: string
  }

  const props = withDefaults(defineProps<RevocationListDetailProps>(), {
    list: undefined,
    loading: false,
    error: '',
    now: undefined,
    saving: false,
    saveError: '',
    deleting: false,
    deleteError: '',
    defaultPem: ''
  })

  const emit = defineEmits<{
    replace: [event: Event, values: RevocationListValues]
    delete: [event: Event, list: RevocationList]
    download: [event: MouseEvent, list: RevocationList]
    retry: [event: MouseEvent]
  }>()

  const replaceOpen = defineModel<boolean>('replaceOpen', { default: false })
  const deleteOpen = defineModel<boolean>('deleteOpen', { default: false })

  const { formatDate } = useLocale()

  useCloseOnSuccess(
    replaceOpen,
    () => props.saving,
    () => props.saveError
  )
  useCloseOnSuccess(
    deleteOpen,
    () => props.deleting,
    () => props.deleteError
  )

  const record = computed<RevocationListDetail | null>(
    () => props.list ?? (props.loading || props.error ? null : sampleRevocationListDetail)
  )
  const clock = useRevocationClock(
    () => props.now,
    () => Boolean(props.list)
  )
  const status = computed(() =>
    record.value ? revocationStatus(record.value.nextUpdate, clock.value) : 'Current'
  )
  const dateOnly = (date: Date) => formatDate(date, { dateStyle: 'medium', timeZone: 'UTC' })
  const notice = computed(() => {
    const list = record.value
    if (!list?.nextUpdate || status.value === 'Current') return null
    if (status.value === 'Expired')
      return {
        severity: 'danger' as const,
        label: `This list expired on ${dateOnly(list.nextUpdate)}. Certificates ${list.issuer} revoked since then are still accepted. Replace it with the latest list.`
      }
    return {
      severity: 'warning' as const,
      label: `${list.issuer} publishes the next list on ${dateOnly(list.nextUpdate)}. Replace this one when it does, or it expires.`
    }
  })
</script>

<template>
  <div
    data-block="view/view-revocation-lists"
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
      <PageHeader
        :title="record?.name ?? 'Revocation list'"
        :description="record ? `Issued by ${record.issuer}.` : ''"
      >
        <template #actions>
          <Button
            label="Download"
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="!record"
            @click="(event: MouseEvent) => record && emit('download', event, record)"
          />
          <Button
            label="Replace list"
            icon="az az-upload"
            variant="primary"
            size="medium"
            :disabled="!record"
            @click="replaceOpen = true"
          />
        </template>
      </PageHeader>

      <section
        class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
      >
        <Alert
          v-if="error"
          severity="danger"
          :label="error"
          action-label="Retry"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <template v-else>
          <Alert
            v-if="notice"
            :severity="notice.severity"
            :label="notice.label"
            action-label="Replace list"
            @action="replaceOpen = true"
          />
          <Card>
            <template #default>
              <RevocationListFacts
                :issuer="record?.issuer ?? ''"
                :last-update="record?.lastUpdate ?? new Date(clock)"
                :next-update="record?.nextUpdate ?? null"
                :revoked-count="record?.revokedCount ?? 0"
                :number="record?.number ?? ''"
                :used-by="record?.usedBy ?? []"
                :now="clock"
                :columns="3"
                :loading="loading"
                label="Revocation list summary"
              />
            </template>
          </Card>

          <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
            <Subheader
              title="Revoked certificates"
              description="Client certificates that workloads using this list reject during mutual TLS."
            />
            <RevokedCertificatesTable
              :certificates="record?.revoked ?? []"
              :list-name="record?.name ?? 'revocation-list'"
              :loading="loading"
            />
          </section>

          <SettingsGroup
            label="Danger zone"
            hint="Actions that cannot be undone."
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <SettingsRow
                    title="Delete this revocation list"
                    description="Workloads that use it stop rejecting the certificates it revokes."
                    variant="compact"
                  >
                    <Button
                      type="button"
                      label="Delete revocation list"
                      variant="danger"
                      size="medium"
                      icon="az az-trash"
                      :disabled="!record"
                      @click="deleteOpen = true"
                    />
                  </SettingsRow>
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>
        </template>
      </section>
    </div>

    <RevocationListDrawer
      v-model:open="replaceOpen"
      :replacing="record"
      :loading="saving"
      :error="saveError"
      :now="clock"
      :default-pem="defaultPem"
      @submit="(event, values) => emit('replace', event, values)"
    />
    <DeleteRevocationListDialog
      v-model:open="deleteOpen"
      :list="record"
      :deleting="deleting"
      :error="deleteError"
      @confirm="(event) => record && emit('delete', event, record)"
    />
  </div>
</template>
```

## `parts/revocation-list-drawer.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { parsePemRevocationList } from '@aziontech/ui/utils/pem'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { readRevocationListFile, revocationListErrors } from '../lib/revocation-list-form'
  import type { RevocationList, RevocationListValues } from '../view-revocation-lists.vue'
  import RevocationListFacts from './revocation-list-facts.vue'

  export interface RevocationListDrawerProps {
    /** The list being replaced; null creates a new one. */
    replacing?: RevocationList | null
    /** The names already in use, checked case-insensitively. */
    takenNames?: string[]
    /** The save is in flight: the form locks and the button spins. */
    loading?: boolean
    /** Why the save failed, shown above the footer; the form keeps its values. */
    error?: string
    /** The time expiry is computed against, in milliseconds. */
    now: number
    /** The list pasted when the drawer opens, for a preview. */
    defaultPem?: string
  }

  const props = withDefaults(defineProps<RevocationListDrawerProps>(), {
    replacing: null,
    takenNames: () => [],
    loading: false,
    error: '',
    defaultPem: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, values: RevocationListValues]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatDate } = useLocale()
  const { announce } = useAnnouncer()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const picker = useFilePicker({
    accept: '.crl,.pem,.der,application/pkix-crl,application/x-pem-file'
  })

  const blank = () => ({ name: '', pem: props.defaultPem })
  const form = reactive(blank())
  const submitted = ref(false)
  const uploadError = ref('')
  const formEl = ref<HTMLFormElement | null>(null)

  const title = computed(() =>
    props.replacing ? `Replace ${props.replacing.name}` : 'Create revocation list'
  )
  const parsed = computed(() => parsePemRevocationList(form.pem))
  const readable = computed(() => (parsed.value && !parsed.value.invalid ? parsed.value : null))
  const dateOnly = (date: Date) => formatDate(date, { dateStyle: 'medium', timeZone: 'UTC' })
  const errors = computed(() =>
    submitted.value
      ? revocationListErrors({
          ...form,
          parsed: parsed.value,
          replacing: props.replacing,
          takenNames: props.takenNames,
          now: props.now,
          formatDate: dateOnly
        })
      : {}
  )

  const guard = useUnsavedChanges(() => form, {
    onDiscard: (baseline) => Object.assign(form, baseline),
    enabled: () => open.value && !props.loading
  })

  watch(
    open,
    (isOpen) => {
      if (!isOpen) return
      Object.assign(form, blank())
      submitted.value = false
      uploadError.value = ''
      nextTick(() => guard.commit())
    },
    { immediate: true }
  )

  const onOpenChange = async (next: boolean) => {
    if (next || (await guard.confirmLeave())) open.value = next
  }

  const upload = async () => {
    const [file] = await picker.open()
    if (!file) return
    try {
      form.pem = await readRevocationListFile(file)
      uploadError.value = ''
    } catch {
      uploadError.value = `${file.name} could not be read. Upload a .crl, .pem or .der file, or paste the list.`
      announce(uploadError.value)
      return
    }
    const list = readable.value
    announce(list ? `${file.name} loaded, issued by ${list.issuer}.` : `${file.name} loaded.`)
  }

  const submit = async (event: Event) => {
    if (props.loading) return
    submitted.value = true
    const list = readable.value
    if (Object.keys(errors.value).length || !list) {
      await nextTick()
      focusFirstInvalid(formEl.value)
      return
    }
    emit('submit', event, {
      name: props.replacing?.name ?? form.name.trim(),
      pem: form.pem.trim(),
      issuer: list.issuer,
      lastUpdate: list.lastUpdate,
      nextUpdate: list.nextUpdate,
      number: list.number,
      revokedCount: list.revoked.length
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => title.value,
    group: 'Drawer',
    element: formEl,
    when: () => open.value && !props.loading,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    data-block="view/view-revocation-lists"
    :open="open"
    size="large"
    side="end"
    @update:open="onOpenChange"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="title"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{
                replacing
                  ? `Upload the latest list from ${replacing.issuer}. Workloads that use ${replacing.name} check client certificates against it as soon as it saves.`
                  : 'Upload the list a certificate authority publishes, so workloads reject the client certificates it revokes.'
              }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="loading"
          >
            <legend class="sr-only">{{ title }}</legend>
            <SettingsGroup
              v-if="!replacing"
              label="General"
              hint="Names the list where workloads pick it for mutual TLS."
            >
              <Field
                required
                :invalid="Boolean(errors.name)"
              >
                <Field.Label>Name</Field.Label>
                <Input
                  v-model="form.name"
                  size="large"
                  autocomplete="off"
                  :spellcheck="false"
                />
                <Field.Description
                  >Lowercase words joined by hyphens read best, such as
                  partners-crl.</Field.Description
                >
                <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
              </Field>
            </SettingsGroup>

            <SettingsGroup
              label="Revocation list"
              hint="The certificate revocation list in PEM or DER format, as the certificate authority publishes it."
            >
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <Field
                  required
                  :invalid="Boolean(errors.pem || uploadError)"
                >
                  <div
                    class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-xs)"
                  >
                    <Field.Label>Revocation list (PEM)</Field.Label>
                    <Button
                      type="button"
                      label="Upload file"
                      icon="az az-upload"
                      variant="outline"
                      size="small"
                      @click="upload"
                    />
                  </div>
                  <Textarea
                    v-model="form.pem"
                    :rows="8"
                    monospace
                    :spellcheck="false"
                    placeholder="-----BEGIN X509 CRL-----"
                  />
                  <Field.Description
                    >Paste the list, or upload a .crl, .pem or .der file.</Field.Description
                  >
                  <Field.Error v-if="errors.pem || uploadError">{{
                    errors.pem || uploadError
                  }}</Field.Error>
                </Field>

                <section
                  v-if="readable"
                  class="flex min-w-0 flex-col gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-muted) bg-(--bg-surface) p-(--spacing-md)"
                  aria-label="Revocation list details"
                  data-testid="revocation-list-details"
                >
                  <RevocationListFacts
                    :issuer="readable.issuer || 'No common name'"
                    :last-update="readable.lastUpdate"
                    :next-update="readable.nextUpdate"
                    :revoked-count="readable.revoked.length"
                    :number="readable.number"
                    :now="now"
                    label="Revocation list details"
                  />
                </section>
              </div>
            </SettingsGroup>
          </fieldset>
        </PanelBody>

        <div
          v-if="error"
          class="px-(--spacing-lg) pb-(--spacing-md)"
        >
          <Alert
            severity="danger"
            :label="error"
          />
        </div>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              type="button"
              label="Cancel"
              variant="outline"
              size="medium"
              :disabled="loading"
              @click="onOpenChange(false)"
            />
            <Button
              variant="primary"
              size="medium"
              type="submit"
              :loading="loading"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ replacing ? 'Replace list' : 'Create revocation list' }}
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>

  <ConfirmDialog
    data-block="view/view-revocation-lists"
    v-bind="guard.dialogProps.value"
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
</template>
```

## `parts/revocation-list-facts.vue`

```ts
<script setup lang="ts">
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import {
    countLabel,
    daysUntil,
    revocationStatus,
    STATUS_SEVERITY
  } from '../lib/revocation-status'
  import type { RevocationListWorkload } from '../view-revocation-lists.vue'

  export interface RevocationListFactsProps {
    /** The common name of the issuing certificate authority. */
    issuer: string
    /** When the issuer published the list. */
    lastUpdate: Date
    /** When the issuer publishes the next list; null when the list names no date. */
    nextUpdate: Date | null
    /** How many certificates the list revokes. */
    revokedCount: number
    /** The CRL number, in hexadecimal; empty when the list has none. */
    number?: string
    /** The workloads that check client certificates against it; left out, the row is hidden. */
    usedBy?: RevocationListWorkload[]
    /** The time the status is computed against, in milliseconds. */
    now: number
    /** Columns at full width. */
    columns?: 2 | 3
    /** The accessible name of the list. */
    label: string
    /** Skeleton values while the list loads. */
    loading?: boolean
  }

  const props = withDefaults(defineProps<RevocationListFactsProps>(), {
    number: '',
    usedBy: undefined,
    columns: 2,
    loading: false
  })

  const { formatDate, formatNumber } = useLocale()

  const dateTime = (date: Date) =>
    formatDate(date, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
      timeZoneName: 'short'
    })

  const status = computed(() => revocationStatus(props.nextUpdate, props.now))
  const statusLabel = computed(() => {
    if (!props.nextUpdate) return 'No expiry'
    const days = daysUntil(props.nextUpdate, props.now)
    if (days < 0) return `Expired ${countLabel(-days, 'day', 'days', formatNumber)} ago`
    if (status.value === 'Expiring soon')
      return days === 0
        ? 'Expires today'
        : `Expires in ${countLabel(days, 'day', 'days', formatNumber)}`
    return 'Current'
  })
</script>

<template>
  <KeyValueList
    :columns="columns"
    :loading="loading"
    :aria-label="label"
  >
    <KeyValueList.Item label="Issuer">{{ issuer }}</KeyValueList.Item>
    <KeyValueList.Item label="Revoked certificates">{{
      countLabel(revokedCount, 'certificate', 'certificates', formatNumber)
    }}</KeyValueList.Item>
    <KeyValueList.Item label="Last update">{{ dateTime(lastUpdate) }}</KeyValueList.Item>
    <KeyValueList.Item label="Next update">
      <span v-if="nextUpdate">{{ dateTime(nextUpdate) }}</span>
      <StatusIndicator
        :severity="STATUS_SEVERITY[status]"
        :label="statusLabel"
      />
    </KeyValueList.Item>
    <KeyValueList.Item
      v-if="number"
      key="number"
      label="CRL number"
      ><span class="text-body-code-sm">{{ number }}</span></KeyValueList.Item
    >
    <KeyValueList.Item
      v-if="usedBy"
      key="used-by"
      label="Used by"
    >
      <span
        v-if="!usedBy.length"
        class="text-(--text-muted)"
        >Not in use</span
      >
      <span
        v-else
        class="flex flex-wrap gap-x-(--spacing-sm) gap-y-(--spacing-2xs)"
      >
        <Link
          v-for="workload in usedBy"
          :key="workload.id"
          :label="workload.name"
          :href="`/workloads/${workload.id}`"
          size="small"
        />
      </span>
    </KeyValueList.Item>
  </KeyValueList>
</template>
```

## `parts/revocation-list-row-actions.vue`

```ts
<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'

  export interface RevocationListRowActionsProps {
    /** The list the menu acts on, read in the menu's accessible name. */
    name: string
  }

  defineProps<RevocationListRowActionsProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const everyday = [
    { value: 'view', label: 'View details', icon: 'az az-eye' },
    { value: 'replace', label: 'Replace', icon: 'az az-refresh' },
    { value: 'download', label: 'Download', icon: 'az az-download' }
  ]
</script>

<template>
  <TableCellActions
    :name="name"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuGroup>
      <DropdownMenuItem
        v-for="item in everyday"
        :key="item.value"
        :value="item.value"
        :label="item.label"
      >
        <template #leading
          ><i
            :class="item.icon"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuGroup>
      <DropdownMenuItem
        value="delete"
        label="Delete"
        severity="danger"
      >
        <template #leading
          ><i
            class="az az-trash"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
  </TableCellActions>
</template>
```

## `parts/revocation-lists-empty.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'

  const emit = defineEmits<{
    create: [event: MouseEvent]
  }>()
</script>

<template>
  <Card
    data-block="view/view-revocation-lists"
    :padded="false"
  >
    <template #default>
      <EmptyState
        size="medium"
        icon="az az-shield-check"
        title="No revocation lists yet"
        description="Upload the list a certificate authority publishes, so workloads reject the client certificates it revokes."
      >
        <template #actions>
          <Button
            label="Create revocation list"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </EmptyState>
    </template>
  </Card>
</template>
```

## `parts/revoked-certificates-table.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import EmptyState from '@aziontech/ui/empty-state'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { reasonLabel } from '../lib/revocation-status'
  import type { RevokedCertificate } from '../view-revocation-lists.vue'
  import RevocationListControls from './revocation-list-controls.vue'

  export interface RevokedCertificatesTableProps {
    /** The certificates the list revokes. */
    certificates: RevokedCertificate[]
    /** The list's name, used for the download file name. */
    listName: string
    /** The list is loading: skeleton rows, the filter disabled. */
    loading?: boolean
  }

  const props = withDefaults(defineProps<RevokedCertificatesTableProps>(), { loading: false })

  type RevokedRow = RevokedCertificate & { reasonLabel: string }

  const items = computed<RevokedRow[]>(() =>
    props.certificates.map((certificate) => ({
      ...certificate,
      reasonLabel: reasonLabel(certificate.reason)
    }))
  )

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'serialNumber', label: 'Serial number' },
    {
      key: 'reasonLabel',
      label: 'Reason',
      options: [...new Set(items.value.map((row) => row.reasonLabel))].sort().map((value) => ({
        value
      }))
    }
  ])

  const columns: TableColumn[] = [
    { accessorKey: 'serialNumber', header: 'Serial number', principal: true, hideable: false },
    { accessorKey: 'revokedAt', header: 'Revoked', sortable: true, minWidth: 120 },
    { accessorKey: 'reasonLabel', header: 'Reason', sortable: true, grow: 2 }
  ]

  const { paginationProps, tableProps, propertyFilterProps, status, matchingItems, clearFilters } =
    useCollection({
      items,
      itemKey: 'serialNumber',
      columns,
      filtering: { fields: ['serialNumber', 'reasonLabel'] },
      propertyFiltering: { properties },
      sorting: { defaultState: [{ id: 'revokedAt', desc: true }] },
      pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] }
    })

  const tableEl = ref<TableExposed<RevokedRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: `${props.listName}-revoked.csv` })
</script>

<template>
  <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <RevocationListControls
      v-if="loading || certificates.length"
      :property-filter-props="propertyFilterProps"
      label="Filter revoked certificates"
      :refreshable="false"
      :disabled="loading"
      :download-disabled="loading || !matchingItems.length"
      @download="exportCsv"
    />
    <Card
      v-if="!loading && status === 'empty'"
      key="revoked-empty"
      :padded="false"
    >
      <template #default>
        <EmptyState
          size="medium"
          icon="az az-shield-check"
          title="No revoked certificates"
          description="The certificate authority has revoked no certificate on this list. Every certificate it issued is still accepted."
        />
      </template>
    </Card>
    <Card
      v-else
      key="revoked-table"
      :padded="false"
    >
      <template #default>
        <DataTable
          ref="tableEl"
          v-bind="tableProps"
          :loading="loading"
          sortable
          :bordered="false"
          aria-label="Revoked certificates"
        >
          <template #cell-serialNumber="{ value }">
            <CopyText
              :value="value"
              :aria-label="`Copy serial number ${value}`"
              size="small"
            />
          </template>
          <template #cell-revokedAt="{ value }">
            <TableCellTime :value="value" />
          </template>
          <template #empty>
            <EmptyState
              size="medium"
              icon="az az-filter-off"
              title="No matching certificates"
              description="No revoked certificate matches these filters."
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
</template>
```

## `sample.ts`

```ts
import type {
  RevocationList,
  RevocationListDetail,
  RevokedCertificate
} from './view-revocation-lists.vue'

export const sampleReferenceTime = Date.UTC(2026, 10, 10, 12)

const at = (month: number, day: number, hour = 12) => new Date(Date.UTC(2026, month, day, hour))

export const sampleRevocationLists: RevocationList[] = [
  {
    id: '7120334',
    name: 'partners-crl',
    issuer: 'Acme Partners CA',
    lastUpdate: at(9, 25),
    nextUpdate: at(10, 24),
    revokedCount: 2,
    usedBy: [
      { id: '1020655', name: 'acme-store' },
      { id: '1020712', name: 'partner-api' }
    ],
    modifiedAt: at(9, 25, 14),
    modifiedBy: 'Jane Doe'
  },
  {
    id: '7120351',
    name: 'devices-crl',
    issuer: 'Acme Devices CA',
    lastUpdate: at(10, 3),
    nextUpdate: at(10, 15),
    revokedCount: 24,
    usedBy: [{ id: '1020790', name: 'iot-gateway' }],
    modifiedAt: at(10, 3, 9),
    modifiedBy: 'Sam Lee'
  },
  {
    id: '7120368',
    name: 'contractors-crl',
    issuer: 'Acme Contractors CA',
    lastUpdate: at(9, 1),
    nextUpdate: at(10, 1),
    revokedCount: 14,
    usedBy: [{ id: '1020804', name: 'contractor-portal' }],
    modifiedAt: at(9, 1, 16),
    modifiedBy: 'Priya Patel'
  },
  {
    id: '7120372',
    name: 'legacy-vpn-crl',
    issuer: 'Acme Legacy CA',
    lastUpdate: at(9, 28),
    nextUpdate: new Date(Date.UTC(2027, 0, 27, 12)),
    revokedCount: 2341,
    usedBy: [],
    modifiedAt: at(9, 28, 11),
    modifiedBy: 'John Smith'
  },
  {
    id: '7120389',
    name: 'staging-clients-crl',
    issuer: 'Acme Staging CA',
    lastUpdate: at(10, 9),
    nextUpdate: at(10, 23),
    revokedCount: 0,
    usedBy: [{ id: '1020833', name: 'acme-store-staging' }],
    modifiedAt: at(10, 9, 10),
    modifiedBy: 'Alex Morgan'
  }
]

const REASON_CYCLE = [1, 4, 5, 4, 3, 0, 9, 4]

const revoked = (index: number): RevokedCertificate => ({
  serialNumber: `4F1A${(0x9c20 + index * 37).toString(16).toUpperCase()}E7D2${String(index).padStart(4, '0')}`,
  revokedAt: new Date(Date.UTC(2026, 9, 2 + index, 8 + (index % 9), (index * 7) % 60)),
  reason: index === 6 ? null : REASON_CYCLE[index % REASON_CYCLE.length]
})

export const sampleRevocationListDetail: RevocationListDetail = {
  ...sampleRevocationLists[1],
  number: '2F',
  revoked: Array.from({ length: 24 }, (_, index) => revoked(index)).reverse()
}

export const sampleRevocationListPem = `-----BEGIN X509 CRL-----
MIIBHzCBxgIBATAKBggqhkjOPQQDAjAbMRkwFwYDVQQDDBBBY21lIFBhcnRuZXJz
IENBFw0yNjExMDgxMjAwMDBaFw0yNjEyMDgxMjAwMDBaMGkwIQICEAAXDTI2MTAx
NDA5MzAwMFowDDAKBgNVHRUEAwoBATAhAgIQARcNMjYxMDIxMTUxNTAwWjAMMAoG
A1UdFQQDCgEEMCECAhACFw0yNjExMDMwODAwMDBaMAwwCgYDVR0VBAMKAQWgDzAN
MAsGA1UdFAQEAgIQATAKBggqhkjOPQQDAgNIADBFAiEA/vkwshAFy5d3PA0g4faW
dlGE2TaMaUhKXWbW/vHouNsCIFKhhct+hPC8ydMkodlwmed0MkXK/WWu0kGhsTYK
sGD2
-----END X509 CRL-----`
```
