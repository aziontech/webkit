# ViewTable (`view/view-table`)

> The canonical first-level list page: a medium page heading with the resource name and its one-line description, the outlined medium Documentation action and a primary medium Create resource at the same height (on a phone they stack below the copy, each at full width), then the controls row and the resource table, laid out with the console page column and section rhythm. The whole list runs on `useCollection` in client mode: a `PropertyFilter` grows to fill the controls row and turns Name, Author, Status, Domain or free text into removable tokens (Match all or Match any, Clear filters, the match count), the sortable headers sort, the footer pages, and the filter, the sort and the page live in the URL so a filtered list can be shared. Beside the filter sit Refresh (the table’s loading state), Download CSV (every matching row) and `CollectionPreferences`, a dialog for the page size, the columns (shown, hidden and ordered; Name always shows), wrapped lines, striped rows and density, saved in localStorage. Any resource index takes this shape with its own columns and properties. The row menu's Delete opens a `ConfirmDialog` (the edit-delete-dialog pattern: a warning `Alert` and its typed confirmation phrase, the resource name). A filter that matches nothing shows a No matching resources `EmptyState` with Clear filters inside the table; when the account has no resources left, the page keeps its heading and the controls row, and the table, without its header and footer, gives way to a flush `Card` holding only a medium `EmptyState` (the resource glyph, then the primary Create resource, the page's only Create while the heading hides its own), so the list survives its last row being deleted. Laid out with the theme’s `layout-boundary`, `layout-column` and `layout-section-start` utilities carrying the inset, the measure and the vertical rhythm. Its page-level parts are `PageHeader`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-table/view-table.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-table")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [IconButton](../../components/icon-button.md), [PageHeader](../../components/page-header.md), [PropertyFilter](../../components/property-filter.md), [StatusIndicator](../../components/status-indicator.md), `TableCellActions`, `TableCellCategory`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`

## Asked as

list; list page; resource list; module list; index page; resources index; list with filters; workloads list; listagem; lista de recursos; página de listagem; resource table; data table; table; sortable table; paginated table; table with copy id; listing table; tabela de listagem; tabela; tabela de recursos; tabela paginada; list controls; filter bar; search and filter; table toolbar; filter chips; column visibility; filtros; barra de filtros; busca e filtro; table view; index table; visualização em tabela; property filter; filter tokens; collection preferences; table preferences; saved preferences; filters in the url; shareable filters; use collection; filtro por propriedade; preferências da tabela; filtros na url; deployments list; deployment history; lista de deploys; histórico de deploys; server-side list; column cannot be filtered; filter not supported; export not available; download csv disabled; coluna sem filtro; exportação indisponível; columna sin filtro; exportación no disponible; lista paginada en el servidor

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
- An account that has never created the resource: use `state/state-first-use`, which teaches the module before any list exists.
- Choosing one existing resource inside a form: use `create/create-resource-picker`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size carries the module name as the title and one sentence of purpose as the description. Its actions slot holds the outlined medium Documentation button, which opens the docs in a new tab, and the primary `Create <Object>` button at the same `size="medium"`, set apart by its colour, as `skills/azion-ui-lists` asks; everything on the controls row stays medium. On a phone the actions stack below the copy at full width. At first level this heading is the only place the module name appears; the breadcrumb starts at the second level.

### B. Property filter — `PropertyFilter` (required)

One `PropertyFilter` bound with `v-bind="propertyFilterProps"` grows to fill the controls row. Typing suggests a property, then an operator, then a value, and each choice becomes a removable token (`Status = Live`); text typed without a property is a free-text token over the `filtering.fields` (name, ID, domain, owner, status). Enumerable columns (Status, Author) are properties with `options`; free-text columns people name (Name, Domain) are plain properties. Two tokens or more offer Match all or Match any; the row ends on Clear filters and the match count. Every change rewinds to the first page. It replaces the search field, the filter popover, the chip row and any row of `Select`s. While nothing matches, it takes `:show-clear="loading || propertyFilterProps.totalCount > 0"`, so its own Clear filters and "0 matches" give way to the no-match state, and the page offers one way back.

### C. Listing actions — `Tooltip`, `IconButton` (optional)

Beside the filter, outlined medium `IconButton`s for Refresh (the button spins; the rows stay on screen, decision F12-P12-3) and Download CSV (every matching row across all pages, not only the visible page; disabled when nothing matches, or in server mode without `exportAll`), each named by a `Tooltip` and an `aria-label` with the same words. They act on the listing, never on one row.

### D. Table preferences — `CollectionPreferences` (required)

The last control of the row. `CollectionPreferences` bound with `v-bind="preferencesProps"` opens a dialog that edits a draft and applies it on Confirm: the page size (10, 25, 50), the columns (shown, hidden and reordered), wrapped lines, striped rows and density. The Name and actions columns are `hideable: false`, so the panel locks them. `preferences.storageKey` saves the choice in localStorage per list; `defaults.columns` hides the ID column until someone shows it.

### E. Resource table — `Card`, `DataTable`, `DataTablePagination` (required)

`Card :padded="false"` around `DataTable :bordered="false"` bound with `v-bind="tableProps"`, which hands it one page of rows, the ordered and visible columns, the sort, density, wrap and stripes, while `<DataTablePagination v-bind="paginationProps" manual />` in its `pagination` slot is the pagination footer; the table renders and never filters or slices on its own. `sortable` makes Name, Status and Last modified sortable; `:loading` is set only while the table has no rows (a first load); a refresh keeps the rows and spins Refresh, as `skills/azion-ui-tables` asks. The Name column is `principal`; the actions column is `type: 'action'`. Status comes right after Name, so a phone shows the column people scan without scrolling. While the table is narrower than `--container-sm` (a phone), ID, Domains and Last modified hide (`narrow: false`), so Name, Status and the row menu fit whole and the frozen actions column never covers half a cell; from there up the table keeps its grid and scrolls sideways inside the card, as the console does. Do not set `stackable` on a resource index, whose rows are compared across columns.

### F. Cell presets — `TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellTime` (optional)

Every cell is a preset from `@aziontech/ui/table`, so the list reads like every other Azion UI list. Name is `TableCellLink` with `to` and `destination="Resources"` (the tooltip says where it leads). ID is `TableCellId` (copy button named after the resource). The domain is `TableCellLink` with `href` (opens in a new tab, external mark, copy button) and the other domains as `more`: a `+N` `OverflowCount` whose popover counts them and searches once the list is long. Status is `TableCellStatus`. Last modified is `TableCellTime` on the `modifiedAt` timestamp: the author's avatar and a relative time that updates every minute, the absolute time in its tooltip.

### G. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`TableCellActions` (an ellipsis button named after the row, e.g. "Actions for resource-01") opens a menu: the everyday actions (Deploy, View details, Clone) in one group, Delete alone in the last group. The root's `select` event hands the option value and the row to the page; Delete opens the confirmation below.

### H. Delete confirmation — `ConfirmDialog`, `Alert` (required)

The `edit/edit-delete-dialog` contract, drawn by the part `parts/resource-delete-dialog.vue` and opened from the row menu without a trigger of its own: a medium `ConfirmDialog` titled `Delete resource`, a warning `Alert` (`Once confirmed, this action can't be reversed.`), one sentence of consequence, and the typed confirmation `ConfirmDialog` draws from `confirmation-phrase` (`Type <name> to confirm.`, exact and case-sensitive). The danger `Delete resource` enables only when the typed text matches the row's name; confirming emits `delete` and the dialog stays open while the app's request runs (`deleting` spins Delete and locks the dialog). It closes when `deleting` ends with no `deleteError`, and the row leaves when the app passes `resources` without it; never drop the row before the API answers. A refusal (in use, no permission, a server error) comes back as `deleteError`, a danger `Alert` in place of the warning, with the dialog still open and the row still listed. The typed text resets each time the dialog opens.

### I. No matching resources — `EmptyState`, `Button` (required)

When `status` is `no-match`, the table's `#empty` slot holds a medium `EmptyState` with the filter-slash glyph, "No matching resources", one sentence, and an outlined small Clear filters `Button` bound to `clearFilters`. The heading, the filter tokens and the table header stay, so the user can see and undo what hid the rows.

### J. Failed and empty listing — `Alert`, `Card`, `EmptyState`, `Button` (required)

When `status` is `error`, a danger `Alert` ("Couldn't load the resources. Check your connection and retry.") with a Retry action bound to the collection's `refresh` takes the table's place; the heading and the controls row stay.

When `status` is `empty`, the table and its header and footer give way to a flush `Card :padded="false"` holding only a medium `EmptyState`: the resource glyph, one sentence, then the primary medium `Create <Object>` with the heading's label. The empty state owns the call to action, so the heading hides its own Create while the list is empty and keeps only Documentation: one Create and one Documentation on the page, never two of each.

## Data

The block takes its records through props, or a `fetch` function in server mode, and emits every action; it calls no API of its own. `TableViewResource` and `TableViewProps` are exported from `view-table.vue`, and `sample.ts` holds the sample rows the block renders when `resources` is left out (and never while `loading` or `error` is set). With the sample (no `resources`), a confirmed delete drops the sample row itself so the preview works; with `resources`, the row stays until the app passes the list without it. The filter row (the `PropertyFilter`, Refresh, Download CSV and preferences) is the part `parts/collection-controls.vue`, typed by `ViewTableCollectionControlsProps`, and the row menu is `parts/resource-row-actions.vue` (`ViewTableRowActionsProps`), so a shared engine that renders many resources on this page passes each its own label and menu; the Deployments state is `parts/deployments-page.vue`, which renders `parts/deployments-table.vue` with the columns, properties and statuses of `lib/deployments.ts` and the sample runs `sampleDeployments` of `sample.ts`.

| Prop             | Type                                       | What it does                                                                                                                                                                                                              |
| ---------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resources`      | `TableViewResource[]`                      | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none.                                                                                                              |
| `loading`        | `boolean`                                  | A request is in flight. With no rows it is the first load (the controls disable, the table shows skeleton rows); with rows it is a refresh.                                                                               |
| `error`          | `string`                                   | Why the load failed, shown in the danger `Alert` with Retry that replaces the table.                                                                                                                                      |
| `defaultText`    | `string`                                   | Search text the filter starts with, shown as a free-text token.                                                                                                                                                           |
| `deleting`       | `boolean`                                  | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes.                                                                                           |
| `deleteError`    | `string`                                   | Why the delete was refused, shown in a danger `Alert` in place of the warning; the dialog stays open and the row stays.                                                                                                   |
| `fetch`          | `(params) => Promise<{ items, total }>`    | Server mode, in place of `resources`: `useCollection` calls it with the filter, the sort, the page and an abort signal; Refresh, Retry and a finished delete call it again, and a rejected promise shows the error alert. |
| `exportAll`      | `(params) => Promise<TableViewResource[]>` | Server mode: every matching resource, for Download CSV; left out, Download CSV is disabled with its reason.                                                                                                               |
| `filterableKeys` | `string[]`                                 | Server mode: the properties the endpoint filters; a note names the others.                                                                                                                                                |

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
  it, Download CSV stays disabled but focusable and says why; it never writes one page as the list.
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
- Keep `CollectionPreferences` the last control of the row and every control on it medium.
- Branch on `status`: `loading` shows the table's skeleton rows, `error` swaps the table for a danger `Alert` with Retry, `empty` swaps it for the empty listing, `no-match` fills the table's `#empty` slot with Clear filters.
- Give every icon-only control a `Tooltip` and an `aria-label` with the same words.
- Put Delete last in the row menu, in its own group, and always behind the confirmation dialog.

## Don't

- Don't add a search `Input`, a filter popover, a chip row or a row of `Select`s beside the `PropertyFilter`; one control narrows the list.
- Don't filter, sort or page rows in a `computed` outside the collection, or pass `:data`, a non-manual `DataTablePagination` or a `TableSearch` `v-model` by hand beside `tableProps`; page with `<DataTablePagination v-bind="paginationProps" manual />` in the `pagination` slot.
- Don't build a columns popover of `Switch`es; column visibility and order belong to `CollectionPreferences`.
- Don't wrap a bordered table in a padded card, or let the page scroll sideways for a wide table.
- Don't add a second create button to the controls row.
- Don't show the state-first-use empty state when filters hide every row, or Clear filters when the account has none.
- Don't replace the heading and controls with a full-page empty state when the rows run out; only the table area changes.

## Copy

- **Title:** the module name as the sidebar shows it, e.g. "Resources". Description: one sentence with a period, e.g. "View and manage your resources."
- **Create action:** `Create <Object>` with the entity's capitalization, e.g. "Create resource"; never "New" or a bare noun. The empty state repeats the same label.
- **Filter:** placeholder and `aria-label` name what is filtered, e.g. "Filter resources".
- **Properties:** the column header's words, e.g. "Name", "Author", "Status", "Domain".
- **Icon buttons:** a verb or noun in sentence case, e.g. "Refresh", "Download CSV", "Row actions". Preferences title: "Table preferences".
- **Column headers:** one or two words without punctuation, e.g. "Name", "Status", "ID", "Domains", "Last modified".
- **No match:** "No matching resources", then "No resource matches these filters.", and the action "Clear filters".
- **Empty:** title states the fact, e.g. "No resources yet"; description is one sentence with what to do, e.g. "Create a resource to start serving traffic on your domains."
- **Copy buttons:** name what they copy, e.g. "Copy resource ID", "Copy domain name".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns the one `main` landmark; the `PageHeader` title is the page's only `h1`.
- The `PropertyFilter` has an `aria-label` that matches its placeholder; each token's remove button names the token, and the match count is announced after each change.
- Every icon-only button has an `aria-label`; decorative icons carry `aria-hidden="true"`.
- Focus order follows reading order: heading actions, filter, Refresh, Download CSV, Preferences, table, pagination.
- The delete dialog traps focus, is named by its title and labels its input by the prompt.
- The preferences dialog traps focus, is named by its title and returns focus to its trigger when it closes.
- Sorting is announced by the table header; the row menu is reachable by keyboard and closes back to its trigger.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- The rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, Enter opens the focused row as View details does (a click on the row itself does nothing; the name link opens it), and Delete or Backspace opens the delete dialog for it. After a delete, focus lands on the next row (the previous one when the last row went).
- Links that open a new tab add "(opens in a new tab)" in visually hidden text; the `+N` popover names its count and the copy buttons name what they copy.

## States

- Default: resources exist; the table shows them with the property filter, refresh, export, preferences, sorting and pagination wired, and filtering to nothing shows No matching resources with Clear filters.
- Empty: every resource was deleted on an account that is not new (`resources` is `[]`); `useCollection` reports `empty`, the heading and controls stay, and a flush card with Create resource and Documentation replaces the table.
- Loading: the first load (`loading` with no `resources`); the heading stays, the filter, Download CSV and preferences are disabled, Refresh spins and the table shows its skeleton rows.
- Error: the resources could not load (`error` is set); the heading and the disabled controls stay, and a danger `Alert` with the message and Retry takes the table's place. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
- Deployments: the deployments list with Version (Current tag; the version never truncates, the tag wraps under it when the column is narrow), Status with a spinner while Building and the run's duration, the project link, the environment as a `TableCellCategory` and the author with the time; a row click opens the deployment, the row menu holds View details, Redeploy (queues a new run, with a toast) and Promote to production (asks first), and Refresh, no match and empty behave as in Default and Empty.
- Server: the same page fed by `fetch` and `exportAll` (here in-memory answers over the sample records, `lib/sample-fetch.ts`); the table shows the server's page and total, Refresh, Retry and a finished delete fetch again, and Download CSV writes every matching resource.
- NoExport: server mode with no `exportAll`; Download CSV is disabled with its reason.
- NoDomainFilter: server mode with `filterableKeys`; Domain leaves the filter and the note names what can filter.
- NoMatch: `defaultText="kubernetes"`, a search that matches no resource; the heading and the toolbar stay and the table's empty slot says No matching resources with Clear filters.

## Related

- `view/view-card` — the same collection, rendered as selectable cards.
- `create/create-page` — where the Create action leads for a short form.
- `create/create-drawer` — create without leaving the list when the form is three fields or fewer.
- `detail/detail-resource` — where a row name leads; its Deployments tab renders the Deployments table without the page heading.
- `edit/edit-delete-dialog` — the dialog behind the row menu's Delete.
- `state/state-first-use` — the module before its first resource.
- `DataTable` and `useCollection` — the table this page wraps and the state behind it; see `skills/azion-ui-tables` and `skills/azion-ui-lists`.

## Variants

- `Default` — primary (the code below)
- `Empty` — Every resource deleted on an account that is not new: `useCollection` reports `empty` (not `no-match`), so the page keeps its heading and controls, and the table, without its header or footer, gives way to a flush Card that holds only a medium EmptyState led by the resource glyph, with the primary Create resource; the heading hides its own Create and keeps Documentation, so neither action appears twice.
- `Loading` — The first load: the heading stays, the PropertyFilter, Download CSV and preferences are disabled, Refresh spins and the table shows its skeleton rows under the column header.
- `Error` — The resources could not load: the heading and the disabled controls row stay, and a danger Alert with Retry takes the table's place, as the primary does when `useCollection` reports `error`.
- `NoMatch` — A search that matches no resource: the filter keeps the token, the toolbar stays, and the table's empty slot says No matching resources with Clear filters.
- `Deployments` — The deployments list, the same page with its own columns: a PropertyFilter over Version, Status, Project, Environment and Author with Refresh, Download CSV and preferences; Version with a Current `Tag`, a hidden ID, Status as a `StatusIndicator` (a spinner while Building) with the run's duration, the project as a `TableCellLink`, the environment as a neutral `Tag` and the author avatar with the relative time. Clicking a row opens the deployment; its menu holds View details, Redeploy and Promote to production (disabled unless the run is Ready and not already in Production): Redeploy queues a new run at the top and says so in a toast, and Promote to production asks in a `ConfirmDialog`, then makes the run the Current production deployment of its project. Refresh shows the table's loading state, a filter with no match shows No matching deployments, and an account with no deployments shows the flush empty card. The detail-resource Deployments tabs reuse this table without the page heading.
- `Server` — The same page in server mode: the app passes `fetch` in place of `resources` and `exportAll` for Download CSV, so `useCollection` asks for one page at a time with the filter, the sort and the page, the table counts the server's total, Refresh and Retry call the fetch again and a finished delete reloads the page, Download CSV writes every matching resource; a rejected fetch shows the danger Alert with Retry. The variant answers from the sample records in memory; a console passes its API call.
- `NoExport` — Server mode with no `exportAll`: Download CSV stays, disabled but focusable, and says the list loads one page at a time; it never writes the loaded page as the list.
- `NoDomainFilter` — Server mode with `filterableKeys` Name, Author and Status: Domain leaves the filter, its column stays, and a muted line under the controls says Domain can't be filtered and what can.

Each variant is the same screen in another state: `get_block("view/view-table", { variant })`, or the file under `blocks/view/view-table/variants/`.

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
    type CollectionExportParams,
    type CollectionFetchParams,
    type CollectionFetchResult,
    type FilteringProperty,
    useCollection
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import { filterableProperties, filterNote as buildFilterNote } from './lib/filter-note'
  import CollectionControls from './parts/collection-controls.vue'
  import ResourceDeleteDialog from './parts/resource-delete-dialog.vue'
  import ResourceRowActions from './parts/resource-row-actions.vue'
  import { sampleResources } from './sample'

  /** Whether a resource serves traffic. */
  export type TableViewResourceStatus = 'Live' | 'Inactive'

  /** One row of the table. */
  export interface TableViewResource {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** Display name, linked to the resource page. */
    name: string
    /** The first domain, shown in the row. */
    domain: string
    /** Every domain, the first one included; the rest open from the row's more link. */
    domains: string[]
    /** Whether the resource serves traffic. */
    status: TableViewResourceStatus
    /** Who changed it last. */
    owner: string
    /** When it changed last. */
    modifiedAt: Date
  }

  export interface TableViewProps {
    /** The resources to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    resources?: TableViewResource[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the resources could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning; the dialog stays open and the row stays. */
    deleteError?: string
    /** Server mode: loads one page for the filter, sort and page, in place of `resources`; a rejected promise shows the error alert. */
    fetch?: (params: CollectionFetchParams) => Promise<CollectionFetchResult<TableViewResource>>
    /** Server mode: loads every resource that matches the filter for Download CSV; left out, Download CSV says it cannot run. */
    exportAll?: (params: CollectionExportParams) => Promise<TableViewResource[]>
    /** Server mode: the filter properties the API can filter by; the others leave the filter and a note names them. Left out, every property filters. */
    filterableKeys?: string[]
  }

  const props = withDefaults(defineProps<TableViewProps>(), {
    resources: undefined,
    loading: false,
    error: '',
    defaultText: '',
    deleting: false,
    deleteError: '',
    fetch: undefined,
    exportAll: undefined,
    filterableKeys: undefined
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [
      event: Event,
      payload: { value: DropdownMenuItemValue; resource: TableViewResource }
    ]
    delete: [event: Event, resource: TableViewResource]
  }>()

  const source = computed<TableViewResource[]>(
    () => props.resources ?? (props.fetch || props.loading || props.error ? [] : sampleResources)
  )
  const items = ref<TableViewResource[]>([])
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const allProperties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    {
      key: 'owner',
      label: 'Author',
      options: props.fetch
        ? undefined
        : [...new Set(items.value.map((item) => item.owner))].map((value) => ({ value }))
    },
    { key: 'status', label: 'Status', options: [{ value: 'Live' }, { value: 'Inactive' }] },
    { key: 'domain', label: 'Domain' }
  ])
  const properties = computed(() => filterableProperties(allProperties.value, props.filterableKeys))
  const { formatList } = useLocale()
  const filterNote = computed(() =>
    buildFilterNote(allProperties.value, props.filterableKeys, formatList)
  )

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 104 },
    { accessorKey: 'id', header: 'ID', minWidth: 80, narrow: false },
    { accessorKey: 'domain', header: 'Domains', grow: 2, narrow: false },
    {
      accessorKey: 'modifiedAt',
      header: 'Last modified',
      sortable: true,
      minWidth: 80,
      narrow: false
    },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters,
    exportItems,
    refresh,
    error: fetchError,
    loading: fetching
  } = useCollection({
    ...(props.fetch ? { fetch: props.fetch, exportAll: props.exportAll } : { items }),
    columns,
    filtering: { fields: ['name', 'id', 'domain', 'owner', 'status'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'resources-table',
      defaults: { columns: [{ id: 'id', visible: false }] }
    },
    url: true
  })

  const failure = computed(() =>
    props.error || fetchError.value ? props.error || 'The resources could not load.' : ''
  )
  const firstLoad = computed(
    () =>
      (props.loading && items.value.length === 0) ||
      (fetching.value && !tableProps.value.data.length)
  )
  const blocked = computed(() => firstLoad.value || failure.value !== '')

  const reload = (event: MouseEvent, name: 'refresh' | 'retry') => {
    if (props.fetch) void refresh()
    if (name === 'refresh') emit('refresh', event)
    else emit('retry', event)
  }

  const resourcesTableEl = ref<TableExposed<TableViewResource> | null>(null)
  const exportCsv = async () => {
    const rows = props.fetch ? await exportItems('filtered') : undefined
    await resourcesTableEl.value?.exportCsv({ filename: 'resources.csv', rows })
  }
  const downloadReason = computed(() =>
    props.fetch && !props.exportAll
      ? "This list loads one page at a time, so it can't download every matching resource."
      : ''
  )

  const pending = ref<TableViewResource | null>(null)
  const deleteOpen = ref(false)

  const askDelete = (row: TableViewResource) => {
    pending.value = row
    deleteOpen.value = true
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: TableViewResource) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, { value: 'view', resource: row })
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: TableViewResource) => {
    if (value !== 'delete') {
      emit('row-action', event, { value, resource: row })
      return
    }
    askDelete(row)
  }

  const confirmDelete = (event: Event) => {
    const resource = pending.value
    if (!resource || props.deleting) return
    emit('delete', event, resource)
    if (props.resources !== undefined || props.fetch) return
    items.value = items.value.filter((item) => item.id !== resource.id)
    deleteOpen.value = false
  }

  watch(
    () => props.deleting,
    (now, before) => {
      if (!before || now || props.deleteError) return
      deleteOpen.value = false
      if (props.fetch) void refresh()
    }
  )
</script>

<template>
  <div
    data-block="view/view-table"
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
      <PageHeader
        title="Resources"
        description="View and manage your resources."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/resources"
            target="_blank"
          />
          <Button
            v-if="failure || loading || status !== 'empty'"
            label="Create resource"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            label="Filter resources"
            :loading="loading || fetching"
            :disabled="blocked"
            :download-disabled="blocked || !matchingItems.length"
            :download-disabled-reason="downloadReason"
            :note="filterNote"
            @refresh="(event: MouseEvent) => reload(event, 'refresh')"
            @download="exportCsv"
          />
          <section class="flex min-h-0 flex-col">
            <Alert
              v-if="failure"
              severity="danger"
              :label="failure"
              action-label="Retry"
              @action="(event: MouseEvent) => reload(event, 'retry')"
            />
            <Card
              key="card-1"
              v-else-if="status === 'empty' && !loading"
              :padded="false"
            >
              <template #default>
                <EmptyState
                  size="medium"
                  icon="az az-box"
                  title="No resources yet"
                  description="Create a resource to start serving traffic on your domains."
                >
                  <template #actions>
                    <Button
                      label="Create resource"
                      icon="az az-plus"
                      variant="primary"
                      size="medium"
                      @click="(event: MouseEvent) => emit('create', event)"
                    />
                  </template>
                </EmptyState>
              </template>
            </Card>
            <Card
              key="card-2"
              v-else
              :padded="false"
            >
              <template #default>
                <DataTable
                  ref="resourcesTableEl"
                  v-bind="tableProps"
                  :loading="(loading || fetching) && items.length === 0"
                  sortable
                  :bordered="false"
                  @row-click="onRowOpen"
                  @row-remove="(_event, row) => askDelete(row)"
                >
                  <template #cell-name="{ row }">
                    <TableCellLink
                      :label="row.name"
                      :to="`/resources/${row.id}`"
                      destination="Resources"
                    />
                  </template>
                  <template #cell-id="{ value }">
                    <TableCellId
                      :value="value"
                      resource="resource"
                    />
                  </template>
                  <template #cell-domain="{ row }">
                    <TableCellLink
                      :label="row.domain"
                      :href="`https://${row.domain}`"
                      :more="
                        row.domains.slice(1).map((label) => ({ label, href: `https://${label}` }))
                      "
                      :noun="{ one: 'domain', other: 'domains' }"
                      copyable
                      wrap-lines
                    />
                  </template>
                  <template #cell-status="{ value }">
                    <TableCellStatus
                      :label="value"
                      :severity="value === 'Live' ? 'success' : 'neutral'"
                    />
                  </template>
                  <template #cell-modifiedAt="{ row }">
                    <TableCellTime
                      :value="row.modifiedAt"
                      :author="row.owner"
                    />
                  </template>
                  <template #cell-actions="{ row }">
                    <ResourceRowActions
                      :name="row.name"
                      @select="(event, value) => onRowAction(event, value, row)"
                    />
                  </template>
                  <template #empty>
                    <EmptyState
                      size="medium"
                      icon="az az-filter-off"
                      title="No matching resources"
                      description="No resource matches these filters."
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
        </section>
      </section>
    </div>
    <ResourceDeleteDialog
      v-model:open="deleteOpen"
      :name="pending?.name ?? ''"
      :deleting="deleting"
      :delete-error="deleteError"
      @confirm="confirmDelete"
    />
  </div>
</template>
```

## `lib/deployments.ts`

```ts
import type { TableColumn } from '@aziontech/ui/data-table'
import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
import type { FilteringProperty } from '@aziontech/ui/use-collection'

/** Where a deployment run stands. */
export type DeploymentStatus = 'Ready' | 'Building' | 'Failed' | 'Queued' | 'Canceled'

/** One run of the deployments list. */
export interface Deployment {
  /** The run id, the row key. */
  id: string
  /** The version the run deployed. */
  version: string
  /** The run serves its project's environment now. */
  current: boolean
  /** Where the run stands. */
  status: DeploymentStatus
  /** How long the run took, empty while it has not finished. */
  duration: string
  /** The project name. */
  project: string
  /** The project id, for its link. */
  projectId: string
  /** The environment the run deployed to. */
  environment: string
  /** Who started the run. */
  author: string
  /** When the run started. */
  deployedAt: Date
}

export const DEPLOYMENT_STATUS: Record<
  DeploymentStatus,
  { severity: StatusIndicatorSeverity; loading: boolean }
> = {
  Ready: { severity: 'success', loading: false },
  Building: { severity: 'info', loading: true },
  Failed: { severity: 'danger', loading: false },
  Queued: { severity: 'neutral', loading: false },
  Canceled: { severity: 'neutral', loading: false }
}

const authors = ['Jane Doe', 'John Smith', 'Alex Morgan', 'Sam Lee', 'Priya Patel']

export const deploymentProperties: FilteringProperty[] = [
  { key: 'version', label: 'Version' },
  {
    key: 'status',
    label: 'Status',
    options: (Object.keys(DEPLOYMENT_STATUS) as DeploymentStatus[]).map((value) => ({ value }))
  },
  { key: 'project', label: 'Project' },
  {
    key: 'environment',
    label: 'Environment',
    options: [{ value: 'Production' }, { value: 'Staging' }, { value: 'Preview' }]
  },
  { key: 'author', label: 'Author', options: authors.map((value) => ({ value })) }
]

export const deploymentColumns: TableColumn[] = [
  {
    accessorKey: 'version',
    header: 'Version',
    sortable: true,
    principal: true,
    hideable: false
  },
  { accessorKey: 'id', header: 'ID', minWidth: 80 },
  { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 128 },
  { accessorKey: 'project', header: 'Project', sortable: true, grow: 2 },
  { accessorKey: 'environment', header: 'Environment', sortable: true, minWidth: 104 },
  { accessorKey: 'deployedAt', header: 'Deployed', sortable: true, minWidth: 120 },
  { id: 'actions', type: 'action', hideable: false }
]
```

## `lib/filter-note.ts`

```ts
import type { FilteringProperty } from '@aziontech/ui/use-collection'

type FormatList = (items: string[], options?: Intl.ListFormatOptions) => string

export function filterableProperties(
  properties: FilteringProperty[],
  keys: string[] | undefined
): FilteringProperty[] {
  return keys ? properties.filter((property) => keys.includes(property.key)) : properties
}

export function filterNote(
  properties: FilteringProperty[],
  keys: string[] | undefined,
  formatList: FormatList
): string {
  if (!keys) return ''
  const labels = (list: FilteringProperty[]) => list.map((property) => property.label)
  const left = properties.filter((property) => !keys.includes(property.key))
  if (!left.length) return ''
  const kept = filterableProperties(properties, keys)
  const missing = `${formatList(labels(left), { type: 'conjunction' })} can't be filtered on this list.`
  if (!kept.length) return `${missing} Search by text instead.`
  return `${missing} Filter by ${formatList(labels(kept), { type: 'disjunction' })}.`
}
```

## `lib/sample-fetch.ts`

```ts
import {
  type CollectionExportParams,
  type CollectionFetchParams,
  type CollectionFetchResult,
  matchesQuery,
  matchesText
} from '@aziontech/ui/use-collection'

import type { TableViewResource } from '../view-table.vue'

const FIELDS = ['name', 'id', 'domain', 'owner', 'status']
const PROPERTIES = ['name', 'owner', 'status', 'domain'].map((key) => ({ key, label: key }))

function compare(a: TableViewResource, b: TableViewResource, id: string): number {
  const left = a[id as keyof TableViewResource]
  const right = b[id as keyof TableViewResource]
  if (left instanceof Date && right instanceof Date) return left.getTime() - right.getTime()
  return String(left).localeCompare(String(right))
}

function matching(
  records: TableViewResource[],
  params: CollectionExportParams | CollectionFetchParams
): TableViewResource[] {
  const found = records.filter(
    (record) =>
      matchesText(record, params.filteringText, FIELDS) &&
      matchesQuery(record, params.filter, PROPERTIES, FIELDS)
  )
  const [sort] = params.sort
  return sort ? [...found].sort((a, b) => compare(a, b, sort.id) * (sort.desc ? -1 : 1)) : found
}

export function sampleFetch(records: TableViewResource[]) {
  return async (
    params: CollectionFetchParams
  ): Promise<CollectionFetchResult<TableViewResource>> => {
    const sorted = matching(records, params)
    const start = (params.page - 1) * params.pageSize
    return { items: sorted.slice(start, start + params.pageSize), total: sorted.length }
  }
}

export function sampleExportAll(records: TableViewResource[]) {
  return async (params: CollectionExportParams): Promise<TableViewResource[]> =>
    matching(records, params)
}
```

## `parts/collection-controls.vue`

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

  export interface ViewTableCollectionControlsProps {
    /** The `propertyFilterProps` of `useCollection`, bound to the filter. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The `preferencesProps` of `useCollection`, bound to the preferences dialog. */
    preferencesProps: CollectionPreferencesProps
    /** The filter's placeholder and accessible name: Filter network lists. */
    label: string
    /** A request is in flight: Refresh spins. */
    loading?: boolean
    /** The list cannot be filtered yet (first load, failed load). */
    disabled?: boolean
    /** Nothing matches, so there is nothing to download. */
    downloadDisabled?: boolean
    /** Why Download CSV cannot run at all; set, the button stays focusable and its tooltip says why. */
    downloadDisabledReason?: string
    /** One line under the controls on what the filter cannot do, such as a column the server cannot filter by. */
    note?: string
  }

  withDefaults(defineProps<ViewTableCollectionControlsProps>(), {
    loading: false,
    disabled: false,
    downloadDisabled: false,
    downloadDisabledReason: '',
    note: ''
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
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
          :content="downloadDisabledReason || 'Download CSV'"
          class="shrink-0"
        >
          <IconButton
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="downloadDisabled || downloadDisabledReason !== ''"
            :disabled-reason="downloadDisabledReason"
            aria-label="Download CSV"
            @click="(event: MouseEvent) => emit('download', event)"
          />
        </Tooltip>
        <CollectionPreferences
          v-bind="preferencesProps"
          title="Table preferences"
          :disabled="disabled"
        />
      </div>
    </header>
    <p
      v-if="note"
      class="m-0 flex items-start gap-(--spacing-2xs) text-body-xs text-(--text-muted)"
      data-testid="view-table__filter-note"
    >
      <i
        class="az az-info mt-px shrink-0 text-body-xs leading-none"
        aria-hidden="true"
      />
      <span>{{ note }}</span>
    </p>
  </div>
</template>
```

## `parts/deployments-page.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { ref } from 'vue'

  import { type Deployment, deploymentColumns, deploymentProperties } from '../lib/deployments'
  import { deploymentsReferenceTime, sampleDeployments } from '../sample'
  import CollectionControls from './collection-controls.vue'
  import DeploymentsTable from './deployments-table.vue'

  const items = ref<Deployment[]>(sampleDeployments)

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters,
    loading: fetching
  } = useCollection({
    items,
    columns: deploymentColumns,
    filtering: { fields: ['version', 'id', 'project', 'environment', 'author', 'status'] },
    propertyFiltering: { properties: deploymentProperties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'deployments-table',
      defaults: { columns: [{ id: 'id', visible: false }] }
    },
    url: true
  })

  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined
  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const deploymentsTableEl = ref<InstanceType<typeof DeploymentsTable> | null>(null)
  const exportCsv = () => deploymentsTableEl.value?.exportCsv('deployments.csv')

  const openDeployment = (row: Deployment) => {
    window.location.assign(`/deployments/${row.id}`)
  }

  let nextDeploymentId = Math.max(...sampleDeployments.map((row) => Number(row.id)))

  const redeploy = (row: Deployment) => {
    nextDeploymentId += 1
    items.value = [
      {
        ...row,
        id: String(nextDeploymentId),
        current: false,
        status: 'Queued',
        duration: '',
        deployedAt: new Date(deploymentsReferenceTime)
      },
      ...items.value
    ]
    toast.success(`${row.version} queued for redeploy.`, { description: row.project })
  }

  const pendingPromotion = ref<Deployment | null>(null)
  const promoteOpen = ref(false)

  const confirmPromote = () => {
    const promoted = pendingPromotion.value
    if (!promoted) return
    items.value = items.value.map((row) => {
      if (row.id === promoted.id) return { ...row, environment: 'Production', current: true }
      if (row.project === promoted.project && row.environment === 'Production')
        return { ...row, current: false }
      return row
    })
    promoteOpen.value = false
    toast.success(`${promoted.version} promoted to production.`, {
      description: promoted.project
    })
  }

  const onRowAction = (value: DropdownMenuItemValue, row: Deployment) => {
    if (value === 'view') openDeployment(row)
    if (value === 'redeploy') redeploy(row)
    if (value === 'promote') {
      pendingPromotion.value = row
      promoteOpen.value = true
    }
  }
</script>

<template>
  <div
    data-block="view/view-table"
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
      <PageHeader
        title="Deployments"
        description="Every deployment of your projects, newest first."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/deployments"
            target="_blank"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            label="Filter deployments"
            :loading="loading"
            :download-disabled="!matchingItems.length"
            @refresh="refresh"
            @download="exportCsv"
          />
          <section class="flex min-h-0 flex-col">
            <Card
              key="card-1"
              v-if="status === 'empty'"
              :padded="false"
            >
              <template #default>
                <EmptyState
                  size="medium"
                  icon="az az-cloud-upload"
                  title="No deployments yet"
                  description="Deploy a project and every run shows up here, with its version, status and environment."
                >
                  <template #actions>
                    <Button
                      label="Documentation"
                      aria-label="Documentation (opens in a new tab)"
                      icon="az az-book"
                      variant="outline"
                      size="small"
                      href="https://example.com/docs/deployments"
                      target="_blank"
                    />
                  </template>
                </EmptyState>
              </template>
            </Card>
            <Card
              key="card-2"
              v-else
              :padded="false"
            >
              <template #default>
                <DeploymentsTable
                  ref="deploymentsTableEl"
                  :table-props="tableProps"
                  :pagination-props="paginationProps"
                  :loading="loading || fetching"
                  @open="(_event, row) => openDeployment(row)"
                  @action="(_event, { value, row }) => onRowAction(value, row)"
                  @clear-filters="clearFilters"
                />
              </template>
            </Card>
          </section>
        </section>
      </section>
    </div>
    <ConfirmDialog
      v-model:open="promoteOpen"
      title="Promote to production"
      variant="primary"
      size="medium"
      confirm-label="Promote"
      @confirm="confirmPromote"
    >
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ pendingPromotion?.version }} becomes the current production deployment of
        {{ pendingPromotion?.project }}, in place of the one serving traffic now.
      </p>
    </ConfirmDialog>
  </div>
</template>
```

## `parts/deployments-table.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DataTable, {
    type DropdownMenuItemValue,
    type TableColumn,
    type TableExposed
  } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import EmptyState from '@aziontech/ui/empty-state'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { ref } from 'vue'

  import { type Deployment, DEPLOYMENT_STATUS } from '../lib/deployments'

  defineProps<{
    tableProps: CollectionTableProps<Deployment, TableColumn>
    paginationProps: CollectionPaginationProps
    loading: boolean
  }>()

  const emit = defineEmits<{
    open: [event: MouseEvent | KeyboardEvent, row: Deployment]
    action: [event: Event, payload: { value: DropdownMenuItemValue; row: Deployment }]
    'clear-filters': [event: MouseEvent]
  }>()

  const tableEl = ref<TableExposed<Deployment> | null>(null)

  defineExpose({
    exportCsv: (filename: string) => tableEl.value?.exportCsv({ filename })
  })
</script>

<template>
  <DataTable
    ref="tableEl"
    v-bind="tableProps"
    :loading="loading"
    sortable
    :bordered="false"
    @row-click="(event, row) => emit('open', event, row)"
  >
    <template #cell-version="{ row }">
      <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-2xs)">
        <span
          data-testid="deployment-version"
          class="shrink-0 tabular-nums text-body-sm text-(--text-default)"
        >
          {{ row.version }}
        </span>
        <Tag
          v-if="row.current"
          label="Current"
          severity="info"
          size="small"
          icon="az az-circle-arrow-up"
          class="shrink-0"
        />
      </span>
    </template>
    <template #cell-id="{ value }">
      <TableCellId
        :value="value"
        resource="deployment"
      />
    </template>
    <template #cell-status="{ row }">
      <span class="flex min-w-0 items-center gap-(--spacing-xs)">
        <StatusIndicator
          :severity="DEPLOYMENT_STATUS[row.status].severity"
          :loading="DEPLOYMENT_STATUS[row.status].loading"
          :label="row.status"
        />
        <span
          v-if="row.duration"
          class="shrink-0 tabular-nums text-body-xs text-(--text-muted)"
        >
          {{ row.duration }}
        </span>
      </span>
    </template>
    <template #cell-project="{ row }">
      <TableCellLink
        :label="row.project"
        :to="`/projects/${row.projectId}`"
        destination="Projects"
        icon="az az-box"
      />
    </template>
    <template #cell-environment="{ value }">
      <TableCellCategory :label="value" />
    </template>
    <template #cell-deployedAt="{ row }">
      <TableCellTime
        :value="row.deployedAt"
        :author="row.author"
      />
    </template>
    <template #cell-actions="{ row }">
      <TableCellActions
        :name="row.version"
        @select="(event, value) => emit('action', event, { value, row })"
      >
        <DropdownMenuGroup>
          <DropdownMenuItem
            value="view"
            label="View details"
          >
            <template #leading
              ><i
                class="az az-eye"
                aria-hidden="true"
            /></template>
          </DropdownMenuItem>
          <DropdownMenuItem
            value="redeploy"
            label="Redeploy"
          >
            <template #leading
              ><i
                class="az az-refresh"
                aria-hidden="true"
            /></template>
          </DropdownMenuItem>
          <DropdownMenuItem
            value="promote"
            label="Promote to production"
            :disabled="row.environment === 'Production' || row.status !== 'Ready'"
          >
            <template #leading
              ><i
                class="az az-circle-arrow-up"
                aria-hidden="true"
            /></template>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </TableCellActions>
    </template>
    <template #empty>
      <EmptyState
        size="medium"
        icon="az az-filter-off"
        title="No matching deployments"
        description="No deployment matches these filters."
      >
        <template #actions>
          <Button
            label="Clear filters"
            variant="outline"
            size="small"
            @click="(event: MouseEvent) => emit('clear-filters', event)"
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
```

## `parts/resource-delete-dialog.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'

  export interface ResourceDeleteDialogProps {
    /** The resource name the person types to confirm. */
    name: string
    /** The delete request is in flight: Delete spins. */
    deleting: boolean
    /** Why the delete was refused, shown in place of the warning. */
    deleteError: string
  }

  defineProps<ResourceDeleteDialogProps>()

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    title="Delete resource"
    size="medium"
    confirm-label="Delete resource"
    :loading="deleting"
    :confirmation-phrase="name"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        v-if="deleteError"
        key="delete-error"
        severity="danger"
        :label="deleteError"
      />
      <Alert
        v-else
        key="delete-warning"
        severity="warning"
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        The selected resource will be deleted, along with its domains and settings.
      </p>
    </div>
  </ConfirmDialog>
</template>
```

## `parts/resource-row-actions.vue`

```ts
<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'

  export interface ViewTableRowActionsProps {
    /** The resource the menu acts on, read in the menu's accessible name. */
    name: string
  }

  defineProps<ViewTableRowActionsProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()
</script>

<template>
  <TableCellActions
    :name="name"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuGroup>
      <DropdownMenuItem
        value="deploy"
        label="Deploy"
      >
        <template #leading
          ><i
            class="az az-cloud-upload"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
      <DropdownMenuItem
        value="view"
        label="View details"
      >
        <template #leading
          ><i
            class="az az-eye"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
      <DropdownMenuItem
        value="duplicate"
        label="Clone"
      >
        <template #leading
          ><i
            class="az az-copy"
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

## `sample.ts`

```ts
import type { Deployment } from './lib/deployments'
import type { TableViewResource, TableViewResourceStatus } from './view-table.vue'

const referenceTime = Date.UTC(2026, 10, 10, 12)
const daysAgo = (days: number) => new Date(referenceTime - days * 86_400_000)

const resource = (
  n: number,
  owner: string,
  days: number,
  status: TableViewResourceStatus = 'Live'
): TableViewResource => {
  const name = `resource-${String(n).padStart(2, '0')}`
  const domain = `${name}.example.com`
  return {
    id: `10${20482 + n * 173}`,
    name,
    domain,
    domains: [
      domain,
      ...Array.from({ length: n * 7 }, (_, j) => `${name}-alias-${j + 1}.example.com`)
    ],
    status,
    owner,
    modifiedAt: daysAgo(days)
  }
}

export const sampleResources: TableViewResource[] = [
  resource(1, 'Ethan Brooks', 0),
  resource(2, 'Jordan Kim', 18),
  resource(3, 'Taylor Reed', 36),
  resource(4, 'John Smith', 54),
  resource(5, 'Sam Lee', 72),
  resource(6, 'Priya Patel', 90),
  resource(7, 'Chris Taylor', 108),
  resource(8, 'Riley Carter', 126),
  resource(9, 'Ethan Brooks', 144, 'Inactive'),
  resource(10, 'Jordan Kim', 162)
]

const minutesAgo = (minutes: number) => new Date(referenceTime - minutes * 60_000)

export const deploymentsReferenceTime = referenceTime

export const sampleDeployments: Deployment[] = [
  {
    id: '1048213',
    version: 'AWPT11GA',
    current: false,
    status: 'Building',
    duration: '',
    project: 'acme-store',
    projectId: '1020655',
    environment: 'Preview',
    author: 'Jane Doe',
    deployedAt: minutesAgo(2)
  },
  {
    id: '1048207',
    version: 'AY3MQWWR',
    current: true,
    status: 'Ready',
    duration: '48s',
    project: 'acme-store',
    projectId: '1020655',
    environment: 'Production',
    author: 'John Smith',
    deployedAt: minutesAgo(95)
  },
  {
    id: '1048199',
    version: 'AZHGGSD8',
    current: false,
    status: 'Failed',
    duration: '1m 12s',
    project: 'docs-site',
    projectId: '1020711',
    environment: 'Staging',
    author: 'Alex Morgan',
    deployedAt: minutesAgo(260)
  },
  {
    id: '1048184',
    version: 'A1VA6NTP',
    current: true,
    status: 'Ready',
    duration: '36s',
    project: 'docs-site',
    projectId: '1020711',
    environment: 'Production',
    author: 'Sam Lee',
    deployedAt: minutesAgo(1_440)
  },
  {
    id: '1048172',
    version: 'A393WJA6',
    current: false,
    status: 'Queued',
    duration: '',
    project: 'site-assets',
    projectId: '1020734',
    environment: 'Preview',
    author: 'Priya Patel',
    deployedAt: minutesAgo(1_445)
  },
  {
    id: '1048160',
    version: 'ATNSEE8Y',
    current: false,
    status: 'Canceled',
    duration: '9s',
    project: 'site-assets',
    projectId: '1020734',
    environment: 'Staging',
    author: 'Jane Doe',
    deployedAt: minutesAgo(2_900)
  },
  {
    id: '1048151',
    version: 'AV1M49PF',
    current: true,
    status: 'Ready',
    duration: '52s',
    project: 'site-assets',
    projectId: '1020734',
    environment: 'Production',
    author: 'John Smith',
    deployedAt: minutesAgo(4_320)
  }
]
```
