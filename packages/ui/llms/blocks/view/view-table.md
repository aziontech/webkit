# ViewTable (`view/view-table`)

> The list page of one resource type, in rows. People find a resource with one filter, sort and page the table, choose its columns, and open, deploy, clone or delete a row. Use it for any first-level list whose items are compared by the same fields; for items known by sight use `view/view-card`.

- Surface: app
- Source: `blocks/view/view-table/view-table.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-table")`
- Components: [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DataTableSkeleton`, [EmptyState](../../components/empty-state.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [ResourceActions](../../components/resource-actions.md), [StatusIndicator](../../components/status-indicator.md), `TableCellCategory`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), `use-collection`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`

## Asked as

66 request phrases: [view-table/api.md](view-table/api.md#asked-as).

The list page of one resource type, in rows. The user lands here from the sidebar to find one resource among many, and leaves by opening it, acting on it or creating a new one. One `useCollection` call holds the filter, the sort, the page and the saved preferences, so the page is one heading over the controls row and the table it narrows.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. Its width, its inset and the space above the list come from the theme utilities `layout-column`, `layout-boundary` and `layout-section-start`; keep them on the copy.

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

- A. Page heading — `PageHeader`, `Button` (required)
- B. Property filter — `CollectionControls` (required)
- C. Listing actions — `CollectionControls` (required)
- D. Columns menu — `CollectionControls` (required)
- E. View settings — `CollectionControls` (required)
- F. Resource table — `Card`, `DataTable`, `DataTableSkeleton`, `DataTablePagination` (required)
- G. Cell presets — `TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellTime` (optional)
- H. Row actions — `ResourceActions` (required)
- I. Delete confirmation — `ConfirmDialog` (required)
- J. No matching resources — `ListState`, `Button` (required)
- K. Failed and empty listing — `ListState`, `Card`, `EmptyState`, `Button` (required)
- L. Deployments list — `PageHeader`, `CollectionControls`, `ListState`, `ConfirmDialog` (optional)

What each part takes: [view-table/api.md](view-table/api.md#building-blocks).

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
| `logsHref` | `(row) => string` | Builds the Events page filtered to a row over the last 15 minutes; adds View logs to its … menu. Left out, the item is hidden. |
| `metricsHref` | `(row) => string` | Builds the Metrics page filtered to a row; adds View metrics after View logs. Leave it out when Metrics cannot filter by that kind of resource. |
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

## Do

- Run the whole list on one `useCollection` call and bind its props with `v-bind`; let it own the filter, sort, page and preferences.
- Keep the controls row and the table in one band at the group gap; the heading sits one section step above.
- Set `url: true` so the tokens, the sort and the page live in the query string and a filtered list can be shared or reloaded.
- Give the list a `storageKey` of its own and lock the column that names the row.
- Keep the Columns menu and View settings the last controls of the row (`preferences-type="menus"`), the columns grouped under General, Settings and Activity, and every control on the row medium.
- Branch on `status`: `loading` shows the table's skeleton rows, `error` and `empty` swap the table for the `ListState` of its card, `no-match` fills the table's `#empty` slot with Clear filters.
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

In full on the API page: [view-table/api.md](view-table/api.md#copy).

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

- Default: the resources with the filter, the sort, the pages and the preferences wired.
- Loading: `loading` with no `resources`. The heading stays, the filter, Download CSV, Columns and View settings are disabled, Refresh spins and the table shows its skeleton rows.
- Empty: `resources` is `[]`, for a list with no first-use screen. The heading and the controls stay, and the empty state holds the one Create; Documentation stays in the heading.
- NoMatch: `default-text="kubernetes"`, a search that matches no resource. The heading and the controls stay, and the table's empty slot says No matching resources with Clear filters.
- Error: `error` is a message. The heading and the disabled controls stay, and the failed state takes the table's place with the message and Try again. Every view block follows one rule: the filter stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
- Forbidden: `error` with status 401 or 403. The card says "You can't view these resources" and who can give access, with no Try again.
- Server: the same page fed by `fetch` and `exportAll` (here in-memory answers over the sample, `lib/sample-fetch.ts`). The table shows the server's page and total, and Download CSV writes every matching resource.
- Deployments: the runs of every project, newest first, with Redeploy and Promote to production in the row menu.

Also handled, with no variant of their own:

- Not found: `error` with status 404 or 410 shows the same card as Forbidden, with "Resources not found".
- First use: a collection that never had an item renders the `#first-use` slot (`state/state-first-use`) in place of the table.
- Refresh: `loading` with rows keeps them on screen and spins only the Refresh button.
- Deleting and a refused delete: `deleting` spins Delete in the open dialog, and `deleteError` shows the reason there while the row stays.
- A server list with no full export: `fetch` without `exportAll`; the button reads Download this page as CSV.
- A column the server cannot filter: `filterableKeys`; the column stays, and a note under the controls names it.

## Related

- `view/view-card`: the same collection, rendered as selectable cards.
- `create/create-page`: where the Create action leads for a short form.
- `create/create-drawer`: create without leaving the list when the form is three fields or fewer.
- `detail/detail-resource`: where a row name leads.
- `edit/edit-delete-dialog`: the dialog behind the row menu's Delete.
- `state/state-first-use`: the module before its first resource.
- `DataTable` and `useCollection`: the table this page wraps and the state behind it; see `skills/azion-ui-tables` and `skills/azion-ui-lists`.

## Variants

`Default` (primary) · `Loading` · `Empty` · `NoMatch` · `Error` · `Forbidden` · `Server` · `Deployments`. What each one shows: [view-table/api.md](view-table/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-table`, or read every file on [view-table/code.md](view-table/code.md).
