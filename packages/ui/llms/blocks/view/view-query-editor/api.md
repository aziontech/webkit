# ViewQueryEditor API (`view/view-query-editor`)

> The sections of [ViewQueryEditor](../view-query-editor.md) this page holds in full: Data, Live on API v6.

## Data

The block takes its records through props and emits every action; it fetches nothing and runs no SQL. `QueryEditorTable`, `QueryEditorHistoryEntry`, `QueryEditorResult` and `QueryEditorProps` are exported from `view-query-editor.vue`, and `sample.ts` holds the sample tables, history and statement the block renders when `tables`, `history` or `sql` is left out (the tables and history never while `loading` or `error` is set).

| Prop | Type | What it does |
| --- | --- | --- |
| `name` | `string` | The database name, the page's visually hidden `h1` above the tabs (a tab heading is an `h2`). |
| `tables` | `QueryEditorTable[]` | The tables with their columns and rows. Pass `[]` for a database with none. |
| `history` | `QueryEditorHistoryEntry[]` | Past queries, newest first. |
| `result` | `QueryEditorResult \| null` | What the last run returned: `rows`, an `error` on a line, or a `message`. Left out, Results reads Ready to execute. |
| `loading` | `boolean` | The tables and rows are loading: `Skeleton` lines hold the side panel and the rows table shows its loading state. |
| `running` | `boolean` | A query is in flight: Run query spins, the editor locks and `Skeleton` lines hold Results. |
| `error` | `string` | Why the selected table's rows failed to load, shown in the danger `Alert` with Retry. |
| `tablesUnavailableReason` | `string` | Why the tables cannot be listed; set, the Tables tab draws Tables not available with Open editor and Retry, and `tables` is ignored. |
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

| Event | Payload | When |
| --- | --- | --- |
| `run` | `(event, sql)` | Run query, Refresh results, or Run query in a history row's menu. |
| `refresh-tables` | `(event)` | Refresh tables in the side panel, or Retry in the Tables not available state. |
| `create-table` | `(event)` | Create table, in the side panel or the empty database. |
| `delete-table` | `(event, table)` | Delete table in a table's menu, once the table name is typed in its `ConfirmDialog`. |
| `refresh` | `(event)` | Refresh in the Data toolbar. |
| `retry` | `(event)` | Retry in the rows error alert. |
| `insert-row` | `(event, table)` | Insert, or Insert row on an empty table. |
| `import-csv` | `(event, table)` | Import data from CSV on an empty table. |
| `add-column` | `(event, table)` | Add column in the Definition view. |
| `delete-rows` | `(event, { table, rows })` | A confirmed Delete row or Delete N rows; the rows are already gone from the table. |
| `delete-query` | `(event, entry)` | Delete query in a history row's menu; the entry is already gone. |
| `download-results` | `(event, result)` | Download results. |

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

This repository holds no pinned API v6 contract. Every mapping below is per the console review; a path written as not pinned yet waits on the roadmap item "pin the API v6 contract". What the API cannot supply is listed in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).

API v6 has one operation for a database: `POST .../databases/{id}/query`, which runs a statement. It has no tables listing, so every table, column and row the block shows comes from a statement the page runs through that same endpoint.

| Prop / event | API v6 (per the review) | Method |
| --- | --- | --- |
| `run` | the statement in the editor | `POST .../databases/{id}/query` |
| `result` | the answer of the last `run` | from `run` |
| `tables` | a statement against the schema catalog the database exposes, then one per table | `POST .../databases/{id}/query` |
| `refresh-tables` | the schema statement again | `POST` |
| `refresh`, `retry` | the open table's rows statement again | `POST` |
| `delete-table` | a `DROP TABLE` statement | `POST` |
| `delete-rows` | a `DELETE` statement with the rows' keys | `POST` |
| `insert-row`, `add-column`, `import-csv`, `create-table` | open their forms; the statement they build | `POST` |
| `history` | none: the queries the person ran, kept by the app | local only |
| `delete-query` | removes the entry from the app's own history | local only |
| `download-results` | writes the result the page already holds | none |

| Block field | Source | When there is no source |
| --- | --- | --- |
| `QueryEditorTable.name`, `id` | the schema catalog statement | see "Database tables" below |
| `QueryEditorColumn` (`name`, `type`, `primaryKey`, `notNull`) | the schema catalog statement for the table | a column the catalog does not describe shows its name with no type or key |
| `QueryEditorTable.rows` | a `SELECT` on the table, one page at a time | the rows table shows its loading and error states |
| `QueryEditorHistoryEntry` | none in v6 | local only: the app keeps it per database and person |

**No v6 source: database tables.** v6 lists no tables. When the database answers the schema catalog statement, the side panel lists what it returns. When it does not, the Tables tab has no honest source: pass `tables-unavailable-reason` (TablesUnavailable) so the tab says the tables are not available, and open the page on the Editor tab (`v-model:tab="editor"`) so the editor and its history work at once. Do not pass `[]` as if the database were empty, because No tables yet and Create table would claim a fact the page does not know. The gap is in the API v6 gaps list (`API_V6_GAPS.md` in the Azion UI repository).
