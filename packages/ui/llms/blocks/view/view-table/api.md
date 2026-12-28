# ViewTable API (`view/view-table`)

> The sections of [ViewTable](../view-table.md) this page holds in full: Asked as, Building blocks, Data, Copy, Variants.

On this page: [Asked as](#asked-as) · [Building blocks](#building-blocks) · [Data](#data) · [Copy](#copy) · [Variants](#variants)

## Asked as

list; list page; resource list; module list; index page; resources index; list with filters; workloads list; listagem; lista de recursos; página de listagem; resource table; data table; table; sortable table; paginated table; table with copy id; listing table; tabela de listagem; tabela; tabela de recursos; tabela paginada; list controls; filter bar; search and filter; table toolbar; filter chips; column visibility; filtros; barra de filtros; busca e filtro; table view; index table; visualização em tabela; property filter; filter tokens; collection preferences; columns menu; column groups; view settings; table preferences; saved preferences; filters in the url; shareable filters; use collection; filtro por propriedade; preferências da tabela; filtros na url; deployments list; deployment history; lista de deploys; histórico de deploys; server-side list; column cannot be filtered; filter not supported; export not available; download csv disabled; coluna sem filtro; exportação indisponível; columna sin filtro; exportación no disponible; lista paginada en el servidor; generic list page; first use; permission denied list; lista genérica

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size carries the module name as the title and one sentence of purpose as the description. Its actions slot holds the outlined medium Documentation button, which opens `docsHref` in a new tab and shows only when the page passes one, and the primary `Create <object>` button at the same `size="medium"`, set apart by its colour, as `skills/azion-ui-lists` asks; everything on the controls row stays medium. On a phone the actions stack below the copy at full width. At first level this heading is the only place the module name appears; the breadcrumb starts at the second level.

### B. Property filter — `CollectionControls` (required)

The whole controls row (B to E) is one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, with `preferences-type="menus"`; it emits `refresh` and `download`. In server mode (`fetch`) without `exportAll` the page passes `download-scope="page"`, so Download says it writes the loaded page only; with `exportAll` it passes `filtered` and writes every match with `exportItems`. The page's `filterableKeys` goes to `filterable-keys`, so the row names what the API cannot filter.

One `PropertyFilter` bound with `v-bind="propertyFilterProps"` grows to fill the controls row. Typing suggests a property, then an operator, then a value, and each choice becomes a removable token (`Status = Live`); text typed without a property is a free-text token over the `filtering.fields` (name, ID, domain, owner, status). Enumerable columns (Status, Author) are properties with `options`; free-text columns people name (Name, Domain) are plain properties. Two tokens or more offer Match all or Match any; the row ends on Clear filters and the match count. Every change rewinds to the first page. It replaces the search field, the filter popover, the chip row and any row of `Select`s. While nothing matches, it takes `:show-clear="loading || propertyFilterProps.totalCount > 0"`, so its own Clear filters and "0 matches" give way to the no-match state, and the page offers one way back.

### C. Listing actions — `CollectionControls` (required)

Beside the filter, outlined medium `IconButton`s for Refresh (the button spins; the rows stay on screen) and Download CSV (every matching row across all pages, not only the visible page; disabled with its reason when nothing matches; in server mode, without `exportAll`, labelled Download this page as CSV), each named by a `Tooltip` and an `aria-label` with the same words. They act on the listing, never on one row.

### D. Columns menu — `CollectionControls` (required)

`CollectionControls` with `preferences-type="menus"` draws an outlined medium Columns button (the `az-columns-3` icon with its label from 40rem up, the icon alone below it, named Columns either way) that opens a `DropdownMenu` of checkbox items, one per column; each shows or hides its column at once and the menu stays open. `column-groups` lists the columns under General, Settings and Activity: `columnGroupsOf` in `lib/resource-table.ts` sorts the page's columns into them by key (name, ID, version, domain and the like in General; status and the timestamps in Activity; everything else in Settings), and a group with no column is left out. The Name and actions columns are `hideable: false`: Name shows checked and disabled with the reason Always shown, and the actions column is never listed. The menu writes the `columns` of the collection preferences, so `preferences.storageKey` saves the choice in localStorage per list, and `defaults.columns` hides the ID column until someone shows it.

### E. View settings — `CollectionControls` (required)

The last control of the row: an outlined medium View settings `IconButton` that opens a popover in two labelled sections. Appearance holds Density (Comfortable or Compact), Column lines, Row stripes and Wrap lines; Columns holds Resizable columns and Movable columns, then Reset columns, which clears the saved order, visibility and widths. Every setting is a collection preference and applies at once, with no Confirm; `tableProps` hands it to the table. All start off: the block sets `defaults: { resizableColumns: false }`, since a collection resizes by default. The page size stays in the pagination footer.

### F. Resource table — `Card`, `DataTable`, `DataTableSkeleton`, `DataTablePagination` (required)

`Card :padded="false"` around `DataTable :bordered="false"` bound with `v-bind="tableProps"`, which hands it one page of rows, the ordered and visible columns, the sort, density, wrap and stripes, while `<DataTablePagination v-bind="paginationProps" manual />` in its `pagination` slot is the pagination footer; the table renders and never filters or slices on its own. `sortable` makes Name, Status and Last modified sortable; `:loading` is set only while the table has no rows (a first load); a refresh keeps the rows and spins Refresh, as `skills/azion-ui-tables` asks. The `loading` slot holds `<DataTableSkeleton :show-summary="false" />`, because the Name cell repeats no hidden column on a phone, so a loading row is as tall as a loaded one. The Name column is `principal`; the actions column is `type: 'action'`. Status comes right after Name, so a phone shows the column people scan without scrolling. While the table is narrower than `--container-sm` (a phone), ID, Domains and Last modified hide (`narrow: false`), so Name, Status and the row menu fit whole and the frozen actions column never covers half a cell; from there up the table keeps its grid and scrolls sideways inside the card, as the console does. Do not set `stackable` on a resource index, whose rows are compared across columns.

### G. Cell presets — `TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellTime` (optional)

Every cell is a preset from `@aziontech/ui/table`, so the list reads like every other Azion UI list. Name is `TableCellLink` with `to` (`hrefFor(row)`, or `basePath/id`) and the page title as its `destination` (the tooltip says where it leads). ID is `TableCellId` (copy button named after the resource). The domain is `TableCellLink` with `href` (opens in a new tab, external mark, copy button) and the other domains as `more`: a `+N` `OverflowCount` whose popover counts them and searches once the list is long. Status is `TableCellStatus`. Last modified is `TableCellTime` on the `modifiedAt` timestamp: the author's avatar and a relative time that updates every minute, the absolute time in its tooltip.

### H. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`TableCellActions` (an ellipsis button named after the row, e.g. "Actions for resource-01") opens a menu: the everyday actions (Deploy, View details, Clone) in one group, Delete alone in the last group. The root's `select` event hands the option value and the row to the page; Delete opens the confirmation below.

### I. Delete confirmation — `ConfirmDialog`, `Alert` (required)

The `edit/edit-delete-dialog` contract, drawn by the part `parts/resource-delete-dialog.vue` (the delete flow lives in `composables/use-row-delete.ts`) and opened from the row menu without a trigger of its own: a `ConfirmDialog` titled `Delete <noun>` (`Delete resource`, `Delete WAF rule`), a warning `Alert` (`Once confirmed, this action can't be reversed.`), one sentence of consequence that names the noun (and its domains when the rows carry them), and the typed confirmation `ConfirmDialog` draws from `confirmation-phrase` (`Type <name> to confirm.`, exact and case-sensitive). The danger `Delete <noun>` enables only when the typed text matches the row's name; confirming emits `delete` and the dialog stays open while the app's request runs (`deleting` spins Delete and locks the dialog). It closes when `deleting` ends with no `deleteError`, and the row leaves when the app passes `resources` without it; never drop the row before the API answers. A refusal (in use, no permission, a server error) comes back as `deleteError`, a danger `Alert` in place of the warning, with the dialog still open and the row still listed. The typed text resets each time the dialog opens.

### J. No matching resources — `ListState`, `Button` (required)

When `status` is `no-match`, the table's `#empty` slot holds a medium `ListState` (`filtered` from `filtersActive`) with "No matching resources", one sentence, and a secondary small Clear filters `Button` bound to `clearFilters` in its `no-match-actions` slot. The heading, the filter tokens and the table header stay, so the user can see and undo what hid the rows.

### K. Failed and empty listing — `ListState`, `Card`, `EmptyState`, `Button` (required)

The card that holds the table also holds one `ListState` (`parts/table-view-state.vue`) that draws nothing while there are rows, so a failure or an emptied list is announced when it happens. When the load fails, it takes the table's place and the heading and the controls row stay: "Could not load the <plural>" (or the title of a `ResourceError` that also has a `detail`), the message, the request ID when the error carries one, and Try again, which emits `retry` and, in server mode, calls the collection's `refresh`.

Two failures that Try again cannot fix show a flush `Card` with a medium `EmptyState` instead (`parts/table-view-error.vue`): a 401 or 403 (`error` as a `ResourceError` with that status) shows the lock glyph, "You can't view these <plural>" and who can give access; a 404 or 410 shows "<title> not found".

A collection that has never had an item (`firstUse`, or an empty list with no filter when it is left out) renders the `#first-use` slot in place of the table: put `state/state-first-use` there. Left empty, the page falls back to the empty state below.

When `status` is `empty` on a list that renders no `state/state-first-use` (a list tab inside a resource, a settings list, a module with one way to create), the table and its header and footer give way to the `empty` slot of the same `ListState`: a medium `EmptyState` (`role="none"`) with the resource glyph, one sentence, then the primary medium `Create <object>` with the heading's label. The empty state owns the call to action, so the heading hides its own Create while the list is empty and keeps only Documentation: one Create and one Documentation on the page, never two of each.

### L. Deployments list — `PageHeader`, `CollectionControls`, `ListState`, `ConfirmDialog` (optional)

The same page for the runs of a project, in `parts/deployments-page.vue` (heading, controls, states, the promote dialog) and `parts/deployments-table.vue` (columns and row menu), with the columns, properties and statuses of `lib/deployments.ts`. Its filter takes Version, Status, Project, Environment and Author. Version carries a Current `Tag` and never truncates: the tag wraps under it in a narrow column. The ID column starts hidden. Status is a `StatusIndicator`, with a spinner while Building and the run's duration beside it. The project is a `TableCellLink`, the environment a `TableCellCategory`, and the author an avatar with the relative time.

A click on the row opens the deployment. The row menu holds View details, Redeploy and Promote to production, which is disabled with its reason unless the run is Ready and outside Production. Promote asks in a `ConfirmDialog`: it spins while `promoting`, shows `promoteError`, and closes when `promoting` ends with no error. The promoted run becomes Current, and the run that was Current in the project's Production loses the mark. Refresh, the first load, a failed load and no match behave as on the resource list; an account with no deployments shows its own empty state, with Documentation when `docsHref` is set.

## Data

The block takes its records through props, or a `fetch` function in server mode, and emits every action; it calls no API of its own. `TableViewRow`, `TableViewResource`, `TableViewNoun`, `TableViewLabels` and `TableViewProps` are exported from `view-table.vue`, and `sample.ts` holds the rows the preview passes. With `resources` and `fetch` left out the list is empty, never a sample. After a confirmed delete, the row stays until the app passes the list without it. The filter row is the public `CollectionControls` component, and the row menu is `parts/resource-row-actions.vue` (`ViewTableRowActionsProps`), so a shared engine that renders many resources on this page passes each its own label and menu.

| Prop | Type | What it does |
| --- | --- | --- |
| `resources` | `TRow[]` | The rows, any type with an `id` and a `name`; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none. |
| `title` | `string` | The page title, also the Name link's destination and the not-found title; empty, the catalog's `title`. |
| `description` | `string` | The line under the title; empty, the catalog's `description`. |
| `noun` | `TableViewNoun \| string` | What a row is called, used as written in Create, the filter, the empty states and the delete dialog: a noun object (`{ singular: 'WAF rule', plural: 'WAF rules' }`) or the singular as a string (`noun="DNS zone"`). |
| `plural` | `string` | The plural of `noun`; left out, the noun object's plural, or the string plus `s` (`certificate` gives `certificates`). |
| `basePath` | `string` | Create links to `basePath/create` and a row to `basePath/id`; default `/resources`. |
| `hrefFor` | `(row) => string` | The page a row's name links to, in place of `basePath/id`. |
| `firstUse` | `boolean` | The collection has never had an item: the `#first-use` slot replaces the table. |
| `docsHref` | `string` | The Documentation link; empty hides it. |
| `columns` | `TableColumn[]` | The columns; left out, Name, ID and actions, plus Status, Domains and Last modified when the rows carry them. A first load shows all of them. |
| `properties` | `FilteringProperty[]` | The filter properties; left out, Name plus Author, Status and Domain when the rows carry them. |
| `loading` | `boolean` | A request is in flight. With no rows it is the first load (the controls disable, the table shows skeleton rows); with rows it is a refresh. |
| `error` | `string \| ResourceError` | Why the load failed: a 401 or 403 shows the permission state, a 404 or 410 the not-found state, anything else the failed state of the `ListState` with Try again. |
| `defaultText` | `string` | Search text the filter starts with, shown as a free-text token. |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in a danger `Alert` in place of the warning; the dialog stays open and the row stays. |
| `fetch` | `(params) => Promise<{ items, total }>` | Server mode, in place of `resources`: `useCollection` calls it with the filter, the sort, the page and an abort signal; Refresh, Try again and a finished delete call it again, and a rejection is read like `error`: with a `status` of 401 or 403 the permission state, of 404 or 410 the not-found state, anything else the failed state. |
| `exportAll` | `(params) => Promise<TRow[]>` | Server mode: every matching row, for Download CSV; left out, Download writes the loaded page only. |
| `filterableKeys` | `string[]` | Server mode: the properties the endpoint filters; a note names the others. |
| `labels` | `TableViewLabels` | Copy that replaces the catalog defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event)` | Create resource, in the heading or the empty card. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the failed state. |
| `row-action` | `(event, { value, resource })` | Deploy, View details or Clone in the row menu. |
| `delete` | `(event, resource)` | The delete dialog was confirmed: run the request, drive `deleting` and `deleteError`, then pass `resources` without the row. |

| Slot | Props | What it does |
| --- | --- | --- |
| `first-use` |  | What the page shows before the collection has ever had an item; render `state/state-first-use` here. Left empty, a medium empty state with Create. |

`DeploymentsPage` takes `deployments`, `loading`, `error`, `docsHref`, `promoting`, `promoteError` and `labels`, and emits `refresh`, `retry`, `open`, `redeploy` and `promote`, the last three with the DOM event first and the run second. It queues, promotes and navigates nothing itself. The Deployments variant plays the app from the sample runs in memory: Redeploy queues a run at the top and Promote makes the run current, each with a toast.

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { toResourceError } from '@aziontech/ui/utils/resource-error'

  import { useDeleteResource, useResources } from '@/api'
  import ViewTable, { type TableViewRow } from './view-table.vue'

  const { data, pending, error, refresh } = useResources()
  const { run: removeResource, pending: deleting, error: deleteError } = useDeleteResource()

  const onDelete = async (_event: Event, resource: TableViewRow) => {
    await removeResource(resource.id)
    if (!deleteError.value) await refresh()
  }
</script>

<template>
  <ViewTable
    :resources="data ?? []"
    :loading="pending"
    :error="toResourceError(error)"
    :deleting="deleting"
    :delete-error="deleteError?.message ?? ''"
    @refresh="refresh"
    @retry="refresh"
    @delete="onDelete"
  />
</template>
```

`toResourceError` keeps the status, the title, the message and the request ID of what the request threw, so a 403 reads as the permission state and a 404 as the not-found state. Pass a sentence of your own instead when the API's messages are not written for people.

Then you may delete `sample.ts` and `lib/sample-fetch.ts`: the page imports neither. Delete `parts/deployments-page.vue`, `parts/deployments-table.vue` and `lib/deployments.ts` too when the app has no deployments list. A list too large for the browser passes `fetch` instead of `resources` (the Server state): the server pages, filters and sorts, offers in the filter only what it applies, and the page keeps every state. A console with many resources builds each one's `fetch`, noun, columns and copy from one `ResourceDefinition` (`@aziontech/ui/utils/resource-definition`), written by a person per resource.

### Paged on the server

When the server pages the list, bind the table through `useCollection` in server mode (`fetch`), which sends the filter, the sort and the page and renders the page it gets back. The block keeps its filter row, its sort and its pagination footer; only where they run moves.

- **A column the server cannot filter or sort.** Pass `filterableKeys`: the filter offers only those properties and a note under the controls names the rest; their columns stay. Set `sortable` only on the columns the server orders, and free text only where it searches. Never filter one page in the browser and call it a result.
- **Download CSV.** Pass `exportAll`, which walks every page of the query. Without it, the button reads Download this page as CSV and writes the loaded page only.
- **A reference by ID with no name.** Resolve the names with `useReferenceLabels`: it batches the IDs on the page into one lookup, shows the ID while it runs, and tells an ID that does not exist (`Unknown <noun> (ID n)`) from a lookup that failed (`Name unavailable (ID n)`), never Unknown for a lookup that has not run. The Environment column is a `TableCellCategory`.

### When a value is missing

| Block field | What to do |
| --- | --- |
| `id`, `name` | always required |
| `owner` | leave it empty: the Last modified time still reads |
| `modifiedAt` | drop the Last modified column from the copied `columns` |
| `domain`, `domains` | drop the Domains column from the copied `columns`; never show a guessed host |
| `status` | drop the Status column and its filter property |

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/table-copy.ts`; pass `labels` with any key to replace it; a string that holds the noun or a count is a function (`{ create: (noun) => `Criar ${noun.singular}` }`).
- **Title:** the module name as the sidebar shows it, e.g. "Resources". Description: one sentence with a period, e.g. "View and manage your resources."
- **Create action:** `Create <object>` in sentence case, e.g. "Create resource"; never "New" or a bare noun. The empty state repeats the same label.
- **Filter:** placeholder and `aria-label` name what is filtered, e.g. "Filter resources".
- **Properties:** the column header's words, e.g. "Name", "Author", "Status", "Domain".
- **Icon buttons:** a verb or noun in sentence case, e.g. "Refresh", "Download CSV", "View settings", "Row actions". The Columns menu is "Columns" and its groups "General", "Settings" and "Activity"; a list with one group reads "Toggle columns" (the catalog default of `CollectionControls`).
- **Column headers:** one or two words without punctuation, e.g. "Name", "Status", "ID", "Domains", "Last modified".
- **No match:** "No matching resources", then "No resource matches these filters.", and the action "Clear filters".
- **Empty:** title states the fact, e.g. "No resources yet"; description is one sentence with what to do, e.g. "Create your first resource to get started." When the rows carry domains it reads "Create your first resource to start serving traffic on your domains."
- **Deployments:** the status names (Ready, Building, Failed, Queued, Canceled) and the reasons that disable Promote come from the same catalog, so `labels` replaces them too.
- **Failed load:** the title names the list, e.g. "Could not load the resources"; the message says what to do, e.g. "Check your connection and try again." `ListState` draws "Try again" from the locale catalog.
- **Copy buttons:** name what they copy, e.g. "Copy resource ID", "Copy domain name".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Variants

- `Default` — primary (the files of the block page)
- `Loading` — Use while the first request runs: pass `loading` with no rows. A refresh keeps the rows on screen.
- `Empty` — Use when the account has no resources: pass `[]`. The list keeps its heading and offers the one Create.
- `NoMatch` — Use to check a filter that hides every row: the filter stays and Clear filters brings the rows back.
- `Error` — Use when the list could not load: pass the message in `error`, and answer `retry`.
- `Forbidden` — Use when the API answers 401 or 403: pass the typed error, and the page says who can give access.
- `Server` — Use for a list too large for the browser: pass `fetch`, and the server filters, sorts and pages.
- `Deployments` — Use for the deployments of a project: the same list with run status, Redeploy and Promote to production.

Each variant is the same screen in another state: `get_block("view/view-table", { variant })`, or the file under `blocks/view/view-table/variants/`.
