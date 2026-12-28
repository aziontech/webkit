# EditSchema (`edit/edit-schema`)

> The schema page of a SQL database: a table's columns, with drawers to create a table, add a column, insert a row or change a type, and a confirmed truncate. Use it to change the structure without SQL. To run queries and read results use view/view-query-editor; to create any other item use create/create-drawer.

- Surface: app
- Source: `blocks/edit/edit-schema/edit-schema.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-schema")`
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldError`, [FileDropzone](../../components/file-dropzone.md), [FileTokenGroup](../../components/file-token-group.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [Switch](../../components/switch.md), `TableCellActions`, `TableCellCategory`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-file-picker`, `use-shortcuts`, `utils/csv`, `utils/focus-invalid`
- Skills: `azion-ui-form`, `azion-ui-create-surface`, `azion-ui-tables`, `azion-ui-errors`, `azion-ui-states`

## Asked as

schema editor; create table; add column; insert row; alter column; change column type; truncate table; table schema; database schema; column types; criar tabela; adicionar coluna; inserir linha; alterar coluna; esvaziar tabela; esquema do banco

The table schema of a SQL database: the definition of one table and the drawers that change it, with one dialog to confirm emptying it. A developer creates a table with its columns, adds a column, inserts a row by hand, changes a column's type or empties a table, and stays on the same surface while each change runs. It sits behind the Create table, Add column, Insert and table menu buttons of `view/view-query-editor`. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header, the ⌘K palette and the `main`.

## When to use

- A SQL database's tables are created and changed from the console rather than only with SQL.
- A table's columns, types and constraints are shown and edited one change at a time.
- A row is added by hand to check a table, without writing an INSERT.

## When not to use

- Running SQL or reading query results: use `view/view-query-editor`.
- Rows of a resource that is not a database (variables, records): use `edit/edit-variables` or `detail/detail-dns-zone`.
- A form that creates a resource in its own page: use `create/create-page`.
- A generic item created inside a resource: use `create/create-drawer`.

## Building blocks

- A. Definition surface — `Card`, `DataTable`, `TableCellActions`, `Tag`, `Button`, `DropdownMenu`, `Tooltip`, `IconButton` (required)
- B. Create table drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `SettingsGroup`, `Alert`, `Field`, `Input` (required)
- C. Column rows — `AttributeEditor`, `Select`, `Checkbox`, `FieldError` (required)
- D. CSV import and foreign keys — `FileDropzone`, `FileTokenGroup` (optional)
- E. Add column drawer — `Switch` (required)
- F. Insert row drawer — `PanelFooter` (required)
- G. Change type drawer — `Drawer`, `CodeEditor` (required)
- H. Truncate table dialog — `ConfirmDialog`, `CodeEditor`, `Input` (required)
- Outcomes — through `toast`

What each part takes: [edit-schema/api.md](edit-schema/api.md#building-blocks).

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

## Do

- Validate on submit, then keep each error next to what caused it: the field, the column row or the list.
- Keep the drawer open and its values intact when the server refuses; say so in the section `Alert`.
- Show the SQL a destructive or rebuilding change will run before it runs.
- Ask for the table name before truncating it.
- Build the column and foreign key rows on `AttributeEditor`, so drag, keyboard moves, focus and announcements match every other row editor.
- End every change with a toast whose action continues the work on the same table.

## Don't

- Don't validate column names on every keystroke; wait for the first submit.
- Don't put a deploy action (Edit, Redeploy, View deployments) on a schema change.
- Don't let a primary key be nullable; lock Not null while Primary key is on.
- Don't drop rows on a type change silently; warn that values that don't fit make it fail.
- Don't close the Create table drawer on a server error.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/schema-copy.ts`; pass `labels` with any key (`{ createTable: 'Criar tabela' }`) to replace it.
- **Titles:** `Create table`, `Add column`, `Insert row`, `Change the type of <column>`, `Truncate <table>`.
- **Buttons:** the page buttons that open a drawer carry the verb and object (`Create table`, `Add column`, `Insert row`); the drawer submit is the bare verb (`Create`, `Add`, `Insert`), so its accessible name never repeats the trigger behind the open drawer. Change type keeps verb and object, since its trigger is a closed row menu, and so does the Truncate table dialog; Cancel beside each.
- **Errors:** `This field is required.`, `Start with a letter or an underscore; use letters, numbers and underscores.`, `Another column is also named email.`, `Add at least one named column.`, `customers already has a column named email.`, `email cannot be NULL. Enter a value.`
- **Server rejection:** `The table wasn't created. A table named customers already exists in acme-store. Your columns are kept; pick another name and create it again.`
- **Toasts:** as in Outcome toasts.
- Follow `skills/azion-ui-microcopy`: sentence case except the product's object names (`Create table`), no em dash, no "please", no exclamation marks.

## Accessibility

- Each drawer's content is a `form` named by its title; the `fieldset` carries a visually hidden `legend` and is disabled while the request runs.
- `Field` wires every label, description and error to its control; column row controls without a visible label are named `Name of column 2`, `Type of column 2`, `Default value of column 2`.
- Column reordering comes from `AttributeEditor`: a real grip `button`, Move up and Move down, and Alt+Arrow keys, so dragging is never the only way (WCAG 2.5.7); each move is announced and focus stays on the moved row.
- Every icon-only button has an `aria-label` that matches its `Tooltip`; the per-column menu trigger names its column.
- The read-only `CodeEditor`s are named (`Statements that will run`) and can be selected and copied.
- Drawers and the dialog trap focus, close on Escape and return focus to the button that opened them.
- ⌘ Enter (`Ctrl Enter` off Apple) submits the open Create table, Add column, Insert row or Change type drawer from any field, the same as its submit button; it does nothing while the change runs. The submit button carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- CreateTable: `dialog` left at `create`: the Create table drawer open on a new table, with the default id and created_at columns.
- AddColumn: `dialog="column"` with `defaultColumn` phone as varchar, in the Add column drawer.
- InsertRow: `dialog="row"` with `defaultRow` and `defaultSubmitted`: the Insert row drawer after a submit with email empty, showing the NOT NULL error.
- ChangeType: `dialog="alter"` with `defaultAlterColumn` email: the Change type drawer with the statements that will run.
- TruncateTable: `dialog="truncate"`: the Truncate customers dialog waiting for the typed name.
- ImportCsv: `defaultCsv` and `defaultDraft.relations`: Create table with subscribers.csv read (six columns, six rows, a quoted comma) and one foreign key, customer_id to customers.id on delete cascade.
- Empty: no `tables`, `dialog` `none`: a bordered `EmptyState`, "No tables yet", with Create table in the table's place.
- Error: `error` with `defaultDraft.name` customers: Create table refused by the server because customers already exists; Alert in General and the Name field invalid.

## Related

- `view/view-query-editor`: the database page whose buttons open these drawers and the dialog.
- `create/create-drawer`: the drawer recipe these drawers follow.
- `edit/edit-delete-dialog`: the typed confirmation Truncate table follows.
- `state/state-form-validation` (SectionRejected): the rule for the server's name conflict.
- `state/state-async-submit`: the long-action rule; schema changes use item actions, not Edit and Redeploy.
- `CodeEditor`, `Select`, `Field`: see `skills/azion-ui-form` and `skills/azion-ui-create-surface`.

## Variants

- `CreateTable` — primary (the files below)
- `AddColumn` — Use to open on Add column: pass `dialog="column"`.
- `InsertRow` — Use to open on Insert row, here with a required value missing: pass `dialog="row"`.
- `ChangeType` — Use to open on Change type, with the statements that will run: pass `dialog="alter"`.
- `TruncateTable` — Use to confirm removing every row with the typed table name: pass `dialog="truncate"`.
- `ImportCsv` — Use to create a table from a CSV file, with its foreign keys.
- `Error` — Use when the server refuses the new table: pass `error`, and the form is kept.
- `Empty` — Use for a database with no tables: an empty state offers Create table.

Each variant is the same screen in another state: `get_block("edit/edit-schema", { variant })`, or the file under `blocks/edit/edit-schema/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add edit/edit-schema`, or read every file on [edit-schema/code.md](edit-schema/code.md).

- `blocks/edit/edit-schema/edit-schema.vue` (`CreateTable`)
- `blocks/edit/edit-schema/sample.ts`
- `blocks/edit/edit-schema/composables/use-csv-import.ts`
- `blocks/edit/edit-schema/lib/column-constraints.ts`
- `blocks/edit/edit-schema/lib/column-types.ts`
- `blocks/edit/edit-schema/lib/csv.ts`
- `blocks/edit/edit-schema/lib/draft-table.ts`
- `blocks/edit/edit-schema/lib/schema-copy.ts`
- `blocks/edit/edit-schema/parts/add-column-drawer.vue`
- `blocks/edit/edit-schema/parts/change-type-drawer.vue`
- `blocks/edit/edit-schema/parts/column-type-select.vue`
- `blocks/edit/edit-schema/parts/create-table-columns.vue`
- `blocks/edit/edit-schema/parts/create-table-drawer.vue`
- `blocks/edit/edit-schema/parts/create-table-relations.vue`
- `blocks/edit/edit-schema/parts/csv-import.vue`
- `blocks/edit/edit-schema/parts/insert-row-drawer.vue`
- `blocks/edit/edit-schema/parts/schema-columns-table.vue`
- `blocks/edit/edit-schema/parts/truncate-table-dialog.vue`
- `blocks/edit/edit-schema/parts/drawer-form-footer.vue`
