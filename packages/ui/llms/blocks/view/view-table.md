# ViewTable (`view/view-table`)

> The canonical first-level list page: a medium page heading with the resource name and its one-line description, the outlined medium Documentation action (when `docsHref` is set) and a primary medium Create resource at the same height (on a phone they stack below the copy, each at full width), then the controls row and the resource table, laid out with the console page column and section rhythm. The whole list runs on `useCollection` in client mode: the `CollectionControls` row, whose filter grows to fill it, turns Name, Author, Status, Domain or free text into removable tokens (Match all or Match any, Clear filters, the match count), the sortable headers sort, the footer pages, and the filter, the sort and the page live in the URL so a filtered list can be shared. Beside the filter sit Refresh (the table’s loading state), Download CSV (every matching row; the loaded page in server mode), the Columns menu (checkbox items grouped under General, Settings and Activity; Name always shows) and View settings (density, column lines, row stripes, wrap lines, resizable and movable columns, Reset columns), each applied at once and saved in localStorage; the page size sits in the pagination footer. Any resource index takes this shape with its own columns and properties: the block is generic over its row (an `id` and a `name`; status, owner, last modified and domains show only when the rows carry them), and `title`, `description`, `noun` (a noun object, or a string with `plural`), `basePath` (row and Create hrefs), `hrefFor`, `columns` and `properties` replace the resource copy and the default columns; `docsHref` shows Documentation, and the `#first-use` slot takes `state/state-first-use` for a collection that has never had an item. A 401 or 403 error shows a permission state and a 404 a not-found state, each in a flush Card; any other failure shows the danger Alert with Retry. The row menu's Delete opens a `ConfirmDialog` (the edit-delete-dialog pattern: a warning `Alert` and its typed confirmation phrase, the resource name). A filter that matches nothing shows a No matching resources `ListState` with Clear filters inside the table; when the account has no resources left, the page keeps its heading and the controls row, and the table, without its header and footer, gives way to a flush `Card` holding only a medium `EmptyState` (the resource glyph, then the primary Create resource, the page's only Create while the heading hides its own), so the list survives its last row being deleted. Laid out with the theme’s `layout-boundary`, `layout-column` and `layout-section-start` utilities carrying the inset, the measure and the vertical rhythm. Its page-level parts are `PageHeader`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-table/view-table.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-table")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [StatusIndicator](../../components/status-indicator.md), `TableCellActions`, `TableCellCategory`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), `use-collection`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`

## Asked as

list; list page; resource list; module list; index page; resources index; list with filters; workloads list; listagem; lista de recursos; página de listagem; resource table; data table; table; sortable table; paginated table; table with copy id; listing table; tabela de listagem; tabela; tabela de recursos; tabela paginada; list controls; filter bar; search and filter; table toolbar; filter chips; column visibility; filtros; barra de filtros; busca e filtro; table view; index table; visualização em tabela; property filter; filter tokens; collection preferences; columns menu; column groups; view settings; table preferences; saved preferences; filters in the url; shareable filters; use collection; filtro por propriedade; preferências da tabela; filtros na url; deployments list; deployment history; lista de deploys; histórico de deploys; server-side list; column cannot be filtered; filter not supported; export not available; download csv disabled; coluna sem filtro; exportação indisponível; columna sin filtro; exportación no disponible; lista paginada en el servidor; generic list page; first use; permission denied list; lista genérica

The first-level index of one resource type, in rows. The user lands here from the sidebar to find a resource among many, narrow the list by its attributes, compare records column by column, and act on one: open it, deploy it, clone it, delete it, or create a new one. One `useCollection` call holds the filter, the sort, the page and the saved preferences, so the page is one heading over one band: the controls row and the table it narrows.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- The module the sidebar routes to lists resources of one type that has no dedicated block (applications, workloads, domains).
- Users compare many records by the same few attributes (status, domain, owner, last change) and need to sort, filter and page through them.
- The filtered list must survive a reload or a shared link, and each person's page size and columns must survive the next visit.
- The list must survive its last row being deleted: the page keeps its heading and controls and the table gives way to an empty state.

## When not to use

- Resources people recognise by a few fields or a picture rather than compare column by column: use `view/view-card`.
- A list nested inside one resource (a tab of a details page): use the table inside `detail/detail-resource` or `detail/detail-dns-zone`, with `Add <Module>` instead of `Create`.
- People on the account: use `account/account-users`. Teams and their permissions: use `account/account-team-permissions`. API tokens: use `account/account-personal-tokens`. The audit log: use `account/account-activity-history`.
- Files and folders of a storage resource: use `view/view-file-browser`.
- Events or logs explored over time with a chart and a document pane: use `view/view-events-explorer`.
- A first-level module list whose source is empty (`status` is `empty`) and that has ways to start: use `state/state-first-use` in the table's place, whether the account never created one or deleted them all.
- Choosing one existing resource inside a form: use `create/create-resource-picker`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size carries the module name as the title and one sentence of purpose as the description. Its actions slot holds the outlined medium Documentation button, which opens `docsHref` in a new tab and shows only when the page passes one, and the primary `Create <object>` button at the same `size="medium"`, set apart by its colour, as `skills/azion-ui-lists` asks; everything on the controls row stays medium. On a phone the actions stack below the copy at full width. At first level this heading is the only place the module name appears; the breadcrumb starts at the second level.

### B. Property filter — `CollectionControls` (required)

The whole controls row (B to E) is one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, with `preferences-type="menus"`; it emits `refresh` and `download`. In server mode (`fetch`) without `exportAll` the page passes `download-scope="page"`, so Download says it writes the loaded page only; with `exportAll` it passes `filtered` and writes every match with `exportItems`. The page's `filterableKeys` goes to `filterable-keys`, so the row names what the API cannot filter.

One `PropertyFilter` bound with `v-bind="propertyFilterProps"` grows to fill the controls row. Typing suggests a property, then an operator, then a value, and each choice becomes a removable token (`Status = Live`); text typed without a property is a free-text token over the `filtering.fields` (name, ID, domain, owner, status). Enumerable columns (Status, Author) are properties with `options`; free-text columns people name (Name, Domain) are plain properties. Two tokens or more offer Match all or Match any; the row ends on Clear filters and the match count. Every change rewinds to the first page. It replaces the search field, the filter popover, the chip row and any row of `Select`s. While nothing matches, it takes `:show-clear="loading || propertyFilterProps.totalCount > 0"`, so its own Clear filters and "0 matches" give way to the no-match state, and the page offers one way back.

### C. Listing actions — `CollectionControls` (required)

Beside the filter, outlined medium `IconButton`s for Refresh (the button spins; the rows stay on screen, decision F12-P12-3) and Download CSV (every matching row across all pages, not only the visible page; disabled with its reason when nothing matches; in server mode, without `exportAll`, labelled Download this page as CSV), each named by a `Tooltip` and an `aria-label` with the same words. They act on the listing, never on one row.

### D. Columns menu — `CollectionControls` (required)

`CollectionControls` with `preferences-type="menus"` draws an outlined medium Columns button (the `az-columns-3` icon with its label from 40rem up, the icon alone below it, named Columns either way) that opens a `DropdownMenu` of checkbox items, one per column; each shows or hides its column at once and the menu stays open. `column-groups` lists the columns under General, Settings and Activity: `columnGroupsOf` in `lib/resource-table.ts` sorts the page's columns into them by key (name, ID, version, domain and the like in General; status and the timestamps in Activity; everything else in Settings), and a group with no column is left out. The Name and actions columns are `hideable: false`: Name shows checked and disabled with the reason Always shown, and the actions column is never listed. The menu writes the `columns` of the collection preferences, so `preferences.storageKey` saves the choice in localStorage per list, and `defaults.columns` hides the ID column until someone shows it.

### E. View settings — `CollectionControls` (required)

The last control of the row: an outlined medium View settings `IconButton` that opens a popover in two labelled sections. Appearance holds Density (Comfortable or Compact), Column lines, Row stripes and Wrap lines; Columns holds Resizable columns and Movable columns, then Reset columns, which clears the saved order, visibility and widths. Every setting is a collection preference and applies at once, with no Confirm; `tableProps` hands it to the table. All start off: the block sets `defaults: { resizableColumns: false }`, since a collection resizes by default. The page size stays in the pagination footer.

### F. Resource table — `Card`, `DataTable`, `DataTablePagination` (required)

`Card :padded="false"` around `DataTable :bordered="false"` bound with `v-bind="tableProps"`, which hands it one page of rows, the ordered and visible columns, the sort, density, wrap and stripes, while `<DataTablePagination v-bind="paginationProps" manual />` in its `pagination` slot is the pagination footer; the table renders and never filters or slices on its own. `sortable` makes Name, Status and Last modified sortable; `:loading` is set only while the table has no rows (a first load); a refresh keeps the rows and spins Refresh, as `skills/azion-ui-tables` asks. The Name column is `principal`; the actions column is `type: 'action'`. Status comes right after Name, so a phone shows the column people scan without scrolling. While the table is narrower than `--container-sm` (a phone), ID, Domains and Last modified hide (`narrow: false`), so Name, Status and the row menu fit whole and the frozen actions column never covers half a cell; from there up the table keeps its grid and scrolls sideways inside the card, as the console does. Do not set `stackable` on a resource index, whose rows are compared across columns.

### G. Cell presets — `TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellTime` (optional)

Every cell is a preset from `@aziontech/ui/table`, so the list reads like every other Azion UI list. Name is `TableCellLink` with `to` (`hrefFor(row)`, or `basePath/id`) and the page title as its `destination` (the tooltip says where it leads). ID is `TableCellId` (copy button named after the resource). The domain is `TableCellLink` with `href` (opens in a new tab, external mark, copy button) and the other domains as `more`: a `+N` `OverflowCount` whose popover counts them and searches once the list is long. Status is `TableCellStatus`. Last modified is `TableCellTime` on the `modifiedAt` timestamp: the author's avatar and a relative time that updates every minute, the absolute time in its tooltip.

### H. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`TableCellActions` (an ellipsis button named after the row, e.g. "Actions for resource-01") opens a menu: the everyday actions (Deploy, View details, Clone) in one group, Delete alone in the last group. The root's `select` event hands the option value and the row to the page; Delete opens the confirmation below.

### I. Delete confirmation — `ConfirmDialog`, `Alert` (required)

The `edit/edit-delete-dialog` contract, drawn by the part `parts/resource-delete-dialog.vue` (the delete flow lives in `composables/use-row-delete.ts`) and opened from the row menu without a trigger of its own: a `ConfirmDialog` titled `Delete <noun>` (`Delete resource`, `Delete WAF rule`), a warning `Alert` (`Once confirmed, this action can't be reversed.`), one sentence of consequence that names the noun (and its domains when the rows carry them), and the typed confirmation `ConfirmDialog` draws from `confirmation-phrase` (`Type <name> to confirm.`, exact and case-sensitive). The danger `Delete <noun>` enables only when the typed text matches the row's name; confirming emits `delete` and the dialog stays open while the app's request runs (`deleting` spins Delete and locks the dialog). It closes when `deleting` ends with no `deleteError`, and the row leaves when the app passes `resources` without it; never drop the row before the API answers. A refusal (in use, no permission, a server error) comes back as `deleteError`, a danger `Alert` in place of the warning, with the dialog still open and the row still listed. The typed text resets each time the dialog opens.

### J. No matching resources — `ListState`, `Button` (required)

When `status` is `no-match`, the table's `#empty` slot holds a medium `ListState` (`filtered` from `filtersActive`) with "No matching resources", one sentence, and a secondary small Clear filters `Button` bound to `clearFilters` in its `no-match-actions` slot. The heading, the filter tokens and the table header stay, so the user can see and undo what hid the rows.

### K. Failed and empty listing — `Alert`, `Card`, `EmptyState`, `Button` (required)

When the load fails, `parts/table-view-error.vue` takes the table's place and the heading and the controls row stay. A 401 or 403 (`error` as a `ResourceError` with that status) shows a flush `Card` with a medium `EmptyState`, the lock glyph and "You don't have access to <plural>"; a 404 shows the same card with "<title> not found". Any other failure shows a danger `Alert` with the message (and the request ID when the error carries one) and a Retry action that emits `retry` and, in server mode, calls the collection's `refresh`.

A collection that has never had an item (`firstUse`, or an empty list with no filter when it is left out) renders the `#first-use` slot in place of the table: put `state/state-first-use` there. Left empty, the page falls back to the empty card below.

When `status` is `empty` on a list that renders no `state/state-first-use` (a list tab inside a resource, a settings list, a module with one way to create), the table and its header and footer give way to a flush `Card :padded="false"` holding only a medium `EmptyState`: the resource glyph, one sentence, then the primary medium `Create <object>` with the heading's label (`parts/table-view-empty.vue`). The empty state owns the call to action, so the heading hides its own Create while the list is empty and keeps only Documentation: one Create and one Documentation on the page, never two of each.

## Data

The block takes its records through props, or a `fetch` function in server mode, and emits every action; it calls no API of its own. `TableViewRow`, `TableViewResource`, `TableViewNoun`, `TableViewLabels` and `TableViewProps` are exported from `view-table.vue`, and `sample.ts` holds the sample rows the block renders when `resources` is left out (and never while `loading` or `error` is set). With the sample (no `resources`), a confirmed delete drops the sample row itself so the preview works; with `resources`, the row stays until the app passes the list without it. The filter row (the `PropertyFilter`, Refresh, Download CSV, the Columns menu and View settings) is the public `CollectionControls` component, and the row menu is `parts/resource-row-actions.vue` (`ViewTableRowActionsProps`), so a shared engine that renders many resources on this page passes each its own label and menu; the Deployments state is `parts/deployments-page.vue`, which renders `parts/deployments-table.vue` with the columns, properties and statuses of `lib/deployments.ts` and the sample runs `sampleDeployments` of `sample.ts`. `DeploymentsPage` takes the same contract: `deployments`, `loading`, `error` (the danger `Alert` with Retry), `promoting` and `promoteError` (the Promote dialog spins, shows the refusal, and closes when `promoting` ends with no error), and emits `refresh`, `retry`, `open`, `redeploy` and `promote` with the DOM event first and the run second; it queues, promotes and navigates nothing itself. Its status labels and the reasons Promote to production is unavailable (`disabledReason`) come from the copy catalog. The Deployments variant plays the app: it answers Refresh, Redeploy and Promote from the sample runs in memory and says so in a toast.

| Prop             | Type                                    | What it does                                                                                                                                                                                                              |
| ---------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resources`      | `TRow[]`                                | The rows, any type with an `id` and a `name`; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none.                                                                          |
| `title`          | `string`                                | The page title, also the Name link's destination and the not-found title; empty, the catalog's `title`.                                                                                                                   |
| `description`    | `string`                                | The line under the title; empty, the catalog's `description`.                                                                                                                                                             |
| `noun`           | `TableViewNoun \| string`               | What a row is called, used as written in Create, the filter, the empty states and the delete dialog: a noun object (`{ singular: 'WAF rule', plural: 'WAF rules' }`) or the singular as a string (`noun="DNS zone"`).     |
| `plural`         | `string`                                | The plural of `noun`; left out, the noun object's plural, or the string plus `s` (`certificate` gives `certificates`).                                                                                                    |
| `basePath`       | `string`                                | Create links to `basePath/create` and a row to `basePath/id`; default `/resources`.                                                                                                                                       |
| `hrefFor`        | `(row) => string`                       | The page a row's name links to, in place of `basePath/id`.                                                                                                                                                                |
| `firstUse`       | `boolean`                               | The collection has never had an item: the `#first-use` slot replaces the table.                                                                                                                                           |
| `docsHref`       | `string`                                | The Documentation link; empty hides it.                                                                                                                                                                                   |
| `columns`        | `TableColumn[]`                         | The columns; left out, Name, ID and actions, plus Status, Domains and Last modified when the rows carry them.                                                                                                             |
| `properties`     | `FilteringProperty[]`                   | The filter properties; left out, Name plus Author, Status and Domain when the rows carry them.                                                                                                                            |
| `loading`        | `boolean`                               | A request is in flight. With no rows it is the first load (the controls disable, the table shows skeleton rows); with rows it is a refresh.                                                                               |
| `error`          | `string \| ResourceError`               | Why the load failed: a 401 or 403 shows the permission state, a 404 the not-found state, anything else the danger `Alert` with Retry.                                                                                     |
| `defaultText`    | `string`                                | Search text the filter starts with, shown as a free-text token.                                                                                                                                                           |
| `deleting`       | `boolean`                               | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes.                                                                                           |
| `deleteError`    | `string`                                | Why the delete was refused, shown in a danger `Alert` in place of the warning; the dialog stays open and the row stays.                                                                                                   |
| `fetch`          | `(params) => Promise<{ items, total }>` | Server mode, in place of `resources`: `useCollection` calls it with the filter, the sort, the page and an abort signal; Refresh, Retry and a finished delete call it again, and a rejected promise shows the error alert. |
| `exportAll`      | `(params) => Promise<TRow[]>`           | Server mode: every matching row, for Download CSV; left out, Download writes the loaded page only.                                                                                                                        |
| `filterableKeys` | `string[]`                              | Server mode: the properties the endpoint filters; a note names the others.                                                                                                                                                |
| `labels`         | `TableViewLabels`                       | Copy that replaces the catalog defaults, key by key.                                                                                                                                                                      |

| Event        | Payload                        | When                                                                                                                         |
| ------------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `create`     | `(event)`                      | Create resource, in the heading or the empty card.                                                                           |
| `refresh`    | `(event)`                      | Refresh.                                                                                                                     |
| `retry`      | `(event)`                      | Retry in the error alert.                                                                                                    |
| `row-action` | `(event, { value, resource })` | Deploy, View details or Clone in the row menu.                                                                               |
| `delete`     | `(event, resource)`            | The delete dialog was confirmed: run the request, drive `deleting` and `deleteError`, then pass `resources` without the row. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import ViewTable, { type TableViewResource } from './view-table.vue'

  const { data, pending, error, refresh } = useResources()
  const { run: removeResource, pending: deleting, error: deleteError } = useDeleteResource()
  const loadError = "Couldn't load the resources. Check your connection and retry."

  const onDelete = async (_event: Event, resource: TableViewResource) => {
    await removeResource(resource.id)
    if (!deleteError.value) await refresh()
  }
</script>

<template>
  <ViewTable
    :resources="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    :deleting="deleting"
    :delete-error="deleteError?.message ?? ''"
    @refresh="refresh"
    @retry="refresh"
    @delete="onDelete"
  />
</template>
```

Then delete `sampleResources` and its import (keep `sample.ts` only if you copied the Deployments state, which reads `sampleDeployments` from it). A list too large for the browser passes `fetch` instead of `resources` (the Server state): the server pages, filters and sorts, offers in the filter only what it applies, and the page keeps every state. A console with many resources builds each one's `fetch`, noun, columns and copy from one `ResourceDefinition` (`@aziontech/ui/utils/resource-definition`), written by a person per resource.

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review
(156 paths); a path written as not pinned yet waits on the roadmap item "pin the API v6 contract".
What the API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

Every v6 list is paged on the server, so a live index binds the table through `useCollection` in
server mode (`fetch`), which sends the filter, the sort and the page and renders the page it gets
back. The block keeps its filter row, its sort and its pagination footer; only where they run moves.

| Prop / event | API v6 (per the review)                                        | Method                        |
| ------------ | -------------------------------------------------------------- | ----------------------------- |
| `resources`  | the resource's list endpoint, one page per request             | `GET`, path not pinned yet    |
| `refresh`    | the same page again                                            | `GET`                         |
| `retry`      | the same page again                                            | `GET`                         |
| `delete`     | the resource's item endpoint                                   | `DELETE`, path not pinned yet |
| `row-action` | Deploy and Clone: not pinned yet; View details opens the route | none for View details         |
| `create`     | opens the create route                                         | none                          |

| Block field         | v6 field (per the review)                      | When v6 has no such field                                                    |
| ------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------- |
| `id`                | `id`                                           | always present                                                               |
| `name`              | `name`                                         | always present                                                               |
| `owner`             | `last_editor`, where the resource carries it   | the cell renders empty; the Last modified time still reads                   |
| `modifiedAt`        | `last_modified`, where the resource carries it | drop the Last modified column from the copied `columns`                      |
| `domain`, `domains` | no field on the application record             | drop the Domains column from the copied `columns`; never show a guessed host |
| `status`            | not named by the review                        | drop the Status column and its filter property until the contract names one  |

Reduced states the page handles:

- **A column the list cannot filter or sort.** Search exists on 26 of 56 v6 lists and ordering on
  21, with no OR between filters. Pass `filterableKeys`: the filter offers only those properties and a
  note under the controls names the rest; their columns stay. Set `sortable` only where the
  endpoint orders, and free text only where it has `search`. Never filter one page in the browser and call it a result.
- **Download CSV in server mode.** Pass `exportAll`, which walks every page of the query. Without
  it, the button reads Download this page as CSV and writes the loaded page only.
- **A reference by id with no name.** Most v6 references carry only an id (`id__in` exists on 2
  list endpoints), so resolve the names with `useReferenceLabels`: it batches the ids on the page
  into one lookup, shows the id while it runs, and tells an id that does not exist
  (`Unknown <noun> (ID n)`) from a lookup that failed (`Name unavailable (ID n)`), never Unknown for
  a lookup that has not run. The Environment column is a `TableCellCategory`.

## Do

- Run the whole list on one `useCollection` call and bind its props with `v-bind`; let it own the filter, sort, page and preferences.
- Keep the controls row and the table in one band at the group gap; the heading sits one section step above.
- Set `url: true` so the tokens, the sort and the page live in the query string and a filtered list can be shared or reloaded.
- Give the list a `storageKey` of its own and lock the column that names the row.
- Keep the Columns menu and View settings the last controls of the row (`preferences-type="menus"`), the columns grouped under General, Settings and Activity, and every control on the row medium.
- Branch on `status`: `loading` shows the table's skeleton rows, `error` swaps the table for a danger `Alert` with Retry, `empty` swaps it for the empty listing, `no-match` fills the table's `#empty` slot with Clear filters.
- Give every icon-only control a `Tooltip` and an `aria-label` with the same words.
- Put Delete last in the row menu, in its own group, and always behind the confirmation dialog.

## Don't

- Don't add a search `Input`, a filter popover, a chip row or a row of `Select`s beside the `PropertyFilter`; one control narrows the list.
- Don't filter, sort or page rows in a `computed` outside the collection, or pass `:data`, a non-manual `DataTablePagination` or a `TableSearch` `v-model` by hand beside `tableProps`; page with `<DataTablePagination v-bind="paginationProps" manual />` in the `pagination` slot.
- Don't build a columns popover of `Switch`es or open the Preferences dialog here; column visibility belongs to the Columns menu and the table settings to View settings.
- Don't wrap a bordered table in a padded card, or let the page scroll sideways for a wide table.
- Don't add a second create button to the controls row.
- Don't show the state-first-use screen when filters hide every row, or Clear filters when the source has none.
- Don't replace the heading and controls with a full-page empty state when the rows run out; only the table area changes.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/table-copy.ts`; pass `labels` with any key to replace it; a string that holds the noun or a count is a function (`{ create: (noun) => `Criar ${noun.singular}` }`).
- **Title:** the module name as the sidebar shows it, e.g. "Resources". Description: one sentence with a period, e.g. "View and manage your resources."
- **Create action:** `Create <object>` in sentence case, e.g. "Create resource"; never "New" or a bare noun. The empty state repeats the same label.
- **Filter:** placeholder and `aria-label` name what is filtered, e.g. "Filter resources".
- **Properties:** the column header's words, e.g. "Name", "Author", "Status", "Domain".
- **Icon buttons:** a verb or noun in sentence case, e.g. "Refresh", "Download CSV", "View settings", "Row actions". The Columns menu is "Columns" and its groups "General", "Settings" and "Activity"; a list with one group reads "Toggle columns" (the catalog default of `CollectionControls`).
- **Column headers:** one or two words without punctuation, e.g. "Name", "Status", "ID", "Domains", "Last modified".
- **No match:** "No matching resources", then "No resource matches these filters.", and the action "Clear filters".
- **Empty:** title states the fact, e.g. "No resources yet"; description is one sentence with what to do, e.g. "Create a resource to start serving traffic on your domains."
- **Copy buttons:** name what they copy, e.g. "Copy resource ID", "Copy domain name".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns the one `main` landmark; the `PageHeader` title is the page's only `h1`.
- The `PropertyFilter` has an `aria-label` that matches its placeholder; each token's remove button names the token, and the match count is announced after each change.
- Every icon-only button has an `aria-label`; decorative icons carry `aria-hidden="true"`.
- Focus order follows reading order: heading actions, filter, Refresh, Download CSV, Columns, View settings, table, pagination.
- The delete dialog traps focus, is named by its title and labels its input by the prompt.
- The Columns menu moves with the arrow keys and toggles a column with Enter or Space; it and the View settings popover close on Esc and return focus to their trigger.
- Sorting is announced by the table header; the row menu is reachable by keyboard and closes back to its trigger.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- The rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, Enter opens the focused row as View details does (a click on the row itself does nothing; the name link opens it), and Delete or Backspace opens the delete dialog for it. After a delete, focus lands on the next row (the previous one when the last row went).
- Links that open a new tab add "(opens in a new tab)" in visually hidden text; the `+N` popover names its count and the copy buttons name what they copy.

## States

- Default: resources exist; the table shows them with the property filter, refresh, export, the Columns menu, View settings, sorting and pagination wired, and filtering to nothing shows No matching resources with Clear filters.
- Empty: a list with no first-use screen, such as a list tab or a module with one way to create (`resources` is `[]`); `useCollection` reports `empty`, the heading and controls stay, and a flush card with Create resource and Documentation replaces the table.
- Loading: the first load (`loading` with no `resources`); the heading stays, the filter, Download CSV, Columns and View settings are disabled, Refresh spins and the table shows its skeleton rows.
- Error: the resources could not load (`error` is set); the heading and the disabled controls stay, and a danger `Alert` with the message and Retry takes the table's place. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences (here Columns and View settings) are disabled; Refresh stays live.
- Deployments: the deployments list with Version (Current tag; the version never truncates, the tag wraps under it when the column is narrow), Status with a spinner while Building and the run's duration, the project link, the environment as a `TableCellCategory` and the author with the time; a row click opens the deployment, the row menu holds View details, Redeploy (queues a new run, with a toast) and Promote to production (asks first), and Refresh, no match and empty behave as in Default and Empty.
- Server: the same page fed by `fetch` and `exportAll` (here in-memory answers over the sample records, `lib/sample-fetch.ts`); the table shows the server's page and total, Refresh, Retry and a finished delete fetch again, and Download CSV writes every matching resource.
- NoExport: server mode with no `exportAll`; the button reads Download this page as CSV.
- NoDomainFilter: server mode with `filterableKeys`; Domain leaves the filter and the note names what can filter.
- NoMatch: `defaultText="kubernetes"`, a search that matches no resource; the heading and the toolbar stay and the table's empty slot says No matching resources with Clear filters.

## Related

- `view/view-card`: the same collection, rendered as selectable cards.
- `create/create-page`: where the Create action leads for a short form.
- `create/create-drawer`: create without leaving the list when the form is three fields or fewer.
- `detail/detail-resource`: where a row name leads; its Deployments tab renders the Deployments table without the page heading.
- `edit/edit-delete-dialog`: the dialog behind the row menu's Delete.
- `state/state-first-use`: the module before its first resource.
- `DataTable` and `useCollection`: the table this page wraps and the state behind it; see `skills/azion-ui-tables` and `skills/azion-ui-lists`.

## Variants

- `Default` — primary (the files below)
- `Empty` — Every resource deleted on an account that is not new: `useCollection` reports `empty` (not `no-match`), so the page keeps its heading and controls, and the table, without its header or footer, gives way to a flush Card that holds only a medium EmptyState led by the resource glyph, with the primary Create resource; the heading hides its own Create and keeps Documentation, so neither action appears twice.
- `Loading` — The first load: the heading stays, the PropertyFilter, Download CSV, Columns and View settings are disabled, Refresh spins and the table shows its skeleton rows under the column header.
- `Error` — The resources could not load: the heading and the disabled controls row stay, and a danger Alert with Retry takes the table's place, as the primary does when `useCollection` reports `error`.
- `NoMatch` — A search that matches no resource: the filter keeps the token, the toolbar stays, and the table's empty slot says No matching resources with Clear filters.
- `Deployments` — The deployments list, the same page with its own columns: a PropertyFilter over Version, Status, Project, Environment and Author with Refresh, Download CSV, the grouped Columns menu and View settings; Version with a Current `Tag`, a hidden ID, Status as a `StatusIndicator` (a spinner while Building) with the run's duration, the project as a `TableCellLink`, the environment as a neutral `Tag` and the author avatar with the relative time. Clicking a row opens the deployment; its menu holds View details, Redeploy and Promote to production (disabled, with its reason, unless the run is Ready and not already in Production). The part emits `refresh`, `retry`, `open`, `redeploy` and `promote` and takes `deployments`, `loading`, `error`, `promoting` and `promoteError`; the variant plays the app: Redeploy queues a new run at the top and says so in a toast, and Promote to production asks in a `ConfirmDialog`, spins, then makes the run the Current production deployment of its project. Refresh shows the table's loading state, a failed load shows the danger Alert with Retry, a filter with no match shows No matching deployments, and an account with no deployments shows the flush empty card. The detail-resource Deployments tabs reuse this table without the page heading.
- `Server` — The same page in server mode: the app passes `fetch` in place of `resources` and `exportAll` for Download CSV, so `useCollection` asks for one page at a time with the filter, the sort and the page, the table counts the server's total, Refresh and Retry call the fetch again and a finished delete reloads the page, Download CSV writes every matching resource; a rejected fetch shows the danger Alert with Retry. The variant answers from the sample records in memory; a console passes its API call.
- `NoExport` — Server mode with no `exportAll`: the download button says Download this page as CSV and writes only the loaded page, so it never passes one page off as the whole list.
- `NoDomainFilter` — Server mode with `filterableKeys` Name, Author and Status: Domain leaves the filter, its column stays, and a muted line under the controls says filtering by Domain is not available.

Each variant is the same screen in another state: `get_block("view/view-table", { variant })`, or the file under `blocks/view/view-table/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-table`.

- `blocks/view/view-table/view-table.vue` (`Default`)
- `blocks/view/view-table/composables/use-row-delete.ts`
- `blocks/view/view-table/lib/deployments.ts`
- `blocks/view/view-table/lib/resource-table.ts`
- `blocks/view/view-table/lib/sample-fetch.ts`
- `blocks/view/view-table/lib/table-copy.ts`
- `blocks/view/view-table/parts/deployments-page.vue`
- `blocks/view/view-table/parts/deployments-table.vue`
- `blocks/view/view-table/parts/resource-delete-dialog.vue`
- `blocks/view/view-table/parts/resource-row-actions.vue`
- `blocks/view/view-table/parts/table-view-empty.vue`
- `blocks/view/view-table/parts/table-view-error.vue`
- `blocks/view/view-table/sample.ts`
