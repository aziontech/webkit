# Table view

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
