# ViewQueryEditor (`view/view-query-editor`)

> The query editor page (the app passes the Databases breadcrumb to the layout): the Tables and Editor tabs, each pairing a resizable, collapsible `Sidebar` (288px at rest) with a working pane. On Editor the panel holds the query history and the pane stacks the Run query, Prettify and Templates toolbar, the SQL `CodeEditor`, and the Results band (rows paged in a `DataTable`, or JSON in a copyable `CodeBlock`); on Tables the panel lists the tables as option `Item` rows and the pane holds the selected table with its Data and Definition switch, its rows in a paged, selectable `DataTable`. A database with no tables shows the Create table empty state, and the Templates button opens the SQL quick templates drawer. Its page-level parts are `PageTabs`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main; CreateDatabase is a focused create page with its own header and no rail, rendered outside it. Its root carries data-layout-fill (every variant but CreateDatabase), so the main stops scrolling and the panel, the rows, the editor and the results scroll on their own.

- Surface: app
- Source: `blocks/view/view-query-editor/view-query-editor.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-query-editor")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeBlock](../../components/code-block.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), `FieldError`, [FileDropzone](../../components/file-dropzone.md), [FileTokenGroup](../../components/file-token-group.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SelectionBar](../../components/selection-bar.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Sidebar](../../components/sidebar.md), [Skeleton](../../components/skeleton.md), [Switch](../../components/switch.md), `TableCellCategory`, [Tabs](../../components/tabs.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-enter-from`, `use-entry-focus`, `use-file-picker`, `use-leave-guard`, `use-shortcuts`, `utils/csv`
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
- B. Tables panel — `Sidebar`, `Tooltip`, `IconButton`, `Input`, `DropdownMenu` (required)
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

The block takes its records through props and emits every action; it fetches nothing and runs no SQL. `QueryEditorTable`, `QueryEditorHistoryEntry`, `QueryEditorResult` and `QueryEditorProps` are exported from `view-query-editor.vue`, and `sample.ts` holds the sample tables, history and statement the block renders when `tables`, `history` or `sql` is left out (the tables and history never while `loading` or `error` is set).

Prop: `name`, `tables`, `history`, `result`, `loading`, `running`, `error`, `tablesUnavailableReason`, `defaultTableView`, `defaultSelectedKeys`, `templates`, `defaultTemplatesOpen`, `v-model:tab`, `v-model:table`, `v-model:sql`, `defaultSearch`, `defaultRowFilter`, `createTableDisabledReason`, `insertRowDisabledReason`, `importCsvDisabledReason`, `addColumnDisabledReason`.

Event: `run`, `refresh-tables`, `create-table`, `delete-table`, `refresh`, `retry`, `insert-row`, `import-csv`, `add-column`, `delete-rows`, `delete-query`, `download-results`.

Every prop, event and type, with the go-live code: [view-query-editor/api.md](view-query-editor/api.md#data).

## Live on API v6

In full on the API page: [view-query-editor/api.md](view-query-editor/api.md#live-on-api-v6).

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
- Create database opens with focus in the Name field (not on a touch screen, where it would open the on-screen keyboard), and `⌘ Enter` (`Ctrl Enter` off Apple) submits it from any field, the same as Create database.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Import data drawer, the same as Insert rows, and does nothing while the rows are inserted; Insert rows carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Tables: the Tables tab with the tables listed in the side panel and the selected table's Data view in the pane (the sample, or `tables`).
- Schema: `defaultTableView="definition"`, the Definition view of customers, with the Columns heading, Add column and a card of column name, type and constraints.
- NoTables: `:tables="[]"`, a database with no tables; the side panel says so and the pane shows the Create table empty state.
- TablesUnavailable: `tablesUnavailableReason` set, the tables cannot be listed; the side panel and the pane say Tables not available, the pane gives the reason with Open editor and Try again, and nothing offers Create table.
- Query: `tab="editor"` with `sql`, `history` and `result`, the Editor tab after a query ran, with the history in the side panel, the statement in the editor and its rows in Results.
- Templates: `tab="editor"` and `defaultTemplatesOpen`, the Editor tab before anything ran, with Results ready to execute and the SQL quick templates drawer open over it.
- Loading: `loading`, the tables list and the selected table's rows are loading; `Skeleton` lines hold the side panel and the rows table shows its loading state.
- TableData: `table="tbl-events"` and `defaultSelectedKeys`, the events table, 137 rows paged 25 at a time, with two rows selected and Delete 2 rows in the selection bar.
- ImportCsv: the empty subscribers table with the import drawer open on a seven-row file: `plan_name` still on Skip (Insert asks to map `plan`), `referrer` skipped, three lines with errors (a non-boolean, an empty required email, a date that does not parse).
- CreateDatabase: the create database page with its Name and Active fields; try `acme-store` for the name conflict and a name starting with `offline` for the failed request.
- Error: `error`, the selected table's rows did not load; the Data view shows a danger `Alert` that names the table and offers Try again.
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
- `TablesUnavailable` — A database whose tables cannot be listed (it does not answer the schema catalog query): the side panel says Tables not available with its search off and no Create table, and the pane says the same with the reason, Open editor (which switches to the Editor tab, where queries still run) and Try again. It never claims No tables yet.
- `NoMatch` — A table search that matches no table: the side panel keeps its search and says no tables match with Clear search, while the selected table's rows stay in the pane.
- `RowNoMatch` — A row filter that matches no row of the events table: the Data toolbar keeps the filter, and the rows table says No rows match with Clear filter, which brings the 137 rows back.
- `Query` — The Editor tab after the Select all query ran: the query history in the side panel, the statement in the editor, and its three rows in the Results band, switchable to JSON.
- `Templates` — The Editor tab before anything ran, with the SQL quick templates drawer open over it: a search and one outlined clickable Item per snippet; choosing one loads its SQL into the editor and closes the drawer.
- `Loading` — The tables and the selected table's rows are loading: Skeleton lines hold the side panel and the rows DataTable shows its loading state.
- `Error` — The rows of the selected table failed to load: the Tables tab keeps the side panel and the table toolbar, and the Data view shows a danger Alert that names the table and offers Try again.
- `TableData` — The events table in the Data view: 137 rows in a compact `DataTable` paged 25 at a time, each column header naming its type with a key on the primary key, `NULL` in muted italics, sortable headers and row selection. Two rows are selected, so a selection bar under the toolbar shows 2 selected, Clear selection and Delete 2 rows while Sort stays in place; Delete asks in a `ConfirmDialog`, then removes the rows and emits `delete-rows`.
- `ImportCsv` — An empty table's Import data from CSV (also a CSV dropped on its empty state): a drawer that reads the file (`FileDropzone`, `FileTokenGroup`), maps each CSV column to a table column or Skip in a `Select` (matched by name first), checks every value against its column's type and NOT NULL with the errors listed per line, previews the first rows as they will be inserted, and inserts the valid rows with a spinner, then a toast with Undo that says how many rows were skipped.
- `CreateDatabase` — The Create database page from the design sample: Name (6 to 50 letters, numbers and hyphens) and an Advanced section with Active, under a centred save bar card with Cancel and Create database. A taken name comes back on the field, a failed request is a toast with Try again, and success is a toast with Open database and Create table.

Each variant is the same screen in another state: `get_block("view/view-query-editor", { variant })`, or the file under `blocks/view/view-query-editor/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-query-editor`, or read every file on [view-query-editor/code.md](view-query-editor/code.md).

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
- `blocks/view/view-query-editor/composables/use-side-panel.ts`
- `blocks/view/view-query-editor/composables/use-import-drawer.ts`
- `blocks/view/view-query-editor/parts/import-csv-page.vue`
- `blocks/view/view-query-editor/lib/csv-import.ts`
- `blocks/view/view-query-editor/parts/import-preview.vue`
- `blocks/view/view-query-editor/parts/query-leave-dialog.vue`
- `blocks/view/view-query-editor/lib/format-sql.ts`
