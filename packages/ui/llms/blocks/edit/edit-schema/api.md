# EditSchema API (`edit/edit-schema`)

> The sections of [EditSchema](../edit-schema.md) this page holds in full: Data.

## Data

The block takes its tables through props and emits every change; it runs no SQL and fakes no request. `SchemaEditorTable`, `SchemaEditorProps` and the payload types are exported from `edit-schema.vue`, and `sample.ts` holds the database the variants pass. With no `tables` an empty state takes the table's place, never a sample, and only the Create table drawer can open.

| Prop | Type | What it does |
| --- | --- | --- |
| `tables` | `SchemaEditorTable[]` | The database's tables; the selected one fills the definition table, every one feeds the foreign key selects. Empty or left out, the empty state. |
| `database` | `string` | The database name the drawers and messages name. |
| `loading` | `boolean` | A change is in flight: the open drawer or the dialog locks and its submit spins. When it turns off with no `error`, the change is applied and its toast shows. |
| `error` | `string` | Why the change failed: on the Name field and in an `Alert` for Create table, in a danger toast with Try again for the others. |
| `v-model:dialog` | `SchemaEditorDialog` | The open drawer or the dialog (`create`, `column`, `row`, `alter`, `truncate` or `none`); defaults to `create`. |
| `v-model:table` | `string` | The selected table's name; empty picks the first table. |
| `defaultDraft` | `{ name?, relations? }` | The Create table name and foreign keys the drawer opens with. |
| `defaultCsv` | `SchemaEditorCsv` | A CSV file the Create table drawer opens with, already read. |
| `defaultColumn` | `Partial<SchemaEditorColumnForm>` | The Add column values the drawer opens with. |
| `defaultRow` | `Record<string, string>` | The Insert row values the drawer opens with. |
| `defaultAlterColumn` | `string` | The column the Change type drawer opens on. |
| `defaultSubmitted` | `boolean` | The open drawer starts as if submitted, so its validation messages show. |
| `notify` | `boolean` | Raises the success toasts; pass `false` when the page raises its own. Defaults to `true`. |
| `labels` | `SchemaEditorLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `create-table` | `(event, table)` | Create table, valid: name, columns, foreign keys and the CSV rows. |
| `add-column` | `(event, { table, column })` | Add column, valid. |
| `insert-row` | `(event, { table, values })` | Insert row, valid; values keyed by column name. |
| `change-type` | `(event, { table, column, type })` | Change type in the drawer. |
| `truncate` | `(event, table)` | Truncate table, once the typed name matches. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

  import { useSchemaChange, useTables } from '@/api'
  import EditSchema, { type SchemaEditorDialog, type SchemaEditorNewTable } from './edit-schema.vue'

  const { data, refresh } = useTables('acme-store')
  const { run, pending, error } = useSchemaChange()
  const dialog = ref<SchemaEditorDialog>('none')

  const create = (_event: Event, table: SchemaEditorNewTable) =>
    run.createTable(table).then(refresh)
</script>

<template>
  <EditSchema
    v-model:dialog="dialog"
    database="acme-store"
    :tables="data ?? []"
    :loading="pending"
    :error="error?.message ?? ''"
    @create-table="create"
  />
</template>
```

Then delete `sample.ts` and every import of it.
