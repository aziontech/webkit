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

- A. Page heading — `PageHeader`, `Button` (required)
- B. Listing controls — `PropertyFilter`, `IconButton`, `Tooltip`, `CollectionPreferences` (required)
- C. Failed load — `Alert` (required)
- D. Empty listing — `Card`, `EmptyState` (required)
- E. Lists table — `DataTable`, `DataTablePagination`, `ListState` (required)
- F. Cell presets — `TableCellLink`, `TableCellStatus`, `TableCellTime`, `TableCellId`, `ConfigProvider` (required)
- G. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)
- H. Create and Replace drawer — `Drawer`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Input`, `Textarea`, `Kbd` (required)
- I. Delete confirmation — `ConfirmDialog` (required)
- J. Detail facts — `KeyValueList`, `StatusIndicator`, `TableCellLink` (required)
- K. Revoked certificates — `Subheader`, `CopyText` (required)
- L. Danger zone — `SettingsGroup`, `SettingsRow`, `Item` (required)

What each part takes: [view-revocation-lists/api.md](view-revocation-lists/api.md#building-blocks).

## Data

The block takes its records through props and emits every action; it calls no API. `RevocationList`, `RevocationListDetail`, `RevokedCertificate`, `RevocationListValues` and `ViewRevocationListsProps` are exported from `view-revocation-lists.vue`; `sample.ts` holds the sample lists, the detail of `devices-crl`, a real PEM for the drawer and the fixed clock `sampleReferenceTime` the sample statuses are computed against. Status is never a field of the record: the page computes it from `nextUpdate` and `now`. The relative times of the tables (Next update, Revoked) read the same clock through a `ConfigProvider` with that `now`, so a row never reads Current beside a next update in the past.

Prop: `revocationLists`, `loading`, `error`, `defaultText`, `now`, `saving`, `saveError`, `deleting`, `deleteError`, `defaultPem`, `fetch`, `labels`.

Model: `v-model:createOpen`, `v-model:replaceKey`.

Event: `create`, `replace`, `delete`, `refresh`, `retry`, `row-action`.

The detail part takes `list`, `loading`, `error`, `now`, `saving`, `saveError`, `deleting`, `deleteError` and `defaultPem`, the models `replaceOpen` and `deleteOpen`, and emits `replace`, `delete`, `download` and `retry`. Parse a PEM in the app the same way with `parsePemRevocationList` from `@aziontech/ui/utils/pem`, which the drawer uses.

Every prop, event and type, with the go-live code: [view-revocation-lists/api.md](view-revocation-lists/api.md#data).

## Live on API v6

In full on the API page: [view-revocation-lists/api.md](view-revocation-lists/api.md#live-on-api-v6).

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
- Error: the load failed; a danger `Alert` with Try again takes the table's place and the controls stay, disabled.
- NoMatch: `defaultText="vendors"`; the token stays and the table says No matching revocation lists with Clear filters.
- Create: the drawer open with a pasted PEM and its details read.
- CreateError: the drawer with `saveError` above the footer and the values kept.
- Replace: the drawer replacing `partners-crl`; it keeps the name, shows the new list's details, and refuses a list from another issuer or older than the current one.
- Detail: the page of `devices-crl`, expiring in five days, with the warning notice, the facts, the revoked certificates and the Danger zone.
- DetailExpired: the same list after its next update; Status reads Expired and the notice is danger.
- DetailLoading: the actions are disabled and the facts and the table show skeletons.
- DetailError: a danger `Alert` with Try again in place of the body.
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
- `Error` — The lists could not load: the heading and the disabled controls stay, and a danger Alert with Try again takes the table's place.
- `NoMatch` — A search that matches no list: the filter keeps its token and the table says No matching revocation lists with Clear filters.
- `Create` — The Create revocation list drawer with a pasted PEM: a Name field, the PEM with Upload file, and what the browser read from it (issuer, last and next update, CRL number, revoked count) before the list is sent.
- `CreateError` — The save failed: the drawer keeps the name and the PEM, and a danger Alert above the footer says why.
- `Replace` — Replace from a row menu: the drawer keeps the list's name, shows the new list's details and refuses one from another issuer or older than the current list.
- `Detail` — The detail page of a list that expires within seven days: the facts card with Expires in N days, a warning Alert with Replace list, the revoked certificates table and the Danger zone.
- `DetailExpired` — The same list after its next update has passed: Status reads Expired and a danger Alert says certificates revoked since then are still accepted.
- `DetailLoading` — The detail page while the list loads: the heading actions are disabled and the facts and table show their skeletons.
- `DetailError` — The list could not load: a danger Alert with Try again takes the page body.
- `DetailDelete` — Delete from the Danger zone: the ConfirmDialog names the workloads still using the list and asks for its name before Delete.

Each variant is the same screen in another state: `get_block("view/view-revocation-lists", { variant })`, or the file under `blocks/view/view-revocation-lists/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-revocation-lists`, or read every file on [view-revocation-lists/code.md](view-revocation-lists/code.md).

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
