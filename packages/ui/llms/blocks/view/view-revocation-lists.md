# ViewRevocationLists (`view/view-revocation-lists`)

> The certificate revocation lists of an account and the page of one list: what each one revokes, when it expires and which workloads use it. Use it where mutual TLS checks client certificates. For sets of IP addresses, ASNs or countries, use `view/view-network-lists`.

- Surface: app
- Source: `blocks/view/view-revocation-lists/view-revocation-lists.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-revocation-lists")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Textarea](../../components/textarea.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-file-picker`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`, `utils/pem`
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
| `eventsHref` | `(list) => string` | Builds the Events page filtered to a revocation list over the last 15 minutes; adds View in Events to its … menu. Left out, the item is hidden. |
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

### When a value is missing

| Block field | When there is none |
| --- | --- |
| `issuer`, `lastUpdate`, `nextUpdate`, `revokedCount`, `number`, `revoked` | read them from the stored PEM with `parsePemRevocationList`; the columns stay |
| `usedBy` | compute it from the workloads whose mutual TLS names the list; the column and the consequence sentence stay |

`create` and `replace` carry the PEM; the issuer, the dates and the count come from the file, so they need no upload. Build the file of `row-action` Download and of `download` from the PEM the app keeps. The drawer checks the name only against the rows it has loaded, and the issuer by its common name: the server must still refuse a duplicate name and verify the full issuer and signature. In server mode the Status filter is left out and the Status cell is computed from `nextUpdate` on each render.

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

- Default: `revocationLists` with one list of each status; the filter, sort, pages, Refresh, Download CSV and preferences work, and Create, Replace and Delete (after the confirmation) emit; the preview then adds, updates or removes the row.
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
- The detail page that could not load: `error`; a danger `Alert` with Try again in place of the body.
- The detail page of a list that is gone: no `list`; the heading reads Revocation list and the body says Revocation list not found.
- Delete from the Danger zone: `v-model:delete-open` opens the same confirmation as the row menu, which names the workloads still using the list and asks for its name.

## Related

- `create/create-drawer`: its `Certificate` state adds the server and trusted CA certificates these lists go with.
- `edit/edit-resource`: the workload settings where mutual TLS chooses its trusted CA.
- `view/view-table`: the list shape this page follows.
- `edit/edit-delete-dialog`: the confirmation behind Delete.
- `@aziontech/ui/utils/pem`: the parser the drawer uses, for the app's own checks.

## Variants

- `Default` — primary (the files below)
- `Empty` — Use when the account has no list: pass `[]`. The empty state holds the one Create.
- `Loading` — Use while the first request runs: pass `loading` with no rows.
- `Error` — Use when the lists could not load: pass the message in `error`, and answer `retry`. The detail part takes the same `error`.
- `NoMatch` — Use to check a filter that hides every row: Clear filters brings the rows back.
- `Create` — Use to add a list: the browser reads the pasted or uploaded file and shows what it found before sending it.
- `CreateError` — Use when the save failed: pass the reason in `saveError`. The name and the file stay.
- `Replace` — Use to update a list with the issuer's newer one: it refuses another issuer or an older list.
- `Detail` — Use for the page of one list: pass it in `list` to the detail part. This one expires within seven days.
- `DetailExpired` — Use to check a list whose next update has passed: an alert says revoked certificates are still accepted.
- `DetailLoading` — Use while one list loads: pass `loading` to the detail part.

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
