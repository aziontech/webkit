# ViewTable (`view/view-table`)

> The canonical first-level list page: a medium page heading with the resource name and its one-line description, the outlined medium Documentation action and a primary medium Create resource at the same height (on a phone they stack below the copy, each at full width), then the controls row and the resource table, laid out with the console page column and section rhythm. The whole list runs on `useCollection` in client mode: a `PropertyFilter` grows to fill the controls row and turns Name, Author, Status, Domain or free text into removable tokens (Match all or Match any, Clear filters, the match count), the sortable headers sort, the footer pages, and the filter, the sort and the page live in the URL so a filtered list can be shared. Beside the filter sit Refresh (the table’s loading state), Download CSV (every matching row), Columns (a menu of checkbox items in groups that shows or hides each column; Name always shows) and View settings (a popover for density, column lines, row stripes, wrapped lines, resizable columns, movable columns and Reset Columns, each saved with the list); with Movable columns on, each header carries a grip that drags the column or moves it with the arrow keys. The columns, their order and widths, and the appearance are saved in localStorage through the collection preferences. Any resource index takes this shape with its own columns and properties: the block is generic over its row (an `id` and a `name`; status, owner, last modified and domains show only when the rows carry them), and `title`, `description`, `noun`, `basePath` (row and Create hrefs), `columns` and `properties` replace the resource copy and the default columns. The row menu's Delete opens a `ConfirmDialog` (the edit-delete-dialog pattern: a warning `Alert` and its typed confirmation phrase, the resource name). A filter that matches nothing shows a No matching resources `EmptyState` with Clear filters inside the table; when the account has no resources left, the page keeps its heading and the controls row, and the table, without its header and footer, gives way to a flush `Card` holding only a medium `EmptyState` (the resource glyph, then the primary Create resource, the page's only Create while the heading hides its own), so the list survives its last row being deleted. Laid out with the theme’s `layout-boundary`, `layout-column` and `layout-section-start` utilities carrying the inset, the measure and the vertical rhythm. Its page-level parts are `PageHeader`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-table/view-table.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-table")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DropdownMenu](../../components/dropdown-menu.md), `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [IconButton](../../components/icon-button.md), [PageHeader](../../components/page-header.md), [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`

## Asked as

list; list page; resource list; module list; index page; resources index; list with filters; workloads list; listagem; lista de recursos; página de listagem; resource table; data table; table; sortable table; paginated table; table with copy id; listing table; tabela de listagem; tabela; tabela de recursos; tabela paginada; list controls; filter bar; search and filter; table toolbar; filter chips; column visibility; filtros; barra de filtros; busca e filtro; table view; index table; visualização em tabela; property filter; filter tokens; collection preferences; table preferences; saved preferences; filters in the url; shareable filters; use collection; filtro por propriedade; preferências da tabela; filtros na url; deployments list; deployment history; lista de deploys; histórico de deploys; columns menu; toggle columns; view settings; movable columns; reorder columns; column groups; mover colunas; menu de colunas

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
- An account that has never created the resource: render `state/state-first-use` in this block's `#first-use` slot, which teaches the module before any list exists.
- Choosing one existing resource inside a form: use `create/create-resource-picker`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size carries the module name as the title and one sentence of purpose as the description. Its actions slot holds the outlined medium Documentation button, which opens the docs in a new tab, and the primary `Create <Object>` button at the same `size="medium"`, set apart by its colour, as `skills/azion-ui-lists` asks; everything on the controls row stays medium. On a phone the actions stack below the copy at full width. At first level this heading is the only place the module name appears; the breadcrumb starts at the second level.

### B. Property filter — `PropertyFilter` (required)

One `PropertyFilter` bound with `v-bind="propertyFilterProps"` grows to fill the controls row. Typing suggests a property, then an operator, then a value, and each choice becomes a removable token (`Status = Live`); text typed without a property is a free-text token over the `filtering.fields` (name, ID, domain, owner, status). Enumerable columns (Status, Author) are properties with `options`; free-text columns people name (Name, Domain) are plain properties. Two tokens or more offer Match all or Match any; the row ends on Clear filters and the match count. Every change rewinds to the first page. It replaces the search field, the filter popover, the chip row and any row of `Select`s. While nothing matches, it takes `:show-clear="loading || propertyFilterProps.totalCount > 0"`, so its own Clear filters and "0 matches" give way to the no-match state, and the page offers one way back.

### C. Listing actions — `Tooltip`, `IconButton` (optional)

Beside the filter, outlined medium `IconButton`s for Refresh (the button and the table show their loading state) and Download CSV (every matching row across all pages, not only the visible page; disabled when nothing matches), each named by a `Tooltip` and an `aria-label` with the same words. They act on the listing, never on one row.

### D. Columns menu — `DropdownMenu` (required)

An outlined medium Columns button (the `az-columns-3` icon with its label from 40rem up, the icon alone below it, named Columns either way) opens a `DropdownMenu` of checkbox items, one per column, that shows or hides the column at once and stays open. The columns are listed in groups (General, Settings, Activity; `lib/column-groups.ts` sorts them by key and a `groups` prop can claim ids), and a list with a single group reads Toggle columns. A column with `hideable: false` (Name) is checked and disabled with the reason Always shown; the actions column is never listed. It writes the `columns` of the collection preferences through `preferencesProps`, so the choice is saved in localStorage per list (`preferences.storageKey`), and `defaults.columns` hides the ID column until someone shows it.

### E. View settings — `Popover`, `Select`, `Switch` (required)

The last control of the row: an outlined medium `IconButton` (View settings, with a `Tooltip` of the same words) opens a `Popover` in two labelled sections; its tooltip closes when the popover opens. Appearance holds Density (a small `Select`: Comfortable or Compact), Column lines, Row stripes and Wrap lines. Columns holds Resizable columns and Movable columns. Every one is a collection preference (`density`, `columnLines`, `striped`, `wrapLines`, `resizableColumns`, `movableColumns`), so the part only reads `preferencesProps.preferences` and writes through its `onUpdate:preferences`: `tableProps` sets `divided`, `resizable` and `movable` on every column but the actions, the headers show their lines, resize dividers and grips, the settings are saved with the list (`storageKey`), and a list page needs no wiring of its own. All start off: the block sets `defaults: { resizableColumns: false }`, since a collection resizes by default. A column moved by its grip or with the arrow keys is saved in the preferences' column order by `tableProps`. Reset Columns clears the saved order, visibility and widths, which puts them back to the list's defaults (`defaults.columns`). Each setting applies at once; there is no Confirm. The page size stays in the pagination footer.

### F. Resource table — `Card`, `DataTable`, `DataTablePagination` (required)

`Card :padded="false"` around `DataTable :bordered="false"` bound with `v-bind="tableProps"`, which hands it one page of rows, the ordered and visible columns, the sort, density, wrap and stripes, while `<DataTablePagination v-bind="paginationProps" manual />` in its `pagination` slot is the pagination footer; the table renders and never filters or slices on its own. `sortable` makes Name, Status and Last modified sortable; `:loading` joins Refresh with the collection's own fetch. The Name column is `principal`; the actions column is `type: 'action'`. Status comes right after Name, so a phone shows the column people scan without scrolling. While the table is narrower than `--container-sm` (a phone), ID, Domains and Last modified hide (`narrow: false`), so Name, Status and the row menu fit whole and the frozen actions column never covers half a cell; from there up the table keeps its grid and scrolls sideways inside the card, as the console does. Do not set `stackable` on a resource index, whose rows are compared across columns.

### G. Cell presets — `TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellTime` (optional)

Every cell is a preset from `@aziontech/ui/table`, so the list reads like every other Azion UI list. Name is `TableCellLink` with `to` and `destination="Resources"` (the tooltip says where it leads). ID is `TableCellId` (copy button named after the resource). The domain is `TableCellLink` with `href` (opens in a new tab, external mark, copy button) and the other domains as `more`: a `+N` `OverflowCount` whose popover counts them and searches once the list is long. Status is `TableCellStatus`. Last modified is `TableCellTime` on the `modifiedAt` timestamp: the author's avatar and a relative time that updates every minute, the absolute time in its tooltip.

### H. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`TableCellActions` (an ellipsis button named after the row, e.g. "Actions for resource-01") opens a menu: the everyday actions (Deploy, View details, Clone) in one group, Delete alone in the last group. The root's `select` event hands the option value and the row to the page; Delete opens the confirmation below.

### I. Delete confirmation — `ConfirmDialog`, `Alert` (required)

The `edit/edit-delete-dialog` contract, drawn by the page and opened from the row menu without a trigger of its own: a medium `ConfirmDialog` titled `Delete resource`, a warning `Alert` (`Once confirmed, this action can't be reversed.`), one sentence of consequence, and the typed confirmation `ConfirmDialog` draws from `confirmation-phrase` (`Type <name> to confirm.`, exact and case-sensitive). The danger `Delete resource` enables only when the typed text matches the row's name; confirming emits `delete` and the dialog stays open while the app's request runs (`deleting` spins Delete and locks the dialog). It closes when `deleting` ends with no `deleteError`, and the row leaves when the app passes `resources` without it; never drop the row before the API answers. A refusal (in use, no permission, a server error) comes back as `deleteError`, a danger `Alert` in place of the warning, with the dialog still open and the row still listed. The typed text resets each time the dialog opens.

### J. No matching resources — `EmptyState`, `Button` (required)

When `status` is `no-match`, the table's `#empty` slot holds a medium `EmptyState` with the filter-slash glyph, "No matching resources", one sentence, and an outlined small Clear filters `Button` bound to `clearFilters`. The heading, the filter tokens and the table header stay, so the user can see and undo what hid the rows.

### K. Failed and empty listing — `Alert`, `Card`, `EmptyState`, `Button` (required)

When `error` is set, the error's kind picks the state (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`): a 401 or 403 is a permission state (a flush `Card` with a lock `EmptyState`, "You can't view these resources", no Retry, since retrying will not help), a 404 or 410 a not-found state, and anything else a danger `Alert` with the message, the request ID when the error carries one, and a Retry action bound to the app's reload. The heading and the controls row stay.

First use and no match are two moments with one owner each. An empty collection with no filter (or `firstUse`) is first use: the page renders `state/state-first-use` in the `#first-use` slot, which replaces the table; left empty, the slot falls back to the small empty card below. `:first-use="false"` marks an account that had items and deleted them all: the empty card shows, never the teaching. A filter or search that matches nothing is no match (I): the table stays and its own `#empty` state says so with Clear filters. Never show the first-use teaching for a filter that hid every row, and never the no-match state for an account that has none.

When `status` is `empty`, the table and its header and footer give way to a flush `Card :padded="false"` holding only a medium `EmptyState`: the resource glyph, one sentence, then the primary medium `Create <Object>` with the heading's label. The empty state owns the call to action, so the heading hides its own Create while the list is empty and keeps only Documentation: one Create and one Documentation on the page, never two of each.

## Data

The block takes its records through props and emits every action; it fetches nothing. `TableViewRow`, `TableViewNoun` and `TableViewProps` are exported from `view-table.vue` (with `TableViewResource`, the sample's row type; no public prop needs it), and `sample.ts` holds the sample rows the block renders when `resources` is left out (and never while `loading` or `error` is set). With the sample (no `resources`), a confirmed delete drops the sample row itself so the preview works; with `resources`, the row stays until the app passes the list without it. The block is generic over its row (`TRow extends TableViewRow`): a row needs only `id` and `name`; `status` (with an optional `statusSeverity`), `owner`, `modifiedAt` and `domain`/`domains` show their columns and filter properties only when the rows carry them, and `columns` and `properties` replace the defaults for any other shape (a column without a cell slot renders its value). The row menu and the delete dialog are `parts/table-view-row-actions.vue` and `parts/table-view-delete-dialog.vue`; the default columns, properties and noun-based copy live in `lib/table-view.ts`. The filter row (the `PropertyFilter`, Refresh, Download CSV, Columns and View settings) is the private part `parts/collection-controls.vue`, which renders `parts/columns-menu.vue` and `parts/view-settings.vue` from the collection's `preferencesProps` alone; the Deployments state is `parts/deployments-page.vue`, which renders `parts/deployments-table.vue` with the columns, properties and statuses of `lib/deployments.ts` and the sample runs `sampleDeployments` of `sample.ts`.

| Prop          | Type                      | What it does                                                                                                                                                                                                               |
| ------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resources`   | `TRow[]`                  | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none.                                                                                                               |
| `title`       | `string`                  | The page title. `Resources`.                                                                                                                                                                                               |
| `description` | `string`                  | The line under the title. `View and manage your resources.`                                                                                                                                                                |
| `noun`        | `TableViewNoun \| string` | What a row is called, singular and plural, in Create, the filter, the empty states, the ID cell and the delete dialog, used as written so an acronym stays (`WAF rule`, `DNS zone`). A string is the singular. `resource`. |
| `plural`      | `string`                  | The plural of `noun`; left out, the noun's own plural, or the singular plus `s`.                                                                                                                                           |
| `hrefFor`     | `(row) => string`         | The page a row's name links to; left out, `basePath/id`.                                                                                                                                                                   |
| `firstUse`    | `boolean`                 | The collection has never had an item: the `#first-use` slot replaces the table. Left out, an empty list with no filter counts as first use.                                                                                |
| `basePath`    | `string`                  | A row links to `basePath/id`, Create to `basePath/create`. `/resources`.                                                                                                                                                   |
| `docsHref`    | `string`                  | The Documentation link; empty hides it.                                                                                                                                                                                    |
| `columns`     | `TableColumn[]`           | The columns. Left out: Name, ID and the row menu, plus Status, Domains and Last modified when the rows carry them.                                                                                                         |
| `properties`  | `FilteringProperty[]`     | The filter properties. Left out: Name, plus Author, Status and Domain when the rows carry them.                                                                                                                            |
| `loading`     | `boolean`                 | A request is in flight. With no rows it is the first load (the controls disable, the table shows skeleton rows); with rows it is a refresh.                                                                                |
| `error`       | `ResourceErrorInput`      | Why the load failed: a message or a typed `ResourceError` (`status`, `title`, `detail`, `requestId`). 403 shows the permission state, 404 not-found, anything else the danger `Alert` with Retry.                          |
| `defaultText` | `string`                  | Search text the filter starts with, shown as a free-text token.                                                                                                                                                            |
| `deleting`    | `boolean`                 | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes.                                                                                            |
| `deleteError` | `string`                  | Why the delete was refused, shown in a danger `Alert` in place of the warning; the dialog stays open and the row stays.                                                                                                    |

| Event        | Payload                        | When                                                                                                                         |
| ------------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `create`     | `(event)`                      | Create, in the heading or the empty card; a link to `basePath/create`, so `event.preventDefault()` to open a drawer instead. |
| `refresh`    | `(event)`                      | Refresh.                                                                                                                     |
| `retry`      | `(event)`                      | Retry in the error alert.                                                                                                    |
| `row-action` | `(event, { value, resource })` | Deploy, View details or Clone in the row menu.                                                                               |
| `delete`     | `(event, resource)`            | The delete dialog was confirmed: run the request, drive `deleting` and `deleteError`, then pass `resources` without the row. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import ViewTable, { type TableViewRow } from './view-table.vue'

  const { data, pending, error, refresh } = useResources()
  const { run: removeResource, pending: deleting, error: deleteError } = useDeleteResource()
  const loadError = "Couldn't load the resources. Check your connection and retry."

  const onDelete = async (_event: Event, resource: TableViewRow) => {
    await removeResource(resource.id)
    if (!deleteError.value) await refresh()
  }
</script>

<template>
  <ViewTable
    title="Firewalls"
    description="Rules that guard your applications."
    :noun="{ singular: 'firewall', plural: 'firewalls' }"
    base-path="/firewalls"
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

Then delete `sampleResources` and its import (keep `sample.ts` only if you copied the Deployments state, which reads `sampleDeployments` from it). A list too large for the browser moves to `useCollection` server mode (`fetch`), which pages and filters on the server.

## Do

- Run the whole list on one `useCollection` call and bind its props with `v-bind`; let it own the filter, sort, page and preferences.
- Keep the controls row and the table in one band at the group gap; the heading sits one section step above.
- Set `url: true` so the tokens, the sort and the page live in the query string and a filtered list can be shared or reloaded.
- Give the list a `storageKey` of its own and lock the column that names the row.
- Keep Columns and View settings the last two controls of the row, in that order, and every control on it medium.
- Branch on `status`: `loading` shows the table's skeleton rows, `error` swaps the table for the permission or not-found state (403, 404) or a danger `Alert` with Retry, `empty` swaps it for the empty listing, `no-match` fills the table's `#empty` slot with Clear filters.
- Give every icon-only control a `Tooltip` and an `aria-label` with the same words.
- Put Delete last in the row menu, in its own group, and always behind the confirmation dialog.

## Don't

- Don't add a search `Input`, a filter popover, a chip row or a row of `Select`s beside the `PropertyFilter`; one control narrows the list.
- Don't filter, sort or page rows in a `computed` outside the collection, or pass `:data`, a non-manual `DataTablePagination` or a `TableSearch` `v-model` by hand beside `tableProps`; page with `<DataTablePagination v-bind="paginationProps" manual />` in the `pagination` slot.
- Don't add a preferences dialog beside the Columns menu and View settings, or a second place that hides, orders or resizes columns; both write the one collection preferences value.
- Don't turn Movable columns on by default; the grips are for someone arranging the table, not for every visit.
- Don't wrap a bordered table in a padded card, or let the page scroll sideways for a wide table.
- Don't add a second create button to the controls row.
- Don't show the state-first-use empty state when filters hide every row, or Clear filters when the account has none.
- Don't replace the heading and controls with a full-page empty state when the rows run out; only the table area changes.

## Copy

- **Title:** the module name as the sidebar shows it, e.g. "Resources". Description: one sentence with a period, e.g. "View and manage your resources."
- **Create action:** `Create <Object>` with the entity's capitalization, e.g. "Create resource"; never "New" or a bare noun. The empty state repeats the same label.
- **Filter:** placeholder and `aria-label` name what is filtered, e.g. "Filter resources".
- **Properties:** the column header's words, e.g. "Name", "Author", "Status", "Domain".
- **Icon buttons:** a verb or noun in sentence case, e.g. "Refresh", "Download CSV", "Row actions". The column controls are "Columns" and "View settings"; the settings read "Density", "Column lines", "Row stripes", "Wrap lines", "Resizable columns", "Movable columns" and "Reset Columns".
- **Column headers:** one or two words without punctuation, e.g. "Name", "Status", "ID", "Domains", "Last modified".
- **No match:** "No matching resources", then "No resource matches these filters.", and the action "Clear filters".
- **Empty:** title states the fact, e.g. "No resources yet"; description is one sentence with what to do, e.g. "Create your first resource to start serving traffic on your domains." The noun is used as written, so acronyms keep their capitals ("No DNS zones yet").
- **Copy buttons:** name what they copy, e.g. "Copy resource ID", "Copy domain name".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns the one `main` landmark; the `PageHeader` title is the page's only `h1`.
- The `PropertyFilter` has an `aria-label` that matches its placeholder; each token's remove button names the token, and the match count is announced after each change.
- Every icon-only button has an `aria-label`; decorative icons carry `aria-hidden="true"`.
- Focus order follows reading order: heading actions, filter, Refresh, Download CSV, Columns, View settings, table, pagination.
- The delete dialog traps focus, is named by its title and labels its input by the prompt.
- The Columns menu is a menu of `menuitemcheckbox` items that stays open while columns are toggled; the View settings popover labels each switch with its row text and the Density select with `aria-label`, and both return focus to their trigger when they close.
- A column moves without a pointer: Tab to its grip, then Arrow Left or Arrow Right (Home and End for the ends); the move is announced.
- Sorting is announced by the table header; the row menu is reachable by keyboard and closes back to its trigger.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- The rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, Enter opens the focused row as View details does (a click on the row itself does nothing; the name link opens it), and Delete or Backspace opens the delete dialog for it. After a delete, focus lands on the next row (the previous one when the last row went).
- Links that open a new tab add "(opens in a new tab)" in visually hidden text; the `+N` popover names its count and the copy buttons name what they copy.

## States

- Default: resources exist; the table shows them with the property filter, refresh, export, the Columns menu, View settings, sorting and pagination wired, and filtering to nothing shows No matching resources with Clear filters.
- Empty: `resources` is `[]` with no filter; `useCollection` reports `empty`, the heading and controls stay, and the `#first-use` slot (when the page fills it and `firstUse` is not `false`) or a flush card with Create resource replaces the table.
- Loading: the first load (`loading` with no `resources`); the heading stays, the filter, Download CSV, Columns and View settings are disabled, Refresh spins and the table shows its skeleton rows.
- Error: the resources could not load (`error` is set); the heading and the disabled controls stay, and the table's place goes to a permission state for a 401/403 (no Retry), a not-found state for a 404/410, or else a danger `Alert` with the message, the request ID and Retry. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV, Columns and View settings are disabled; Refresh stays live.
- Deployments: the deployments list with Version (Current tag; the version never truncates, the tag wraps under it when the column is narrow), Status with a spinner while Building and the run's duration, the project link, the environment tag and the author with the time; a row click opens the deployment, the row menu holds View details, Redeploy (queues a new run, with a toast) and Promote to production (asks first), and Refresh, no match and empty behave as in Default and Empty.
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

- `Default` — primary (the code below)
- `Empty` — Every resource deleted on an account that is not new: `useCollection` reports `empty` (not `no-match`), so the page keeps its heading and controls, and the table, without its header or footer, gives way to a flush Card that holds only a medium EmptyState led by the resource glyph, with the primary Create resource; the heading hides its own Create and keeps Documentation, so neither action appears twice.
- `Loading` — The first load: the heading stays, the PropertyFilter, Download CSV, Columns and View settings are disabled, Refresh spins and the table shows its skeleton rows under the column header.
- `Error` — The resources could not load: the heading and the disabled controls row stay, and a danger Alert with Retry takes the table's place, as the primary does when `useCollection` reports `error`.
- `NoMatch` — A search that matches no resource: the filter keeps the token, the toolbar stays, and the table's empty slot says No matching resources with Clear filters.
- `Deployments` — The deployments list, the same page with its own columns: a PropertyFilter over Version, Status, Project, Environment and Author with Refresh, Download CSV, Columns and View settings; Version with a Current `Tag`, a hidden ID, Status as a `StatusIndicator` (a spinner while Building) with the run's duration, the project as a `TableCellLink`, the environment as a neutral `Tag` and the author avatar with the relative time. Clicking a row opens the deployment; its menu holds View details, Redeploy and Promote to production (disabled unless the run is Ready and not already in Production): Redeploy queues a new run at the top and says so in a toast, and Promote to production asks in a `ConfirmDialog`, then makes the run the Current production deployment of its project. Refresh shows the table's loading state, a filter with no match shows No matching deployments, and an account with no deployments shows the flush empty card. The detail-resource Deployments tabs reuse this table without the page heading.

Each variant is the same screen in another state: `get_block("view/view-table", { variant })`, or the file under `blocks/view/view-table/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts" generic="TRow extends TableViewRow = TableViewRow">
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
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import type { ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, type Ref, ref, watch } from 'vue'

  import {
    defaultColumns,
    defaultProperties,
    hasDomains,
    nounKey,
    resolveNoun,
    tableCopy
  } from './lib/table-view'
  import CollectionControls from './parts/collection-controls.vue'
  import TableViewDeleteDialog from './parts/table-view-delete-dialog.vue'
  import TableViewError from './parts/table-view-error.vue'
  import TableViewRowActions from './parts/table-view-row-actions.vue'
  import { sampleResources } from './sample'

  /** One row: an id and a name; the other fields show only when the rows carry them. */
  export interface TableViewRow {
    /** Stable key, shown in the hidden ID column and in the row's href. */
    id: string
    /** Display name, linked to the row's page. */
    name: string
    /** The status the Status column shows. */
    status?: string
    /** The color of the status; `success` for Live and `neutral` otherwise when left out. */
    statusSeverity?: TagSeverity
    /** Who changed it last. */
    owner?: string
    /** When it changed last: a Date or an ISO 8601 string. */
    modifiedAt?: Date | string
    /** The first domain; the Domains column shows only when a row has one. */
    domain?: string
    /** Every domain, the first one included; the rest open from the row's more link. */
    domains?: string[]
  }

  /** Whether a resource serves traffic. */
  export type TableViewResourceStatus = 'Live' | 'Inactive'

  /** One row of the sample resource list. */
  export interface TableViewResource extends TableViewRow {
    /** The first domain, shown in the row. */
    domain: string
    /** Every domain, the first one included. */
    domains: string[]
    /** Whether the resource serves traffic. */
    status: TableViewResourceStatus
    /** Who changed it last. */
    owner: string
    /** When it changed last. */
    modifiedAt: Date
  }

  /** What a row is called, e.g. `{ singular: 'WAF rule', plural: 'WAF rules' }`; written as it reads mid-sentence, acronyms kept. */
  export interface TableViewNoun {
    /** One row, as it reads mid-sentence (`firewall`, `WAF rule`). */
    singular: string
    /** Several rows, as it reads mid-sentence (`firewalls`, `WAF rules`). */
    plural: string
  }

  export interface TableViewProps<Row extends TableViewRow = TableViewRow> {
    /** The rows to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    resources?: Row[]
    /** The page title. */
    title?: string
    /** The one-line description under the title. */
    description?: string
    /** What a row is called, in the buttons, the filter, the empty states and the delete dialog; used as written, so `DNS zone` keeps its acronym. A string is the singular. */
    noun?: TableViewNoun | string
    /** The plural of `noun`; left out, the noun's own plural, or the singular plus `s`. */
    plural?: string
    /** Where the rows live: Create links to `basePath/create`, and a row to `basePath/id` unless `hrefFor` says otherwise. */
    basePath?: string
    /** The page a row's name links to; left out, `basePath/id`. */
    hrefFor?: (row: Row) => string
    /** The collection has never had an item: the `#first-use` slot (render `state/state-first-use` there) replaces the table. Left out, an empty list with no filter counts as first use. */
    firstUse?: boolean
    /** The Documentation link; empty hides it. */
    docsHref?: string
    /** The columns; left out, Name, ID and actions, plus Status, Domains and Last modified when the rows carry them. */
    columns?: TableColumn[]
    /** The filter properties; left out, Name plus Author, Status and Domain when the rows carry them. */
    properties?: FilteringProperty[]
    /** A request is in flight: with no rows it is the first load, with rows a refresh. */
    loading?: boolean
    /** Why the rows could not load: a message or a typed error. A 401 or 403 shows a permission state, a 404 a not-found state, anything else a danger alert with Retry. */
    error?: ResourceErrorInput
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the delete was refused, shown in a danger alert in place of the warning; the dialog stays open and the row stays. */
    deleteError?: string
  }

  const props = withDefaults(defineProps<TableViewProps<TRow>>(), {
    resources: undefined,
    title: 'Resources',
    description: 'View and manage your resources.',
    noun: () => ({ singular: 'resource', plural: 'resources' }),
    plural: '',
    basePath: '/resources',
    hrefFor: undefined,
    firstUse: undefined,
    docsHref: '',
    columns: undefined,
    properties: undefined,
    loading: false,
    error: undefined,
    defaultText: '',
    deleting: false,
    deleteError: ''
  })

  defineSlots<{
    /** What the page shows before the collection has ever had an item; render `state/state-first-use` here. Left empty, a small empty state with Create. */
    'first-use'(): unknown
  }>()

  const emit = defineEmits<{
    create: [event: MouseEvent]
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [event: Event, payload: { value: DropdownMenuItemValue; resource: TRow }]
    delete: [event: Event, resource: TRow]
  }>()

  const source = computed<TRow[]>(
    () => props.resources ?? (props.loading || props.error ? [] : (sampleResources as TRow[]))
  )
  const items = ref([]) as Ref<TRow[]>
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const firstLoad = computed(() => props.loading && items.value.length === 0)
  const blocked = computed(() => firstLoad.value || !!props.error)
  const domains = computed(() => hasDomains(source.value))
  const noun = computed(() => resolveNoun(props.noun, props.plural))
  const copy = computed(() => tableCopy(noun.value, domains.value))
  const columns = computed(() => props.columns ?? defaultColumns(source.value))
  const properties = computed(() => props.properties ?? defaultProperties(items.value))
  const rowHref = (row: TRow) => props.hrefFor?.(row) ?? `${props.basePath}/${row.id}`
  const severityOf = (row: TRow): TagSeverity =>
    row.statusSeverity ?? (row.status === 'Live' ? 'success' : 'neutral')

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
      storageKey: `${nounKey(noun.value)}-table`,
      defaults: { columns: [{ id: 'id', visible: false }], resizableColumns: false }
    },
    url: true
  })

  const tableEl = ref<TableExposed<TRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: `${nounKey(noun.value)}.csv` })
  const emptyList = computed(() => status.value === 'empty' && !props.loading)
  const showFirstUse = computed(() => props.firstUse ?? emptyList.value)
  const showEmpty = computed(() => showFirstUse.value || emptyList.value)
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )

  const pending = ref(null) as Ref<TRow | null>
  const deleteOpen = ref(false)

  const askDelete = (row: TRow) => {
    pending.value = row
    deleteOpen.value = true
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: TRow) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, { value: 'view', resource: row })
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: TRow) => {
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
    if (props.resources !== undefined) return
    items.value = items.value.filter((item) => item.id !== resource.id)
    deleteOpen.value = false
  }

  watch(
    () => props.deleting,
    (now, before) => {
      if (before && !now && !props.deleteError) deleteOpen.value = false
    }
  )
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        :title="title"
        :description="description"
      >
        <template #actions>
          <Button
            v-if="docsHref"
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            :href="docsHref"
            target="_blank"
          />
          <Button
            key="button-2"
            v-if="error || loading || status !== 'empty'"
            :label="copy.create"
            icon="az az-plus"
            variant="primary"
            size="medium"
            :href="`${basePath}/create`"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            :label="copy.filter"
            :loading="loading"
            :disabled="blocked"
            :download-disabled="blocked || !matchingItems.length"
            @refresh="(event: MouseEvent) => emit('refresh', event)"
            @download="exportCsv"
          />
          <section
            :data-empty="empty || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <TableViewError
              v-if="error"
              :error="error"
              :permission-title="copy.permissionTitle"
              :permission-description="copy.permissionDescription"
              :not-found-title="copy.notFoundTitle"
              :not-found-description="copy.notFoundDescription"
              @retry="(event: MouseEvent) => emit('retry', event)"
            />
            <slot
              v-else-if="showFirstUse && $slots['first-use']"
              name="first-use"
            />
            <Card
              key="card-1"
              v-else-if="showEmpty"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  size="medium"
                  class="flex-1"
                  icon="az az-box"
                  :title="copy.emptyTitle"
                  :description="copy.emptyDescription"
                >
                  <template #actions>
                    <Button
                      :label="copy.create"
                      icon="az az-plus"
                      variant="primary"
                      size="medium"
                      :href="`${basePath}/create`"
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
              class="flex-1"
            >
              <template #default>
                <DataTable
                  ref="tableEl"
                  v-bind="tableProps"
                  :loading="loading || fetching"
                  sortable
                  :bordered="false"
                  @row-click="onRowOpen"
                  @row-remove="(_event, row) => askDelete(row)"
                >
                  <template #cell-name="{ row }">
                    <TableCellLink
                      :label="row.name"
                      :to="rowHref(row)"
                      :destination="copy.destination"
                    />
                  </template>
                  <template #cell-id="{ value }">
                    <TableCellId
                      :value="value"
                      :resource="noun.singular"
                    />
                  </template>
                  <template #cell-domain="{ row }">
                    <TableCellLink
                      :label="row.domain ?? ''"
                      :href="`https://${row.domain}`"
                      :more="
                        (row.domains ?? [])
                          .slice(1)
                          .map((label) => ({ label, href: `https://${label}` }))
                      "
                      :noun="{ one: 'domain', other: 'domains' }"
                      copyable
                    />
                  </template>
                  <template #cell-status="{ row }">
                    <TableCellStatus
                      :label="row.status ?? ''"
                      :severity="severityOf(row)"
                    />
                  </template>
                  <template #cell-modifiedAt="{ row }">
                    <TableCellTime
                      :value="row.modifiedAt ?? ''"
                      :author="row.owner"
                    />
                  </template>
                  <template #cell-actions="{ row }">
                    <TableViewRowActions
                      :name="row.name"
                      @select="(event, value) => onRowAction(event, value, row)"
                    />
                  </template>
                  <template #empty>
                    <EmptyState
                      size="medium"
                      icon="az az-filter-off"
                      :title="copy.noMatchTitle"
                      :description="copy.noMatchDescription"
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
    <TableViewDeleteDialog
      v-model:open="deleteOpen"
      :title="copy.deleteTitle"
      :body="copy.deleteBody"
      :phrase="pending?.name ?? ''"
      :deleting="deleting"
      :error="deleteError"
      @confirm="confirmDelete"
    />
  </div>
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

## `lib/column-groups.ts`

```ts
import type { CollectionPreferenceColumn } from '@aziontech/ui/use-collection'

/** One group of the Columns menu; `columns` lists the column ids it owns, ahead of the built-in sorting. */
export interface ColumnGroup {
  /** Stable key of the group. */
  id: string
  /** The group's heading in the menu. */
  label: string
  /** Column ids this group owns. */
  columns?: string[]
}

/** A group with the columns it shows. */
export interface ColumnGroupView {
  /** Stable key of the group. */
  id: string
  /** The group's heading in the menu. */
  label: string
  /** The columns of the group, in the order the table declares them. */
  columns: CollectionPreferenceColumn[]
}

export const GENERAL_GROUP: ColumnGroup = { id: 'general', label: 'General' }
export const SETTINGS_GROUP: ColumnGroup = { id: 'settings', label: 'Settings' }
export const ACTIVITY_GROUP: ColumnGroup = { id: 'activity', label: 'Activity' }

export const DEFAULT_COLUMN_GROUPS: ColumnGroup[] = [GENERAL_GROUP, SETTINGS_GROUP, ACTIVITY_GROUP]

const GENERAL_KEYS = new Set([
  'name',
  'key',
  'id',
  'version',
  'description',
  'domain',
  'subject',
  'repository',
  'email'
])

const ACTIVITY_KEYS = new Set([
  'status',
  'state',
  'modifiedAt',
  'createdAt',
  'deployedAt',
  'expiresAt',
  'lastUsedAt'
])

const builtInGroupOf = (id: string): string => {
  if (GENERAL_KEYS.has(id)) return GENERAL_GROUP.id
  if (ACTIVITY_KEYS.has(id)) return ACTIVITY_GROUP.id
  return SETTINGS_GROUP.id
}

export const groupColumns = (
  columns: readonly CollectionPreferenceColumn[],
  groups: readonly ColumnGroup[] = DEFAULT_COLUMN_GROUPS
): ColumnGroupView[] => {
  const known = new Set(groups.map((group) => group.id))
  const last = groups[groups.length - 1]?.id
  const ownerOf = (id: string): string | undefined => {
    const declared = groups.find((group) => group.columns?.includes(id))?.id
    if (declared) return declared
    const builtIn = builtInGroupOf(id)
    return known.has(builtIn) ? builtIn : last
  }
  return groups
    .map((group) => ({
      id: group.id,
      label: group.label,
      columns: columns.filter((column) => ownerOf(column.id) === group.id)
    }))
    .filter((group) => group.columns.length > 0)
}
```

## `lib/deployments.ts`

```ts
import type { TableColumn } from '@aziontech/ui/data-table'
import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
import type { TagSeverity } from '@aziontech/ui/tag'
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

export const environmentSeverity = (environment: string): TagSeverity =>
  environment === 'Production' ? 'info' : 'neutral'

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

## `lib/table-view.ts`

```ts
import type { TableColumn } from '@aziontech/ui/data-table'
import type { FilteringProperty } from '@aziontech/ui/use-collection'

import type { TableViewNoun, TableViewRow } from '../view-table.vue'

const has = (rows: readonly TableViewRow[], key: keyof TableViewRow) =>
  rows.some((row) => row[key] !== undefined && row[key] !== '')

export const hasDomains = (rows: readonly TableViewRow[]) => has(rows, 'domain')

const optional = (on: boolean, column: TableColumn): TableColumn[] => (on ? [column] : [])

export const defaultColumns = (rows: readonly TableViewRow[]): TableColumn[] => [
  { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
  ...optional(has(rows, 'status'), {
    accessorKey: 'status',
    header: 'Status',
    sortable: true,
    minWidth: 104
  }),
  { accessorKey: 'id', header: 'ID', minWidth: 80, narrow: false },
  ...optional(hasDomains(rows), {
    accessorKey: 'domain',
    header: 'Domains',
    grow: 2,
    narrow: false
  }),
  ...optional(has(rows, 'modifiedAt'), {
    accessorKey: 'modifiedAt',
    header: 'Last modified',
    sortable: true,
    minWidth: 80,
    narrow: false
  }),
  { id: 'actions', type: 'action', hideable: false }
]

const optionsOf = (rows: readonly TableViewRow[], key: 'owner' | 'status') =>
  [...new Set(rows.map((row) => row[key]).filter((value) => value))].map((value) => ({
    value: String(value)
  }))

export const defaultProperties = (rows: readonly TableViewRow[]): FilteringProperty[] => [
  { key: 'name', label: 'Name' },
  ...(has(rows, 'owner')
    ? [{ key: 'owner', label: 'Author', options: optionsOf(rows, 'owner') }]
    : []),
  ...(has(rows, 'status')
    ? [{ key: 'status', label: 'Status', options: optionsOf(rows, 'status') }]
    : []),
  ...(hasDomains(rows) ? [{ key: 'domain', label: 'Domain' }] : [])
]

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export const resolveNoun = (
  noun: TableViewNoun | string,
  plural: string | undefined
): TableViewNoun =>
  typeof noun === 'string'
    ? { singular: noun, plural: plural || `${noun}s` }
    : { singular: noun.singular, plural: plural || noun.plural }

export const nounKey = (noun: TableViewNoun) =>
  noun.plural
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const tableCopy = (noun: TableViewNoun, domains: boolean) => ({
  create: `Create ${noun.singular}`,
  filter: `Filter ${noun.plural}`,
  destination: capitalize(noun.plural),
  emptyTitle: `No ${noun.plural} yet`,
  emptyDescription: domains
    ? `Create your first ${noun.singular} to start serving traffic on your domains.`
    : `Create your first ${noun.singular} to get started.`,
  permissionTitle: `You can't view these ${noun.plural}`,
  permissionDescription: `Your role doesn't include access to ${noun.plural}. Ask an account owner for access.`,
  notFoundTitle: `${capitalize(noun.plural)} not found`,
  notFoundDescription: `This list is no longer available. Check the address or go back to the start.`,
  noMatchTitle: `No matching ${noun.plural}`,
  noMatchDescription: `No ${noun.singular} matches these filters.`,
  deleteTitle: `Delete ${noun.singular}`,
  deleteBody: domains
    ? `The selected ${noun.singular} will be deleted, along with its domains and settings.`
    : `The selected ${noun.singular} will be deleted, along with its settings.`
})
```

## `composables/use-wide-viewport.ts`

```ts
import { onMounted, onScopeDispose, readonly, type Ref, ref } from 'vue'

export function useWideViewport(query = '(min-width: 40rem)'): Readonly<Ref<boolean>> {
  const wide = ref(false)
  let media: MediaQueryList | null = null
  const sync = (event: MediaQueryListEvent): void => {
    wide.value = event.matches
  }
  onMounted(() => {
    media = window.matchMedia(query)
    wide.value = media.matches
    media.addEventListener('change', sync)
  })
  onScopeDispose(() => media?.removeEventListener('change', sync))
  return readonly(wide)
}
```

## `parts/collection-controls.vue`

```ts
<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionColumnPreference,
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '@aziontech/ui/use-collection'

  import type { ColumnGroup } from '../lib/column-groups'
  import ColumnsMenu from './columns-menu.vue'
  import ViewSettings from './view-settings.vue'

  const props = withDefaults(
    defineProps<{
      propertyFilterProps: CollectionPropertyFilterProps
      preferencesProps: CollectionPreferencesProps
      label: string
      loading?: boolean
      disabled?: boolean
      downloadDisabled?: boolean
      columnGroups?: ColumnGroup[]
    }>(),
    {
      loading: false,
      disabled: false,
      downloadDisabled: false,
      columnGroups: undefined
    }
  )

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()

  const setColumns = (columns: CollectionColumnPreference[]) =>
    props.preferencesProps['onUpdate:preferences']({ columns })

  const resetColumns = () =>
    props.preferencesProps['onUpdate:preferences']({ columns: undefined, columnWidths: undefined })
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
      <ColumnsMenu
        :columns="preferencesProps.columns"
        :groups="columnGroups"
        :model-value="preferencesProps.preferences.columns"
        :disabled="disabled"
        @update:model-value="setColumns"
      />
      <ViewSettings
        :preferences="preferencesProps.preferences"
        :disabled="disabled"
        @update:preferences="preferencesProps['onUpdate:preferences']"
        @reset="resetColumns"
      />
    </div>
  </header>
</template>
```

## `parts/columns-menu.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import type {
    CollectionColumnPreference,
    CollectionPreferenceColumn
  } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { useWideViewport } from '../composables/use-wide-viewport'
  import { type ColumnGroup, DEFAULT_COLUMN_GROUPS, groupColumns } from '../lib/column-groups'

  export interface ColumnsMenuProps {
    /** The columns the menu lists: id, label and whether the column always shows. */
    columns: CollectionPreferenceColumn[]
    /** The groups the columns are listed under; a single group reads Toggle columns. */
    groups?: ColumnGroup[]
    /** The trigger's label, and its name while it shows only the icon. */
    label?: string
    /** The list is not ready: the trigger is disabled. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<ColumnsMenuProps>(), {
    groups: () => DEFAULT_COLUMN_GROUPS,
    label: 'Columns',
    disabled: false
  })

  /** Every column in display order with whether it shows; the saved `columns` of the collection preferences. */
  const model = defineModel<CollectionColumnPreference[]>({ default: () => [] })

  const wide = useWideViewport()
  const grouped = computed(() => groupColumns(props.columns, props.groups))
  const shown = computed(
    () => new Set(model.value.filter((column) => column.visible).map((column) => column.id))
  )

  const onSelect = (_event: Event, value: string | number) => {
    const id = String(value)
    model.value = model.value.map((column) =>
      column.id === id ? { id, visible: !column.visible } : column
    )
  }
</script>

<template>
  <DropdownMenu
    side="bottom"
    align="end"
    :disabled="disabled"
    @select="onSelect"
  >
    <DropdownMenu.Trigger>
      <Button
        v-if="wide"
        :label="label"
        icon="az az-columns-3"
        variant="outline"
        size="medium"
        :disabled="disabled"
      />
      <IconButton
        v-else
        icon="az az-columns-3"
        variant="outline"
        size="medium"
        :aria-label="label"
        :disabled="disabled"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Group
      v-for="group in grouped"
      :key="group.id"
      :label="grouped.length > 1 ? group.label : 'Toggle columns'"
    >
      <DropdownMenu.Item
        v-for="column in group.columns"
        :key="column.id"
        type="checkbox"
        :value="column.id"
        :label="column.label"
        :selected="column.locked || shown.has(column.id)"
        :disabled="column.locked"
        :disabled-reason="column.locked ? 'Always shown' : ''"
      />
    </DropdownMenu.Group>
  </DropdownMenu>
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
  import { computed, ref } from 'vue'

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
      defaults: { columns: [{ id: 'id', visible: false }], resizableColumns: false }
    },
    url: true
  })

  const loading = ref(false)
  const empty = computed<boolean>(
    () => !loading.value && (status.value === 'empty' || status.value === 'no-match')
  )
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
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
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
      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            label="Filter deployments"
            :loading="loading"
            :download-disabled="!matchingItems.length"
            @refresh="refresh"
            @download="exportCsv"
          />
          <section
            :data-empty="empty || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <Card
              key="card-1"
              v-if="status === 'empty'"
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <EmptyState
                  size="medium"
                  class="flex-1"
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
              class="flex-1"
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
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { ref } from 'vue'

  import { type Deployment, DEPLOYMENT_STATUS, environmentSeverity } from '../lib/deployments'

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
      <Tag
        :label="value"
        :severity="environmentSeverity(value)"
        size="medium"
      />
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

## `parts/table-view-delete-dialog.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'

  export interface TableViewDeleteDialogProps {
    /** The dialog title and its confirm label. */
    title: string
    /** What deleting removes. */
    body: string
    /** The name to type to confirm. */
    phrase: string
    /** The delete is in flight. */
    deleting: boolean
    /** Why the delete was refused. */
    error: string
  }

  defineProps<TableViewDeleteDialogProps>()

  const open = defineModel<boolean>('open', { default: false })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="title"
    :confirm-label="title"
    :loading="deleting"
    :confirmation-phrase="phrase"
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
      <p class="m-0 text-body-sm text-(--text-muted)">{{ body }}</p>
    </div>
  </ConfirmDialog>
</template>
```

## `parts/table-view-error.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage,
    toResourceError
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  const props = defineProps<{
    error: ResourceErrorInput
    permissionTitle: string
    permissionDescription: string
    notFoundTitle: string
    notFoundDescription: string
  }>()

  const emit = defineEmits<{ retry: [event: MouseEvent] }>()

  const kind = computed(() => resourceErrorKind(props.error))
  const typed = computed(() => toResourceError(props.error))
  const message = computed(() => {
    const text = resourceErrorMessage(props.error) || "The list didn't load."
    const id = typed.value?.requestId
    return id ? `${text} Request ID ${id}.` : text
  })
  const blocked = computed(() =>
    kind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: props.permissionTitle,
          description: props.permissionDescription
        }
      : { icon: 'az az-search', title: props.notFoundTitle, description: props.notFoundDescription }
  )
</script>

<template>
  <Alert
    v-if="kind === 'generic'"
    severity="danger"
    :title="typed?.detail ? (typed.title ?? '') : ''"
    :label="message"
    action-label="Retry"
    @action="(event: MouseEvent) => emit('retry', event)"
  />
  <Card
    v-else
    :padded="false"
    data-testid="table-view-error"
    :data-type="kind"
  >
    <EmptyState
      size="medium"
      :icon="blocked.icon"
      :title="blocked.title"
      :description="blocked.description"
    />
  </Card>
</template>
```

## `parts/table-view-row-actions.vue`

```ts
<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'

  export interface TableViewRowActionsProps {
    /** The row's name, naming the menu. */
    name: string
  }

  defineProps<TableViewRowActionsProps>()

  const emit = defineEmits<{
    select: [event: Event, value: DropdownMenuItemValue]
  }>()

  const actions = [
    { value: 'deploy', label: 'Deploy', icon: 'az az-cloud-upload' },
    { value: 'view', label: 'View details', icon: 'az az-eye' },
    { value: 'duplicate', label: 'Clone', icon: 'az az-copy' }
  ]
</script>

<template>
  <TableCellActions
    :name="name"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuGroup>
      <DropdownMenuItem
        v-for="action in actions"
        :key="action.value"
        :value="action.value"
        :label="action.label"
      >
        <template #leading
          ><i
            :class="action.icon"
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

## `parts/view-settings.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import Popover from '@aziontech/ui/popover'
  import Select from '@aziontech/ui/select'
  import Switch from '@aziontech/ui/switch'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { CollectionPreferencesValue } from '@aziontech/ui/use-collection'
  import { computed, ref, useId, watch } from 'vue'

  export interface ViewSettingsProps {
    /** The saved preferences of the collection: every setting of the panel is read from it. */
    preferences: Required<CollectionPreferencesValue>
    /** The list is not ready: the trigger is disabled. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<ViewSettingsProps>(), { disabled: false })

  const emit = defineEmits<{
    'update:preferences': [value: CollectionPreferencesValue]
    reset: [event: MouseEvent]
  }>()

  const uid = useId()
  const open = ref(false)
  const tipOpen = ref(false)
  watch(open, (isOpen) => {
    if (isOpen) tipOpen.value = false
  })

  const DENSITIES = [
    { value: 'comfortable', label: 'Comfortable' },
    { value: 'compact', label: 'Compact' }
  ]

  const appearance = computed(() => [
    { key: 'columnLines' as const, label: 'Column lines', value: props.preferences.columnLines },
    { key: 'striped' as const, label: 'Row stripes', value: props.preferences.striped },
    { key: 'wrapLines' as const, label: 'Wrap lines', value: props.preferences.wrapLines }
  ])

  const columnSettings = computed(() => [
    {
      key: 'resizableColumns' as const,
      label: 'Resizable columns',
      value: props.preferences.resizableColumns
    },
    {
      key: 'movableColumns' as const,
      label: 'Movable columns',
      value: props.preferences.movableColumns
    }
  ])

  const setDensity = (value: string | undefined) => {
    emit('update:preferences', { density: value === 'compact' ? 'compact' : 'comfortable' })
  }

  const ROW_CLASS =
    'flex min-h-8 cursor-pointer items-center justify-between gap-(--spacing-md) text-label-sm text-(--text-default) pointer-coarse:min-h-11'
  const HEADING_CLASS = 'flex min-h-8 items-center text-label-sm text-(--text-muted)'
</script>

<template>
  <Popover
    v-model:open="open"
    side="bottom"
    align="end"
    :disabled="disabled"
  >
    <Popover.Trigger>
      <Tooltip
        v-model:open="tipOpen"
        content="View settings"
        :disabled="open"
        class="shrink-0"
      >
        <IconButton
          icon="az az-sliders-vertical"
          variant="outline"
          size="medium"
          aria-label="View settings"
          :disabled="disabled"
        />
      </Tooltip>
    </Popover.Trigger>
    <Popover.Content>
      <div
        class="flex w-(--container-2xs) max-w-full flex-col gap-(--spacing-sm) px-(--spacing-md) pt-(--spacing-xs) pb-(--spacing-md)"
      >
        <section
          class="flex flex-col"
          :aria-labelledby="`${uid}-appearance`"
        >
          <p
            :id="`${uid}-appearance`"
            :class="HEADING_CLASS"
          >
            Appearance
          </p>
          <div :class="ROW_CLASS">
            <span>Density</span>
            <div class="w-36 shrink-0">
              <Select
                :model-value="preferences.density"
                :options="DENSITIES"
                size="small"
                aria-label="Density"
                @update:model-value="setDensity"
              >
                <Select.Trigger />
                <Select.Content />
              </Select>
            </div>
          </div>
          <label
            v-for="item in appearance"
            :key="item.key"
            :for="`${uid}-${item.key}`"
            :class="ROW_CLASS"
          >
            <span>{{ item.label }}</span>
            <Switch
              :id="`${uid}-${item.key}`"
              :model-value="item.value"
              @update:model-value="
                (value: boolean) => emit('update:preferences', { [item.key]: value })
              "
            />
          </label>
        </section>
        <div
          role="presentation"
          class="border-t border-(--border-default)"
        />
        <section
          class="flex flex-col"
          :aria-labelledby="`${uid}-columns`"
        >
          <p
            :id="`${uid}-columns`"
            :class="HEADING_CLASS"
          >
            Columns
          </p>
          <label
            v-for="item in columnSettings"
            :key="item.key"
            :for="`${uid}-${item.key}`"
            :class="ROW_CLASS"
          >
            <span>{{ item.label }}</span>
            <Switch
              :id="`${uid}-${item.key}`"
              :model-value="item.value"
              @update:model-value="
                (value: boolean) => emit('update:preferences', { [item.key]: value })
              "
            />
          </label>
        </section>
        <Button
          label="Reset Columns"
          icon="az az-refresh"
          variant="outline"
          size="medium"
          @click="(event: MouseEvent) => emit('reset', event)"
        />
      </div>
    </Popover.Content>
  </Popover>
</template>
```
