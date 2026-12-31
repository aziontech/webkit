# ViewQueryEditor (`view/view-query-editor`)

> A SQL database in the browser: the Tables tab browses and edits rows, the Editor tab runs statements and shows the results. Its parts import a CSV file and create a database. Use it when people work on data by hand. For a log of events over time, use `view/view-events-explorer`.

- Surface: app
- Source: `blocks/view/view-query-editor/view-query-editor.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-query-editor")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), `FieldError`, [FileDropzone](../../components/file-dropzone.md), [FileTokenGroup](../../components/file-token-group.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [ResourceActions](../../components/resource-actions.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SelectionBar](../../components/selection-bar.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Sidebar](../../components/sidebar.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), `TableCellCategory`, [Tabs](../../components/tabs.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-enter-from`, `use-entry-focus`, `use-file-picker`, `use-leave-guard`, `use-shortcuts`, `utils/csv`
- Skills: `azion-ui-layout`, `azion-ui-tables`, `azion-ui-states`

## Asked as

query editor; sql editor; run query; query results; sql query page; query history; sql code editor; código sql; editor de consultas; editor sql; executar consulta; sql database; database tables; database detail; table schema; data grid; sql templates; banco de dados; banco de dados sql; tabelas do banco; create database; criar banco de dados; table rows; linhas da tabela; import csv; import data; csv import; importar csv; importar dados; tables not available

The workspace of one SQL database. The user comes here to see which tables exist, read and edit a table's rows or its definition, and write and run queries against the data. Two tabs share one layout: a resizable side panel that lists things (tables, or past queries) beside a working pane that shows the one in use.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. The editor is a workspace: its root carries `data-layout-fill`, so the layout's `main` stops scrolling, the root fills it, and the side panel, the rows, the editor and the results each scroll on their own at every width (`h-dvh` only sizes a standalone preview). CreateDatabase is a focused create page with its own header and no rail, rendered outside it.

## When to use

- A database resource opens on its tables and an editor that runs SQL against them.
- Users switch between browsing data (rows, columns, constraints) and writing queries without leaving the resource.
- Results need both a table view and the raw JSON, with paging over large result sets.

## When not to use

- A first-level list of databases: use `view/view-table`.
- Rows of a resource that are not a SQL table (variables, records): use `detail/detail-dns-zone`.
- Editing a function or configuration as code: use `edit/edit-function`.
- Files and folders of a storage resource: use `view/view-file-browser`.
- Events explored over time: use `view/view-events-explorer`.

## Building blocks

- A. Page tabs — `PageTabs`, `Tabs` (required)
- B. Tables panel — `Sidebar`, `Tooltip`, `IconButton`, `Input`, `ResourceActions` (required)
- C. Empty database — `EmptyState`, `Button` (required)
- D. Table data — `ToggleGroup`, `Input`, `Button`, `Tooltip`, `IconButton`, `DataTable` (required)
- E. Table definition — `Button`, `Card`, `DataTable`, `TableCellCategory` (optional)
- F. Query history — `Sidebar`, `Input`, `DropdownMenu` (required)
- G. Editor — `Button`, `CodeEditor` (required)
- H. Results — `Input`, `ToggleGroup`, `Tooltip`, `IconButton`, `DataTable`, `CodeBlock`, `Skeleton`, `Alert`, `EmptyState` (required)
- I. Templates drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `Input`, `Item` (optional)
- J. Bulk row delete — `SelectionBar`, `Button`, `ConfirmDialog` (optional)
- K. Create database page — `Input`, `Button` (optional)
- L. Import data from CSV — `Drawer`, `Alert`, `DataTable`, `Button` (optional)
- M. Shortcut keycap — `Kbd` (optional)

What each part takes: [view-query-editor/api.md](view-query-editor/api.md#building-blocks).

## Data

The block takes its records through props and emits every action; it fetches nothing and runs no SQL. `QueryEditorTable`, `QueryEditorHistoryEntry`, `QueryEditorResult` and `QueryEditorProps` are exported from `view-query-editor.vue`, and `sample.ts` holds the tables, the history, the statement and the templates the preview and the variants pass. With `tables` left out the page says No tables yet; with `history` left out, No queries yet; with `sql` left out the editor is blank; with `templates` left out the drawer says No templates yet.

| Prop | Type | What it does |
| --- | --- | --- |
| `name` | `string` | The database name, the page's visually hidden `h1` above the tabs (a tab heading is an `h2`). |
| `tables` | `QueryEditorTable[]` | The tables with their columns and rows. Pass `[]` for a database with none. |
| `history` | `QueryEditorHistoryEntry[]` | Past queries, newest first. |
| `result` | `QueryEditorResult \| null` | What the last run returned: `rows`, an `error` on a line, or a `message`. Left out, Results reads Ready to execute. |
| `loading` | `boolean` | The tables and rows are loading: `Skeleton` lines hold the side panel, and the pane while `tables` is empty; the rows table shows its loading state. |
| `running` | `boolean` | A query is in flight: Run query spins, the editor locks and `Skeleton` lines hold Results. |
| `error` | `string` | Why the tables or the selected table's rows failed to load, shown in the danger `Alert` with Try again; with `tables` empty it takes the whole pane. |
| `tablesUnavailableReason` | `string` | Why the tables cannot be listed; set, the Tables tab draws Tables not available with Open editor and Try again, and `tables` is ignored. |
| `defaultTableView` | `'data' \| 'definition'` | The view of the selected table the pane opens on. |
| `defaultSelectedKeys` | `string[]` | Rows selected when the page opens, by row key. |
| `templates` | `QueryEditorTemplate[]` | The SQL quick templates the drawer offers (`title`, `description`, `icon`, `sql`), so an app supplies and translates its own. |
| `defaultTemplatesOpen` | `boolean` | The SQL quick templates drawer starts open. |
| `v-model:tab` | `'tables' \| 'editor'` | The open tab. |
| `v-model:table` | `string \| null` | The id of the open table; the first table when `null`. |
| `v-model:sql` | `string` | The statement in the editor. |
| `defaultSearch` | `string` | The table search the side panel opens with. |
| `defaultRowFilter` | `string` | The row filter the Data view opens with. |
| `createTableDisabledReason` | `string` | Why creating a table is unavailable; set, Create table (side panel and empty database) stays focusable, disabled, with this text as its reason. |
| `insertRowDisabledReason` | `string` | Why inserting a row is unavailable; set, Insert and Insert row stay focusable, disabled, with this text as their reason. |
| `importCsvDisabledReason` | `string` | Why importing a CSV file is unavailable; set, Import data from CSV is disabled with this text as its reason and a dropped file is ignored. |
| `addColumnDisabledReason` | `string` | Why adding a column is unavailable; set, Add column stays focusable, disabled, with this text as its reason. |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in the dialog, which stays open for another try. |
| `eventsHref` | `string` | The Events page filtered to this database over the last 15 minutes; shows View in Events in the … menu that ends the tabs line. Left out, the menu is hidden. |
| `labels` | `QueryEditorLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `run` | `(event, sql)` | Run query, Refresh results, or Run query in a history row's menu. |
| `refresh-tables` | `(event)` | Refresh tables in the side panel, or Try again in the Tables not available state. |
| `create-table` | `(event)` | Create table, in the side panel or the empty database. |
| `delete-table` | `(event, table)` | Delete table in a table's menu, once the table name is typed in its `ConfirmDialog`. |
| `refresh` | `(event)` | Refresh in the Data toolbar. |
| `retry` | `(event)` | Try again in the error alert of the pane or the rows. |
| `insert-row` | `(event, table)` | Insert, or Insert row on an empty table. |
| `import-csv` | `(event, table)` | Import data from CSV on an empty table. |
| `add-column` | `(event, table)` | Add column in the Definition view. |
| `delete-rows` | `(event, { table, rows })` | A confirmed Delete row or Delete N rows; the rows stay until your page removes them. |
| `delete-query` | `(event, entry)` | A confirmed Delete query; the entry stays until your page removes it. |
| `download-results` | `(event, result)` | Download results. |

To go live, render the block from a page that owns the database and the query runner:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { deleteQuery, deleteRows, deleteTable, useDatabaseTables, useQueryRunner } from '@/api'
  import ViewQueryEditor from './view-query-editor.vue'

  const { tables, pending, error, refresh } = useDatabaseTables()
  const { history, run, running, result } = useQueryRunner()
  const loadError = "Could not load the tables. Check your connection and retry."
  const deleting = ref(false)
  const deleteError = ref('')
  const onDelete = async (request: Promise<void>) => {
    deleting.value = true
    deleteError.value = ''
    try {
      await request
      await refresh()
    } catch {
      deleteError.value = 'Could not delete it. Nothing was changed; try again.'
    }
    deleting.value = false
  }
</script>

<template>
  <ViewQueryEditor
    :tables="tables ?? []"
    :history="history"
    :result="result"
    :loading="pending"
    :running="running"
    :error="error ? loadError : ''"
    @run="(_event, sql) => run(sql)"
    @refresh-tables="refresh"
    :deleting="deleting"
    :delete-error="deleteError"
    @retry="refresh"
    @delete-table="(_event, table) => onDelete(deleteTable(table))"
    @delete-rows="(_event, { table, rows }) => onDelete(deleteRows(table, rows))"
    @delete-query="(_event, entry) => onDelete(deleteQuery(entry))"
  />
</template>
```

Then you may delete `sample.ts` with the variants: the page imports neither.

### When a value is missing

| Block field | When there is none |
| --- | --- |
| `QueryEditorColumn` (`type`, `primaryKey`, `notNull`) | the column shows its name with no type or key |
| `QueryEditorTable.rows` | the rows table shows its loading and error states |
| `history` (`QueryEditorHistoryEntry`) | the app keeps it, per database and person |

When the app cannot list the tables of the database, pass `tables-unavailable-reason` (TablesUnavailable) so the Tables tab says they are not available, and open the page on the Editor tab (`v-model:tab="editor"`) so the editor and its history work at once. Do not pass `[]` as if the database were empty: No tables yet and Create table would claim a fact the page does not know.

## Do

- Keep both tabs on the same layout: side panel to list, working pane to act.
- Let the side panel resize and collapse, and keep its width when the user switches tabs.
- Make the editor read-only and disable its toolbar while a query runs, and show Run query loading.
- Show the outcome of a run in the Results band: the rows, a success `Alert` with what ran, or a danger `Alert` with why it failed.
- Offer JSON beside Table for results, so the raw shape is one click away.
- Delete table asks for the table name (`ConfirmDialog` `confirmation-phrase`, the `edit/edit-delete-dialog` rule) before it emits `delete-table`; row deletes ask in a `ConfirmDialog` first.
- Mark the page root with `data-layout-fill` (every variant but CreateDatabase), so the panes scroll on their own instead of the page.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't open a separate page for a table or a query; they open in the pane.
- Don't run a query on every keystroke; Run query is the only trigger.
- Don't hide the tabs when the database is empty.
- Don't put a second primary action in a pane; Insert on Data and Run query on Editor are the only ones.
- Don't let the results scroll the page sideways; they scroll inside their band.
- Don't size the root with `calc(100dvh - …)`; `data-layout-fill` fits it to the layout's `main`.

## Copy

In full on the API page: [view-query-editor/api.md](view-query-editor/api.md#copy).

## Accessibility

- The layout owns the one `main` landmark; the tabs are a real tab list, so arrow keys move between Tables and Editor.
- Each side `Sidebar` is named (Tables, Query history) with its own collapse, expand and resize labels.
- The `CodeEditor` has the `aria-label` "SQL editor"; its markers are listed in its problems list as text, not by colour.
- Every icon-only button has an `aria-label` that matches its `Tooltip`; the rows table is named `Rows of <table>` and its selection checkboxes come from `DataTable`, named per row.
- On Create database, the Name error is the input's `aria-describedby` and focus returns to the input after a failed submit.
- `ToggleGroup`s are named ("Table view", "Result view") and each paged table names its own pagination.
- The templates drawer traps focus while open and closes on Escape.
- In the import drawer each mapping `Select` is named `Table column for <CSV column>`, the mapping and the per-line errors are named lists, and changing a mapping announces the new ready count through the page announcer.
- `⌘ Enter` (`Ctrl Enter` off Apple) runs the query from anywhere on the page, the SQL editor included, plain or Monaco (CodeEditor stops Monaco's own binding and hands the press to the page, so the one `useShortcuts` binding runs; do not also bind the editor's `submit`), where a bare `Enter` stays a new line; it does nothing while a query runs. Run query carries `aria-keyshortcuts` and a `Kbd` keycap.
- Create database opens with focus in the Name field (not on a touch screen, where it would open the on-screen keyboard), and `⌘ Enter` (`Ctrl Enter` off Apple) submits it from any field, the same as Create database.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Import data drawer, the same as Insert rows, and does nothing while the rows are inserted; Insert rows carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Tables: the Tables tab with the tables listed in the side panel and the selected table's Data view in the pane (`tables`).
- Schema: `defaultTableView="definition"`, the Definition view of customers, with the Columns heading, Add column and a card of column name, type and constraints.
- NoTables: `:tables="[]"`, a database with no tables; the side panel says so and the pane shows the Create table empty state.
- TablesUnavailable: `tablesUnavailableReason` set, the tables cannot be listed; the side panel and the pane say Tables not available, the pane gives the reason with Open editor and Try again, and nothing offers Create table.
- Query: `tab="editor"` with `sql`, `history` and `result`, the Editor tab after a query ran, with the history in the side panel, the statement in the editor and its rows in Results.
- Templates: `tab="editor"` and `defaultTemplatesOpen`, the Editor tab before anything ran, with Results ready to execute and the SQL quick templates drawer open over it.
- Loading: `loading`, the tables list and the selected table's rows are loading; `Skeleton` lines hold the side panel and the rows table shows its loading state.
- ImportCsv: the empty subscribers table with the import drawer open on a seven-row file: `plan_name` still on Skip (Insert asks to map `plan`), `referrer` skipped, three lines with errors (a non-boolean, an empty required email, a date that does not parse).
- CreateDatabase: the create database page with its Name and Active fields; try `acme-store` for the name conflict and a name starting with `offline` for the failed request.
- Error: `error`, the selected table's rows did not load; the Data view shows a danger `Alert` that names the table and offers Try again.
- NoMatch: `defaultSearch="kubernetes"`, a table search that matches no table; the side panel says no tables match with Clear search and the pane keeps the selected table.
- Rows selected (any variant with rows): `defaultSelectedKeys` selects rows when the page opens; the selection bar counts them and offers Clear selection and Delete, which asks first. A long table is paged 25 rows at a time.
- Row filter with no match (any variant with rows): `defaultRowFilter`; the Data toolbar keeps the filter and the rows table says No rows match with Clear filter.

## Related

- `view/view-table`: the database list this workspace is opened from.
- `edit/edit-delete-dialog`: the dialog behind Delete table.
- `edit/edit-function`: editing code that is not a query.
- `edit/edit-schema`: the Create table, Add column, Add row, Alter column and Truncate table drawers and dialogs behind this page's buttons.
- `state/state-form-validation` (SectionRejected): the rule the Create database name conflict follows.
- `detail/detail-dns-zone`: records of a resource without SQL.
- `DataTable`: the definition and results tables; see `skills/azion-ui-tables` and `skills/azion-ui-layout`.

## Variants

`Tables` (primary) · `Schema` · `NoTables` · `TablesUnavailable` · `NoMatch` · `Query` · `Templates` · `Loading` · `Error` · `ImportCsv` · `CreateDatabase`. What each one shows: [view-query-editor/api.md](view-query-editor/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-query-editor`, or read every file on [view-query-editor/code.md](view-query-editor/code.md).
