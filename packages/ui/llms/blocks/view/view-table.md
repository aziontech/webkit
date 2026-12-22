# ViewTable (`view/view-table`)

> The list page of one resource type, in rows. People find a resource with one filter, sort and page the table, choose its columns, and open, deploy, clone or delete a row. Use it for any first-level list whose items are compared by the same fields; for items known by sight use `view/view-card`.

- Surface: app
- Source: `blocks/view/view-table/view-table.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-table")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DataTableSkeleton`, `DropdownMenuGroup`, `DropdownMenuItem`, [EmptyState](../../components/empty-state.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [StatusIndicator](../../components/status-indicator.md), `TableCellActions`, `TableCellCategory`, `TableCellId`, `TableCellLink`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), `use-collection`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`

## Asked as

list; list page; resource list; module list; index page; resources index; list with filters; workloads list; listagem; lista de recursos; página de listagem; resource table; data table; table; sortable table; paginated table; table with copy id; listing table; tabela de listagem; tabela; tabela de recursos; tabela paginada; list controls; filter bar; search and filter; table toolbar; filter chips; column visibility; filtros; barra de filtros; busca e filtro; table view; index table; visualização em tabela; property filter; filter tokens; collection preferences; columns menu; column groups; view settings; table preferences; saved preferences; filters in the url; shareable filters; use collection; filtro por propriedade; preferências da tabela; filtros na url; deployments list; deployment history; lista de deploys; histórico de deploys; server-side list; column cannot be filtered; filter not supported; export not available; download csv disabled; coluna sem filtro; exportação indisponível; columna sin filtro; exportación no disponible; lista paginada en el servidor; generic list page; first use; permission denied list; lista genérica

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
- H. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)
- I. Delete confirmation — `ConfirmDialog`, `Alert` (required)
- J. No matching resources — `ListState`, `Button` (required)
- K. Failed and empty listing — `ListState`, `Card`, `EmptyState`, `Button` (required)
- L. Deployments list — `PageHeader`, `CollectionControls`, `ListState`, `ConfirmDialog` (optional)

What each part takes: [view-table/api.md](view-table/api.md#building-blocks).

## Data

The block takes its records through props, or a `fetch` function in server mode, and emits every action; it calls no API of its own. `TableViewRow`, `TableViewResource`, `TableViewNoun`, `TableViewLabels` and `TableViewProps` are exported from `view-table.vue`, and `sample.ts` holds the sample rows the block renders when `resources` and `fetch` are left out (and never while `loading` or `error` is set). The page never imports it statically: only when there is nothing else to show does it load the file with `import('../sample')` (`composables/use-sample.ts`) and hold its loading state until the rows arrive, so an app that passes `resources` or `fetch` never downloads the sample. With the sample, a confirmed delete drops the sample row itself so the preview works; with `resources`, the row stays until the app passes the list without it. The filter row is the public `CollectionControls` component, and the row menu is `parts/resource-row-actions.vue` (`ViewTableRowActionsProps`), so a shared engine that renders many resources on this page passes each its own label and menu.

Prop: `resources`, `title`, `description`, `noun`, `plural`, `basePath`, `hrefFor`, `firstUse`, `docsHref`, `columns`, `properties`, `loading`, `error`, `defaultText`, `deleting`, `deleteError`, `fetch`, `exportAll`, `filterableKeys`, `labels`.

Event: `create`, `refresh`, `retry`, `row-action`, `delete`.

`DeploymentsPage` takes `deployments`, `loading`, `error`, `docsHref`, `promoting`, `promoteError` and `labels`, and emits `refresh`, `retry`, `open`, `redeploy` and `promote`, the last three with the DOM event first and the run second. It queues, promotes and navigates nothing itself. The Deployments variant plays the app from the sample runs in memory: Redeploy queues a run at the top and Promote makes the run current, each with a toast.

`toResourceError` keeps the status, the title, the message and the request ID of what the request threw, so a 403 reads as the permission state and a 404 as the not-found state. Pass a sentence of your own instead when the API's messages are not written for people.

Then you may delete `sample.ts`, `composables/use-sample.ts`, `lib/sample-fetch.ts` and their use in `view-table.vue`. `parts/deployments-page.vue` uses `useSample` too: delete that part with `parts/deployments-table.vue` and `lib/deployments.ts` when the app has no deployments list, or pass it your own runs and remove `useSample` there as well. A list too large for the browser passes `fetch` instead of `resources` (the Server state): the server pages, filters and sorts, offers in the filter only what it applies, and the page keeps every state. A console with many resources builds each one's `fetch`, noun, columns and copy from one `ResourceDefinition` (`@aziontech/ui/utils/resource-definition`), written by a person per resource.

Every prop, event and type, with the go-live code: [view-table/api.md](view-table/api.md#data).

## Live on API v6

In full on the API page: [view-table/api.md](view-table/api.md#live-on-api-v6).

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
- **Failed load:** the title names the list, e.g. "Couldn't load the resources"; the message says what to do, e.g. "Check your connection and try again." `ListState` draws "Try again" from the locale catalog.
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

- `Default` — primary (the files below)
- `Loading` — Use while the first request runs: pass `loading` with no rows. A refresh keeps the rows on screen.
- `Empty` — Use when the account has no resources: pass `[]`. The list keeps its heading and offers the one Create.
- `NoMatch` — Use to check a filter that hides every row: the filter stays and Clear filters brings the rows back.
- `Error` — Use when the list could not load: pass the message in `error`, and answer `retry`.
- `Forbidden` — Use when the API answers 401 or 403: pass the typed error, and the page says who can give access.
- `Server` — Use for a list too large for the browser: pass `fetch`, and the server filters, sorts and pages.
- `Deployments` — Use for the deployments of a project: the same list with run status, Redeploy and Promote to production.

Each variant is the same screen in another state: `get_block("view/view-table", { variant })`, or the file under `blocks/view/view-table/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-table`, or read every file on [view-table/code.md](view-table/code.md).

- `blocks/view/view-table/view-table.vue` (`Default`)
- `blocks/view/view-table/composables/use-row-delete.ts`
- `blocks/view/view-table/composables/use-sample.ts`
- `blocks/view/view-table/lib/deployments.ts`
- `blocks/view/view-table/lib/resource-table.ts`
- `blocks/view/view-table/lib/sample-fetch.ts`
- `blocks/view/view-table/lib/table-copy.ts`
- `blocks/view/view-table/parts/deployments-page.vue`
- `blocks/view/view-table/parts/deployments-table.vue`
- `blocks/view/view-table/parts/resource-delete-dialog.vue`
- `blocks/view/view-table/parts/resource-row-actions.vue`
- `blocks/view/view-table/parts/table-view-error.vue`
- `blocks/view/view-table/parts/table-view-state.vue`
- `blocks/view/view-table/sample.ts`
