# ViewQueryEditor (`view/view-query-editor`)

> The query editor page (the app passes the Databases breadcrumb to the layout): the Tables and Editor tabs, each pairing a resizable, collapsible `Sidebar` (288px at rest) with a working pane. On Editor the panel holds the query history and the pane stacks the Run query, Prettify and Templates toolbar, the SQL `CodeEditor`, and the Results band (rows paged in a `DataTable`, or JSON in a copyable `CodeBlock`); on Tables the panel lists the tables as option `Item` rows and the pane holds the selected table with its Data and Definition switch, its rows in a paged, selectable `DataTable`. A database with no tables shows the Create table empty state, and the Templates button opens the SQL quick templates drawer. Its page-level parts are `PageTabs`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main; CreateDatabase is a focused create page with its own header and no rail, rendered outside it. Its root carries data-layout-fill (every variant but CreateDatabase), so the main stops scrolling and the panel, the rows, the editor and the results scroll on their own.

- Surface: app
- Source: `blocks/view/view-query-editor/view-query-editor.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-query-editor")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), `FieldError`, [FileDropzone](../../components/file-dropzone.md), [FileTokenGroup](../../components/file-token-group.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SelectionBar](../../components/selection-bar.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Sidebar](../../components/sidebar.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), `TableCellCategory`, [Tabs](../../components/tabs.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-enter-from`, `use-file-picker`, `use-leave-guard`, `use-shortcuts`, `utils/csv`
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

### A. Page tabs — `PageTabs`, `Tabs` (required)

`PageTabs` bound with `v-model` holds two `Tabs.Trigger`s, Tables and Editor. The tabs are the page's top level; each one swaps the side panel and the working pane together.

### B. Tables panel — `Sidebar`, `Tooltip`, `IconButton`, `Input`, `DropdownMenu` (required)

A resizable, collapsible start `Sidebar` named Tables, 288px at rest. Below `md` it starts collapsed (set on mount, so the server render matches) in every state, the empty database included, and when reopened it slides over the pane as an overlay (with a `--spacing-2xl` strip of the pane still showing) instead of pushing it aside, so the pane always keeps the width of the phone; the same holds for the Editor tab's query history. While it is collapsed below `md`, an outlined small Tables `Button` leads the open table's header (an outlined History `Button` leads the Editor toolbar) and reopens it, and picking a table closes it again, so a phone always sees how to switch tables. Its header carries Refresh tables and Create table `IconButton`s, each named by a `Tooltip`, over a Search tables `Input`. Each table row is an `Item` (`clickable`, `variant="option"`, `aria-pressed` on the open table) that opens it in the pane, beside an `Actions for <table>` `DropdownMenu` with Delete table. While the tables load, `Skeleton` lines hold the list in a `ListState` `loading` slot; a search that matches nothing shows the same `ListState`'s no-match state with Clear search.

### C. Empty database — `EmptyState`, `Button` (required)

A database with no tables replaces the pane with a `Card` holding an `EmptyState` (No tables yet) and a secondary Create table `Button`. The side panel says the same thing in its own words; the tabs stay.

A database whose tables cannot be listed (`tablesUnavailableReason` set; the database does not answer the schema catalog query) is a different fact, drawn differently: the pane's `EmptyState` reads Tables not available with the reason as its description, a secondary Open editor `Button` that switches to the Editor tab (queries still run there) and an outlined Retry that emits `refresh-tables`. The side panel says Tables not available, its search turns off and its Create table leaves, because a table created from here could not be shown. Never pass `tables` `[]` for this case: No tables yet and Create table would claim a fact the page does not know.

### D. Table data — `ToggleGroup`, `Input`, `Button`, `Tooltip`, `IconButton`, `DataTable` (required)

The pane opens with the table name and a `ToggleGroup` switching Data and Definition. Data has a Filter rows `Input`, an outlined Sort `Button`, a Refresh `IconButton` and the primary Insert `Button`, over the rows. The rows are a compact `DataTable` (`row-key="__k"`, `selectable`, `sortable`, `paginated` at 25 rows with 25, 50 and 100 per page) named `Rows of <table>`: one column per table column with a `header-<name>` slot that shows the name, its type muted and a key on the primary key, a `cell-<name>` slot that renders values in the code font and `NULL` in muted italics, and a trailing action column with a Delete row `IconButton` that asks in a small `ConfirmDialog` (`Delete row`, the table named in the sentence) before the row goes. Sorting by a header sorts the loaded rows; selection resets when another table is picked. An empty table fills the `#empty` slot with a small `EmptyState` holding Insert row and Import data from CSV, and a CSV dropped on it emits `import-csv` with the drop event (the files are on `event.dataTransfer`), as the button does with its click; a filter that matches nothing shows a `ListState` (`size="medium"`) named with the filter text and a Clear filter button. Each Delete row button names its row (`Delete row 3`).

### E. Table definition — `Button`, `Card`, `DataTable`, `TableCellCategory` (optional)

Definition shows a Columns heading with an Add column `Button`, over a flush `Card` holding a `DataTable` of the column name, its type as a `TableCellCategory` chip, and its constraints.

### F. Query history — `Sidebar`, `Input`, `DropdownMenu` (required)

On Editor the start `Sidebar` is named Query history, with a Search queries `Input` and one row per past query showing the statement on one line. Each row has a Query actions `DropdownMenu` with Run query and Delete query.

### G. Editor — `Button`, `CodeEditor` (required)

A toolbar with the primary Run query `Button` (`:loading` while it runs) and outlined Prettify and Templates `Button`s, over a `CodeEditor` (`language="sql"`, `path="query.sql"`, 14rem) named SQL editor. The plain editor ships by default; pass `loader` with `() => import('monaco-editor')` to get Monaco with SQL highlighting, themed from the tokens. While a query runs the editor is read-only and Prettify and Templates are disabled. A statement the database rejects puts an error marker on its line (`markers`) as well as the danger `Alert` in Results.

### H. Results — `Input`, `ToggleGroup`, `Tooltip`, `IconButton`, `DataTable`, `CodeBlock`, `Skeleton`, `Alert`, `EmptyState` (required)

A Results band with its own search `Input`, a `ToggleGroup` switching Table and JSON, and Refresh, Download and Columns `IconButton`s named by `Tooltip`s. A SELECT shows its rows in a `DataTable` paged at 50 (10, 25, 50 and 100 per page), and JSON shows them in a copyable `CodeBlock`; any other statement shows a success `Alert` with what ran; a statement the database rejects shows a danger `Alert` with the reason and what to do (`The statement wasn't executed: near "SELEC", a syntax error. Check the statement and run it again.`), and the statement stays in the editor; before anything runs an `EmptyState` reads Ready to execute, and while a query runs `Skeleton` lines hold the band. The page announcer (`useAnnouncer`) reads the outcome (`3 rows returned.` or the error).

### I. Templates drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `Input`, `Item` (optional)

Templates opens a large right `Drawer` titled SQL quick templates with a one-line description, a Search templates `Input` and one outlined clickable `Item` per snippet (a `ListState` no-match state with Clear search when none matches). Choosing a card loads its SQL into the editor and closes the drawer.

### J. Bulk row delete — `SelectionBar`, `Button`, `ConfirmDialog` (optional)

On a narrow table (below `--container-sm`) the row Delete column is `narrow: false`: no frozen column covers half of a data column while the grid scrolls sideways, and a phone deletes rows through the selection bar. With rows selected, a `SelectionBar` docks at the bottom of the Data pane on the inverted surface: `2 selected`, Clear selection, and an outlined `Delete 2 rows` `Button` at its end. The toolbar never moves, so a second tap meant for Sort cannot land on Delete; Clear selection returns focus to the grid's header checkbox. TableData opens with two rows selected (`defaultSelectedKeys`). Delete N rows asks first in a small `ConfirmDialog` naming the count and the table; confirming removes the rows from the table and emits `delete-rows`; the page sends the request and raises the success toast `2 rows deleted from events.` whose action fits the rows, Undo, which puts them back. Deleting rows is not a deploy: never View deployments, Edit or Redeploy.

### K. Create database page — `Input`, `Button` (optional)

Variant CreateDatabase only; it is its own focused page outside `ConsoleLayout`, with the creation header (`AppHeader` with `Breadcrumb`), and adds `PageHeader`, `SettingsGroup`, `SettingsRow`, `Item`, `FieldDescription`, `Switch` and `SaveBar`, and leaves its toasts to the app: `parts/create-database-page.vue` takes `saving`, `nameError` (a refused name, shown under Name), `error`, `account` (the header avatar label) and `breadcrumb` (defaults to `Databases / Create database`), and emits `submit` with `CreateDatabaseValues` and `cancel` (event) when Back or Cancel leaves; the variant runs the stand-in request and raises the toasts with `toast`. Being outside `ConsoleLayout` does not make it an app root: it is still a route of the same app, so its toasts ride the app's one region like every other page's.

The page the Databases list's Create opens, taken from the design sample's create database page: a back `IconButton` and the `Databases / Create database` crumb, a small `PageHeader` (`Create database`, `A SQL database that applications, functions and APIs can query at the edge.`) at the top of the same single-column measure as `create/create-page` (`layout-column-form-single`), a General section with one `stackable` Name row (6 to 50 letters, numbers and hyphens; it cannot be changed later) and a collapsible Advanced section with the Active `Switch`. The `SaveBar` is `variant="centered"`, the create-page footer: the last child of the scroll region, so the column grows and the bar sits at the bottom of the page even when the form is short, a raised card centred there, always shown, that says `Unsaved changes` while the form differs from its last saved state and holds Cancel and the primary `Create database` (`:loading` while it runs; the fieldset is disabled meanwhile). The form registers with the app's leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`, with `installLeaveGuard(router)` once in the app): Back, Cancel or any route change with unsaved entries asks first in the unsaved-changes `ConfirmDialog` (Keep editing, Discard), and `cancel` fires only once leaving is confirmed; the app routes back to the list on it. The trail and the account name come in as `breadcrumb` and `account`. Validation runs on submit: an empty or malformed name turns the field invalid with its reason and focus returns to it. The server's answer follows the state-form-validation rule: a name that already exists comes back on the field (`A database named acme-store already exists. Pick another name.`); a request that never arrived is a danger toast with Retry that keeps the entries. Success is a toast `Database orders-eu created.` with the actions that fit a new, empty database: Open database and Create table. Provisioning a database is not a deploy, so Edit and Redeploy do not apply.

### L. Import data from CSV — `Drawer`, `Alert`, `DataTable`, `Button` (optional)

Variant ImportCsv only; it adds `FileDropzone`, `FileTokenGroup`, `Select`, `SettingsGroup` and `PanelFooter`. `parts/import-csv-page.vue` takes `tables`, `importing` and `error` and emits `import-rows` (table, rows, skipped count), `delete-rows` and `delete-table`; the drawer closes when `importing` ends with no `error`, and the app (here the variant) inserts the rows and raises the toast with Undo. The state is the page around the block, never a copy of it: it renders the query editor block with its own `tables` and `v-model:table`, opens the drawer on `import-csv`, and hands the inserted rows back through `tables`, so the row trash, Delete table and their confirmations, the shortcuts and the keycaps stay the block's own. It keeps `tables` in step on `delete-rows` and `delete-table`. The drawer registers its file and mapping with the app's leave guard (`useLeaveGuard` through `composables/use-import-drawer.ts`, enabled while it is open and not inserting): once a file is picked or a mapping changed, Cancel, Escape, the overlay or a route change asks Keep editing or Discard in `parts/query-leave-dialog.vue`, and rows that were inserted close it without asking.

An empty table's Data view offers Insert row and Import data from CSV, and accepts a CSV dropped on the empty state; both open a large drawer `Import data into <table>` in three sections. **File**: a `FileDropzone` with Browse files, then the file as a `FileTokenGroup` token (dismiss to pick another); a header with a blank name, a header with no rows or a file that is not `.csv` is an error on the token. **Map columns**: one row per CSV column with its first value as an example, an arrow, and a `Select` of the table's columns (name, type, `required` for NOT NULL ones) plus Skip; columns are matched by name, ignoring case, when the file is read, and everything else starts on Skip. **Check rows**: a polite sentence `4 of 7 rows are ready to insert. 3 rows have errors and will be skipped.`, the errors per line (`Line 4: active “maybe” is not true or false (bool).`; at most 10, then `And N more.`) and the first five valid rows as a `DataTable` named `Import preview` under the table's column names. The footer holds Cancel and the primary `Insert 4 rows`.

Validation runs on Insert, as the state-form-validation rule says: a table column mapped twice, a NOT NULL column with no CSV column, nothing mapped, or every row failing shows a danger `Alert` in the section that has to change, and nothing is inserted. A primary key may stay unmapped (the database assigns it). While inserting, the fieldset is disabled and Insert spins; then the drawer closes, the rows appear in the table and a success toast `4 rows inserted into subscribers.` says how many rows were skipped and offers Undo. Importing rows is not a deploy, so Edit and Redeploy do not apply.

### M. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes its records through props and emits every action; it fetches nothing and runs no SQL. `QueryEditorTable`, `QueryEditorHistoryEntry`, `QueryEditorResult` and `QueryEditorProps` are exported from `view-query-editor.vue`, and `sample.ts` holds the sample tables, history and statement the block renders when `tables`, `history` or `sql` is left out (the tables and history never while `loading` or `error` is set).

| Prop                        | Type                        | What it does                                                                                                                                    |
| --------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                      | `string`                    | The database name, the page's visually hidden `h1` above the tabs (a tab heading is an `h2`).                                                   |
| `tables`                    | `QueryEditorTable[]`        | The tables with their columns and rows. Pass `[]` for a database with none.                                                                     |
| `history`                   | `QueryEditorHistoryEntry[]` | Past queries, newest first.                                                                                                                     |
| `result`                    | `QueryEditorResult \| null` | What the last run returned: `rows`, an `error` on a line, or a `message`. Left out, Results reads Ready to execute.                             |
| `loading`                   | `boolean`                   | The tables and rows are loading: `Skeleton` lines hold the side panel and the rows table shows its loading state.                               |
| `running`                   | `boolean`                   | A query is in flight: Run query spins, the editor locks and `Skeleton` lines hold Results.                                                      |
| `error`                     | `string`                    | Why the selected table's rows failed to load, shown in the danger `Alert` with Retry.                                                           |
| `tablesUnavailableReason`   | `string`                    | Why the tables cannot be listed; set, the Tables tab draws Tables not available with Open editor and Retry, and `tables` is ignored.            |
| `defaultTableView`          | `'data' \| 'definition'`    | The view of the selected table the pane opens on.                                                                                               |
| `defaultSelectedKeys`       | `string[]`                  | Rows selected when the page opens, by row key.                                                                                                  |
| `templates`                 | `QueryEditorTemplate[]`     | The SQL quick templates the drawer offers (`title`, `description`, `icon`, `sql`), so an app supplies and translates its own.                   |
| `defaultTemplatesOpen`      | `boolean`                   | The SQL quick templates drawer starts open.                                                                                                     |
| `v-model:tab`               | `'tables' \| 'editor'`      | The open tab.                                                                                                                                   |
| `v-model:table`             | `string \| null`            | The id of the open table; the first table when `null`.                                                                                          |
| `v-model:sql`               | `string`                    | The statement in the editor.                                                                                                                    |
| `defaultSearch`             | `string`                    | The table search the side panel opens with.                                                                                                     |
| `defaultRowFilter`          | `string`                    | The row filter the Data view opens with.                                                                                                        |
| `createTableDisabledReason` | `string`                    | Why creating a table is unavailable; set, Create table (side panel and empty database) stays focusable, disabled, with this text as its reason. |
| `insertRowDisabledReason`   | `string`                    | Why inserting a row is unavailable; set, Insert and Insert row stay focusable, disabled, with this text as their reason.                        |
| `importCsvDisabledReason`   | `string`                    | Why importing a CSV file is unavailable; set, Import data from CSV is disabled with this text as its reason and a dropped file is ignored.      |
| `addColumnDisabledReason`   | `string`                    | Why adding a column is unavailable; set, Add column stays focusable, disabled, with this text as its reason.                                    |

| Event              | Payload                    | When                                                                                 |
| ------------------ | -------------------------- | ------------------------------------------------------------------------------------ |
| `run`              | `(event, sql)`             | Run query, Refresh results, or Run query in a history row's menu.                    |
| `refresh-tables`   | `(event)`                  | Refresh tables in the side panel, or Retry in the Tables not available state.        |
| `create-table`     | `(event)`                  | Create table, in the side panel or the empty database.                               |
| `delete-table`     | `(event, table)`           | Delete table in a table's menu, once the table name is typed in its `ConfirmDialog`. |
| `refresh`          | `(event)`                  | Refresh in the Data toolbar.                                                         |
| `retry`            | `(event)`                  | Retry in the rows error alert.                                                       |
| `insert-row`       | `(event, table)`           | Insert, or Insert row on an empty table.                                             |
| `import-csv`       | `(event, table)`           | Import data from CSV on an empty table.                                              |
| `add-column`       | `(event, table)`           | Add column in the Definition view.                                                   |
| `delete-rows`      | `(event, { table, rows })` | A confirmed Delete row or Delete N rows; the rows are already gone from the table.   |
| `delete-query`     | `(event, entry)`           | Delete query in a history row's menu; the entry is already gone.                     |
| `download-results` | `(event, result)`          | Download results.                                                                    |

To go live, render the block from a page that owns the database and the query runner:

```vue
<script setup lang="ts">
  import ViewQueryEditor from './view-query-editor.vue'

  const { tables, pending, error, refresh } = useDatabaseTables()
  const { history, run, running, result } = useQueryRunner()
  const loadError = "Couldn't load the rows. Check your connection and retry."
</script>

<template>
  <ViewQueryEditor
    :tables="tables ?? []"
    :history="history"
    :result="result"
    :loading="pending"
    :running="running"
    :error="error ? loadError : ''"
    @run="(event, sql) => run(sql)"
    @refresh-tables="refresh"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

## Live on API v6

This repository holds no pinned API v6 contract. Every mapping below is per the console review;
a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the
API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

API v6 has one operation for a database: `POST .../databases/{id}/query`, which runs a statement.
It has no tables listing, so every table, column and row the block shows comes from a statement
the page runs through that same endpoint.

| Prop / event                                             | API v6 (per the review)                                                         | Method                          |
| -------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------- |
| `run`                                                    | the statement in the editor                                                     | `POST .../databases/{id}/query` |
| `result`                                                 | the answer of the last `run`                                                    | from `run`                      |
| `tables`                                                 | a statement against the schema catalog the database exposes, then one per table | `POST .../databases/{id}/query` |
| `refresh-tables`                                         | the schema statement again                                                      | `POST`                          |
| `refresh`, `retry`                                       | the open table's rows statement again                                           | `POST`                          |
| `delete-table`                                           | a `DROP TABLE` statement                                                        | `POST`                          |
| `delete-rows`                                            | a `DELETE` statement with the rows' keys                                        | `POST`                          |
| `insert-row`, `add-column`, `import-csv`, `create-table` | open their forms; the statement they build                                      | `POST`                          |
| `history`                                                | none: the queries the person ran, kept by the app                               | local only                      |
| `delete-query`                                           | removes the entry from the app's own history                                    | local only                      |
| `download-results`                                       | writes the result the page already holds                                        | none                            |

| Block field                                                   | Source                                      | When there is no source                                                   |
| ------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------- |
| `QueryEditorTable.name`, `id`                                 | the schema catalog statement                | see "Database tables" below                                               |
| `QueryEditorColumn` (`name`, `type`, `primaryKey`, `notNull`) | the schema catalog statement for the table  | a column the catalog does not describe shows its name with no type or key |
| `QueryEditorTable.rows`                                       | a `SELECT` on the table, one page at a time | the rows table shows its loading and error states                         |
| `QueryEditorHistoryEntry`                                     | none in v6                                  | local only: the app keeps it per database and person                      |

**No v6 source: database tables.** v6 lists no tables. When the database answers the schema
catalog statement, the side panel lists what it returns. When it does not, the Tables tab has no
honest source: pass `tables-unavailable-reason` (TablesUnavailable) so the tab says the tables
are not available, and open the page on the Editor tab (`v-model:tab="editor"`) so the editor and
its history work at once. Do not pass `[]` as if the database were empty, because No tables yet
and Create table would claim a fact the page does not know. The gap is in the API v6 gaps list
(`API_V6_GAPS.md` in the Azion UI repository).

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

- **Translate or reword through `labels`:** every string lives in `lib/query-editor-copy.ts`; pass `labels` with any key (`{ tabEditor: 'Consultas' }`) to replace it.
- **Tabs:** one noun each, e.g. "Tables", "Editor".
- **Create action:** `Create <object>`, e.g. "Create table", the same in the panel and the empty state.
- **Editor toolbar:** verb-first, e.g. "Run query", "Prettify", "Templates".
- **Editor placeholder:** one instruction, e.g. "Write your SQL query here".
- **Search:** names the scope, e.g. "Search tables", "Search queries", "Search templates".
- **Empty states:** title states the fact and the description says what to do, e.g. "No tables yet" with "Create your first table to store your data."; "Ready to execute" with "Execute a query to see the results here."
- **Import:** `Import data from CSV` opens `Import data into <table>`; the submit is `Insert <n> rows`; per-line errors read `Line <n>: <column> “<value>” is not <expected> (<type>).` or `<column> is empty and cannot be.`
- **Row menus:** verb and object, e.g. "Delete table", "Run query", "Delete query".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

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
- Create database opens with focus in the Name field, and `⌘ Enter` (`Ctrl Enter` off Apple) submits it from any field, the same as Create database.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Import data drawer, the same as Insert rows, and does nothing while the rows are inserted; Insert rows carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Tables: the Tables tab with the tables listed in the side panel and the selected table's Data view in the pane (the sample, or `tables`).
- Schema: `defaultTableView="definition"`, the Definition view of customers, with the Columns heading, Add column and a card of column name, type and constraints.
- NoTables: `:tables="[]"`, a database with no tables; the side panel says so and the pane shows the Create table empty state.
- TablesUnavailable: `tablesUnavailableReason` set, the tables cannot be listed; the side panel and the pane say Tables not available, the pane gives the reason with Open editor and Retry, and nothing offers Create table.
- Query: `tab="editor"` with `sql`, `history` and `result`, the Editor tab after a query ran, with the history in the side panel, the statement in the editor and its rows in Results.
- Templates: `tab="editor"` and `defaultTemplatesOpen`, the Editor tab before anything ran, with Results ready to execute and the SQL quick templates drawer open over it.
- Loading: `loading`, the tables list and the selected table's rows are loading; `Skeleton` lines hold the side panel and the rows table shows its loading state.
- TableData: `table="tbl-events"` and `defaultSelectedKeys`, the events table, 137 rows paged 25 at a time, with two rows selected and Delete 2 rows in the selection bar.
- ImportCsv: the empty subscribers table with the import drawer open on a seven-row file: `plan_name` still on Skip (Insert asks to map `plan`), `referrer` skipped, three lines with errors (a non-boolean, an empty required email, a date that does not parse).
- CreateDatabase: the create database page with its Name and Active fields; try `acme-store` for the name conflict and a name starting with `offline` for the failed request.
- Error: `error`, the selected table's rows did not load; the Data view shows a danger `Alert` that names the table and offers Retry.
- NoMatch: `defaultSearch="kubernetes"`, a table search that matches no table; the side panel says no tables match with Clear search and the pane keeps the selected table.
- RowNoMatch: `table="tbl-events"` and `defaultRowFilter="refund"`, a row filter that matches no event; the Data toolbar keeps the filter and the rows table says No rows match with Clear filter.

## Related

- `view/view-table`: the database list this workspace is opened from.
- `edit/edit-delete-dialog`: the dialog behind Delete table.
- `edit/edit-function`: editing code that is not a query.
- `edit/edit-schema`: the Create table, Add column, Add row, Alter column and Truncate table drawers and dialogs behind this page's buttons.
- `state/state-form-validation` (SectionRejected): the rule the Create database name conflict follows.
- `detail/detail-dns-zone`: records of a resource without SQL.
- `DataTable`: the definition and results tables; see `skills/azion-ui-tables` and `skills/azion-ui-layout`.

## Variants

- `Tables` — primary (the files below)
- `Schema` — The Definition view of customers: the Columns heading with Add column over a card holding the column name, its type as a category chip, and its constraints.
- `NoTables` — A database with no tables yet: the side panel says so and the working pane shows the Create table empty state.
- `TablesUnavailable` — A database whose tables cannot be listed (it does not answer the schema catalog query): the side panel says Tables not available with its search off and no Create table, and the pane says the same with the reason, Open editor (which switches to the Editor tab, where queries still run) and Retry. It never claims No tables yet.
- `NoMatch` — A table search that matches no table: the side panel keeps its search and says no tables match with Clear search, while the selected table's rows stay in the pane.
- `RowNoMatch` — A row filter that matches no row of the events table: the Data toolbar keeps the filter, and the rows table says No rows match with Clear filter, which brings the 137 rows back.
- `Query` — The Editor tab after the Select all query ran: the query history in the side panel, the statement in the editor, and its three rows in the Results band, switchable to JSON.
- `Templates` — The Editor tab before anything ran, with the SQL quick templates drawer open over it: a search and one outlined clickable Item per snippet; choosing one loads its SQL into the editor and closes the drawer.
- `Loading` — The tables and the selected table's rows are loading: Skeleton lines hold the side panel and the rows DataTable shows its loading state.
- `Error` — The rows of the selected table failed to load: the Tables tab keeps the side panel and the table toolbar, and the Data view shows a danger Alert that names the table and offers Retry.
- `TableData` — The events table in the Data view: 137 rows in a compact `DataTable` paged 25 at a time, each column header naming its type with a key on the primary key, `NULL` in muted italics, sortable headers and row selection. Two rows are selected, so a selection bar under the toolbar shows 2 selected, Clear selection and Delete 2 rows while Sort stays in place; Delete asks in a `ConfirmDialog`, then removes the rows and emits `delete-rows`.
- `ImportCsv` — An empty table's Import data from CSV (also a CSV dropped on its empty state): a drawer that reads the file (`FileDropzone`, `FileTokenGroup`), maps each CSV column to a table column or Skip in a `Select` (matched by name first), checks every value against its column's type and NOT NULL with the errors listed per line, previews the first rows as they will be inserted, and inserts the valid rows with a spinner, then a toast with Undo that says how many rows were skipped.
- `CreateDatabase` — The Create database page from the design sample: Name (6 to 50 letters, numbers and hyphens) and an Advanced section with Active, under a centred save bar card with Cancel and Create database. A taken name comes back on the field, a failed request is a toast with Retry, and success is a toast with Open database and Create table.

Each variant is the same screen in another state: `get_block("view/view-query-editor", { variant })`, or the file under `blocks/view/view-query-editor/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-query-editor`.

- `blocks/view/view-query-editor/view-query-editor.vue` (`Tables`)
- `blocks/view/view-query-editor/sample.ts`
- `blocks/view/view-query-editor/lib/sidebar-frame.ts`
- `blocks/view/view-query-editor/lib/query-editor-copy.ts`
- `blocks/view/view-query-editor/parts/editor-toolbar.vue`
- `blocks/view/view-query-editor/parts/history-sidebar.vue`
- `blocks/view/view-query-editor/parts/query-results.vue`
- `blocks/view/view-query-editor/parts/table-data-view.vue`
- `blocks/view/view-query-editor/parts/table-definition.vue`
- `blocks/view/view-query-editor/parts/tables-sidebar.vue`
- `blocks/view/view-query-editor/parts/templates-drawer.vue`
- `blocks/view/view-query-editor/types.ts`
- `blocks/view/view-query-editor/parts/no-tables-state.vue`
- `blocks/view/view-query-editor/composables/use-query-editor-deletes.ts`
- `blocks/view/view-query-editor/composables/use-query-editor-history.ts`
- `blocks/view/view-query-editor/composables/use-query-editor-tables.ts`
- `blocks/view/view-query-editor/composables/use-import-drawer.ts`
- `blocks/view/view-query-editor/parts/import-csv-page.vue`
- `blocks/view/view-query-editor/lib/csv-import.ts`
- `blocks/view/view-query-editor/parts/import-preview.vue`
- `blocks/view/view-query-editor/parts/query-leave-dialog.vue`
