# ViewNetworkLists (`view/view-network-lists`)

> The Network Lists page of the console and the page of one list: the IP addresses, ASNs or countries that firewall rules match. Use it for that product or for any short list of named sets of values. For lists of certificates that expire, use `view/view-revocation-lists`.

- Surface: app
- Source: `blocks/view/view-network-lists/view-network-lists.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-network-lists")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DropdownMenu](../../components/dropdown-menu.md), `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [IconButton](../../components/icon-button.md), [Item](../../components/item.md), [KeyValueList](../../components/key-value-list.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Table](../../components/table.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`

## Asked as

network lists; network list; ip list; ip allowlist; ip blocklist; asn list; country list; geo blocking list; firewall lists; listas de rede; lista de rede; lista de ips; lista de países; listas de red; lista de red; lista de países bloqueados

The network lists an account keeps for its firewall rules, and the page of one list. A list holds IP addresses and CIDR ranges, autonomous system numbers or country codes, and a rule allows or blocks the traffic that matches it, so the person here has two jobs: find the list a rule uses and check what it holds. The list page answers the first with a filterable table that shows each list's type, status and entries at a glance; the detail page answers the second with every entry in its own table.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. The detail page is the part `parts/network-list-detail.vue`, rendered at `/network-lists/:id`.

## When to use

- The Network Lists module the sidebar routes to, under Secure.
- A page that shows one network list: its type, its status, who changed it last and every entry it holds.

## When not to use

- Creating a network list with its entries: use the `NetworkList` state of `edit/edit-variables`, the drawer with the type toggle and the entries editor.
- Firewall rules that use a list: use `view/view-rule-list` and `edit/edit-rule-builder`.
- Certificate revocation lists for mutual TLS: use `view/view-revocation-lists`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size: "Network Lists" and one sentence that says what a list is for. Its actions are the outlined medium Documentation (a new tab) and the primary medium Create network list. While the account has no list, the heading hides Create and the empty card owns it. On the detail page the title is the list's name and the description says its type and how many entries it holds.

### B. Listing controls — `CollectionControls` (required)

One `CollectionControls` bound to the `propertyFilterProps` and `preferencesProps` of `useCollection`: a filter over Name, Type, Status and Last editor, Refresh, Download CSV and the preferences. The filter, Download CSV and the preferences disable while the first load runs or the load failed; Refresh stays live.

### C. Failed load — `Alert` (required)

When `error` is set, a danger `Alert` with the message and Try again takes the table's place; the heading and the disabled controls stay. On the detail page it takes the page body.

### D. Empty listing — `Card`, `EmptyState` (required)

`parts/network-lists-empty.vue`, for no list at all: a flush `Card` holding a medium `EmptyState` with the network lists glyph, "No network lists yet", one sentence on what a list does and the primary Create network list.

### E. Lists table — `DataTable`, `DataTablePagination`, `ListState` (required)

`DataTable :bordered="false"` inside a flush `Card`, bound with `v-bind="tableProps"` from one `useCollection` call that holds the filter, the sort (Last modified, newest first), the page and the saved preferences (`storageKey: 'network-lists-table'`). Columns: Name (principal), Status, ID, Type, Entries and Last modified. `<DataTablePagination v-bind="paginationProps" manual />` is the footer, and a no-match `ListState` with Clear filters fills the table when the filter matches nothing.

### F. Cell presets — `TableCellLink`, `TableCellStatus`, `TableCellId`, `TableCellTags`, `TableCellTime` (required)

Name is `TableCellLink` to the list's page. Status is `TableCellStatus`: Active is success, Inactive is neutral. ID is `TableCellId` with a copy button named "Copy network list ID". Entries is `TableCellTags`, its overflow counted in addresses, ASNs or countries. Last modified is `TableCellTime` with the author.

### G. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`parts/network-list-row-actions.vue`: an ellipsis `TableCellActions` named after the row, with View details, Clone and, with `eventsHref`, View in Events in one group and Delete alone in the last. Delete opens the confirmation; the others reach the app as `row-action`. Enter on a focused row is View details, and Delete or Backspace is Delete.

### H. Delete confirmation — `ConfirmDialog` (required)

`parts/delete-network-list-dialog.vue`, the `edit/edit-delete-dialog` contract on a medium `ConfirmDialog`: a warning `Alert`, one sentence of consequence, and the list's name as the typed confirmation phrase. Delete spins while `deleting`; the dialog closes when it ends with no `deleteError`, and a refusal shows in a danger `Alert` with the dialog still open.

### I. Detail facts — `KeyValueList`, `StatusIndicator` (required)

On the detail page, a `Card` with a two-column `KeyValueList`: Type, Status as a `StatusIndicator`, ID in monospace and Last modified as a relative time with its author.

### J. Entries — `Subheader`, `Table` (required)

Under a `Subheader`, a bordered `Table` with one row per entry in monospace, in the order the list keeps them.

### K. Danger zone — `SettingsGroup`, `SettingsRow`, `Item` (required)

The last band of the detail page: a "Danger zone" `SettingsGroup` with one `SettingsRow` that explains what deleting does and a danger Delete network list button that opens the same confirmation.

## Data

`networkLists` takes `NetworkList` records (`id`, `name`, `type`, `entries`, `active`, `modifiedAt`, `modifiedBy`); left out, the page says No network lists yet. The block only emits; the app removes the row and ends `deleting`, which closes the dialog. `sample.ts` holds the lists the preview and the variants pass. The detail part takes one record as `list` and emits `delete` and `retry`. With no `list` and nothing loading or failed, it says Network list not found. It reads `loading`, `error`, `deleting` and `deleteError` as the page does.

| Prop | Type | What it does |
| --- | --- | --- |
| `networkLists` | `NetworkList[]` | The lists; filtered, sorted and paged in the browser. Left out, the list is empty. |
| `loading` | `boolean` | A request is in flight: with no rows it is the first load, with rows a refresh. |
| `error` | `string` | Why the lists could not load; a danger alert with Try again replaces the table. |
| `defaultText` | `string` | Search text the filter starts with, shown as a free-text token. |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in the dialog in place of the warning. |
| `createDisabledReason` | `string` | Why creating a list is unavailable; set, Create network list stays focusable, disabled, with this text as its reason. |
| `eventsHref` | `(list) => string` | Builds the Events page filtered to a network list over the last 15 minutes; adds View in Events to its … menu. Left out, the item is hidden. |
| `labels` | `ViewNetworkListsLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event)` | Create network list, in the heading or the empty state. |
| `delete` | `(event, list)` | The delete dialog was confirmed. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the alert of a failed load. |
| `row-action` | `(event, { value, list })` | An entry of the row menu (`view` or `duplicate`). |

## Do

- Show the type and the entries in the row, so a person finds the list a rule uses without opening each one.
- Count the overflow of entries in the list's own noun: addresses, ASNs or countries.
- Ask for the list's name before Delete, and keep the row until the API answers.

## Don't

- Don't mix types in one list; a list holds addresses, ASNs or countries.
- Don't draw a spinner or a "no results" string by hand; the table and the `EmptyState` own those states.
- Don't link a list by its name; the link carries its ID.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/network-lists-copy.ts`; pass `labels` with any key (`{ createNetworkList: 'Criar lista' }`) to replace it.
- **Title:** "Network Lists", the product name. Description: "Lists of IP addresses, ASNs or countries that firewall rules allow or block."
- **Actions:** "Create network list", "View details", "Clone", "Delete network list".
- **Types and statuses:** "IP/CIDR", "ASN", "Countries"; "Active", "Inactive".
- **Empty:** "No network lists yet"; no match "No matching network lists".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns the one `main`; the `PageHeader` title is the page's only `h1`.
- The filter has an `aria-label` that matches its placeholder; every icon-only button has an `aria-label` and a `Tooltip` with the same words.
- The rows are one tab stop with arrow keys; Enter opens the focused list and Delete opens its confirmation.
- The status is text, never colour alone: each `TableCellStatus` and `StatusIndicator` carries its word.
- The entries table is named "Entries of the network list".

## States

- Default: `networkLists` with lists of every type; the filter, sort, pages, Refresh, Download CSV and preferences work, and Delete emits after the confirmation; the preview then removes the row.
- Empty: `networkLists` is `[]`; the heading keeps Documentation and a flush card holds the empty state with Create network list.
- Loading: the first load; the controls are disabled, Refresh spins and the table shows skeleton rows.
- Error: the load failed; a danger `Alert` with Try again takes the table's place and the controls stay, disabled.
- NoMatch: `defaultText="partner gateway"`; the token stays and the table says No matching network lists with Clear filters.
- Detail: the page of Blocked scanners with its facts, its four entries and the Danger zone.
- DetailLoading: the facts and the entries show skeletons.
- DetailError: a danger `Alert` with Try again in place of the body.
- DetailNotFound: no `list`; the heading reads Network list and the body says Network list not found.

## Related

- `edit/edit-variables`: its `NetworkList` state is the drawer that creates a list.
- `view/view-rule-list`: the firewall rules that match on these lists.
- `view/view-revocation-lists`: the same list and detail shape for certificate revocation lists.
- `edit/edit-delete-dialog`: the confirmation behind Delete.

## Variants

- `Default` — primary (the files below)
- `Empty` — Use when the account has no list: pass `[]`. The empty state holds the one Create.
- `Loading` — Use while the first request runs: pass `loading` with no rows.
- `Error` — Use when the lists could not load: pass the message in `error`, and answer `retry`.
- `NoMatch` — Use to check a filter that hides every row: Clear filters brings the rows back.
- `Detail` — Use for the page of one list: pass it in `list` to the detail part.
- `DetailLoading` — Use while one list loads: pass `loading` to the detail part.
- `DetailError` — Use when one list could not load: pass the message in `error`, and answer `retry`.
- `DetailNotFound` — Use when the list was deleted or the link is wrong: pass no `list`, with nothing loading.

Each variant is the same screen in another state: `get_block("view/view-network-lists", { variant })`, or the file under `blocks/view/view-network-lists/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-network-lists`, or read every file on [view-network-lists/code.md](view-network-lists/code.md).

- `blocks/view/view-network-lists/view-network-lists.vue` (`Default`)
- `blocks/view/view-network-lists/lib/network-list-table.ts`
- `blocks/view/view-network-lists/lib/network-lists-copy.ts`
- `blocks/view/view-network-lists/parts/delete-network-list-dialog.vue`
- `blocks/view/view-network-lists/parts/network-list-detail.vue`
- `blocks/view/view-network-lists/parts/network-list-row-actions.vue`
- `blocks/view/view-network-lists/parts/network-lists-empty.vue`
- `blocks/view/view-network-lists/sample.ts`
