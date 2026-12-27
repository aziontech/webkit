# EditSchema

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

### A. Definition surface — `Card`, `DataTable`, `TableCellActions`, `Tag`, `Button`, `DropdownMenu`, `Tooltip`, `IconButton` (required)

One `Card :padded="false"` around a `DataTable :bordered="false"` named `Columns of <table>`. The toolbar slot holds the table glyph and name, a small secondary `Tag` with the row count, an outlined Add column `Button`, the primary Insert row `Button` and a Table actions `IconButton` (with its `Tooltip`) that opens a `DropdownMenu`: Create table in the first group, Truncate table alone in the last. The rows are the columns: the name in the code font, the type as a `TableCellCategory`, the constraints in muted text (`PRIMARY KEY, NOT NULL, DEFAULT now()`, or `None`), and a per-column `TableCellActions` ("Actions for <column>") with Change type.

### B. Create table drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `SettingsGroup`, `Alert`, `Field`, `Input` (required)

A large right `Drawer` whose content is a `form` named Create table. The `PanelHeader` holds the `DrawerTitle`, one muted sentence (the database and how to reorder) and the drawer's own close button. A `fieldset` disabled while the request runs holds two `SettingsGroup`s. General has one `Field` with the table Name in the code font and why it cannot be renamed lightly. A rejection from the server goes above it as a danger `Alert` that says what happened and that the columns are kept, and on the field as its `Field.Error`, per `state/state-form-validation` (SectionRejected).

### C. Column rows — `AttributeEditor`, `Select`, `Checkbox`, `FieldError` (required)

The Columns section is an `AttributeEditor` (`v-model:items`, large, `reorderable`, `min-items` 1) named Columns with Name, Type, Default and Primary columns. The editor owns the grip (pointer drag, Arrow Up and Arrow Down), Move up and Move down, Alt+Arrow keys, Remove column (hidden on the last row), Add column with focus on the new row, and the polite announcements of every add, remove and move. Its cells are `cell-<key>` slots: the name `Input`, a type `Select` whose trigger shows the type's glyph (`#`, `T`, `{}`, `@`, `B`) and whose content has a Search types `Input` over the Data types group (value in the code font and a muted description), a default value `Input` (`NULL` placeholder) and a Primary `Checkbox`. A duplicate name shows under its cell through the editor's `errors`; no named column puts an invalid `FieldError` under the list. About data types links out. New tables start with `id int8` as the primary key and `created_at timestamptz DEFAULT now()`.

### D. CSV import and foreign keys — `FileDropzone`, `FileTokenGroup` (optional)

Two optional sections in the Create table drawer. Import data from CSV: a `FileDropzone` (one .csv) with a Browse files button that opens the system picker through `useFilePicker`; once read, the file is a `FileTokenGroup` token (Remove clears it), the columns are rebuilt from the header with types guessed from the values (`int8`, `numeric`, `bool`, `timestamptz`, else `text`; `id` becomes the primary key) and stay editable, an empty name takes the file's, and a bordered `DataTable` previews the first five rows under a line that counts columns and rows. A header with an empty name or a non-CSV file is an error on the token and blocks Create. A renamed column keeps its CSV values under the new name, and a removed column leaves the rows. Foreign keys: a second `AttributeEditor` named Foreign keys (no minimum, `No foreign keys.` when empty) with Column (the named columns), References table, References column (enabled once a table is picked) and On delete (No action, Cascade, Set null) cells as `Select`s; the editor owns Remove foreign key and Add foreign key. A key follows its column when the column is renamed, and has to be completed again when the column is removed. After Create, an incomplete row shows `Choose the column, the table and the column it references.` under its first empty cell. The success toast counts the imported rows and the keys. The drawer imports into a new table; an existing empty table imports from its own page.

### E. Add column drawer — `Switch` (required)

A large drawer with the same header and footer recipe. Column has Name (invalid when empty or when the table already has it), Type (the same `Select`) and Default value (empty for NULL, or an expression such as `now()`). Constraints has Primary key and Not null as horizontal `Field`s with a `Switch`; Primary key turns Not null on and locks it.

### F. Insert row drawer — `PanelFooter` (required)

A large drawer with one `Field` per column in table order: the label is the column name in the code font with its type at the end, the description says what an empty value does (`Generated by the database.`, `Empty uses the default, now().`, `Empty stores NULL.`). A NOT NULL column with no default is a required `Field`: its label carries the lone `*` and it has no description. An integer primary key is disabled and generated. After Insert is pressed, a NOT NULL column with no value and no default is invalid with `<column> cannot be NULL. Enter a value.` Every drawer's `PanelFooter` holds Cancel and the submit button (`:loading` while it runs).

### G. Change type drawer — `Drawer`, `CodeEditor` (required)

A large drawer with the same header and footer recipe, titled `Change the type of <column>`, because picking the new type is an edit and every edit opens in a drawer: a warning `Alert` (the table is rebuilt, every row is copied, it can't be undone, values that don't fit make it fail), the New type `Select` with the current type in its description, and the statements that will run (`BEGIN; CREATE TABLE …_new …; INSERT INTO …; DROP TABLE …; ALTER TABLE … RENAME TO …; COMMIT;`) in a read-only `CodeEditor` with `language="sql"`, where the new table keeps every column's primary key, `NOT NULL` and default. The danger Change type submit is disabled until the type differs.

### H. Truncate table dialog — `ConfirmDialog`, `CodeEditor`, `Input` (required)

A `ConfirmDialog` at its own small width titled `Truncate <table>`, following `edit/edit-delete-dialog`: a warning `Alert`, one sentence with what goes (every row, with the count) and what stays (columns, types, constraints), the `TRUNCATE TABLE <table>;` statement in a read-only `CodeEditor` without line numbers, and the typed confirmation `ConfirmDialog` draws from `confirmation-phrase` with the table name. The danger Truncate table button enables only when it matches exactly.

### Outcomes — through `toast`

Raised through `toast` with one id, so each change replaces the last toast. Schema changes are not deploys: each success names what changed and offers the next thing to do with the table, never Edit and Redeploy or View deployments. Create table: `Table events created.` with Insert row and Add column. Add column: `Column phone added to customers.` with Change type. Insert row: `Row inserted into customers.` with Insert another. Change type: `email is now text.` with Change again. Truncate: `customers truncated. 3 rows removed.` with Insert row. The toasts show when `loading` turns off with no `error`. A failed Add column, Insert row, Change type or Truncate is a danger toast with the `error` text and Try again that keeps the form; a refused Create table is the General `Alert` and the Name field error. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its tables through props and emits every change; it runs no SQL and fakes no request. `SchemaEditorTable`, `SchemaEditorProps` and the payload types are exported from `edit-schema.vue`, and `sample.ts` holds the database the variants pass. With no `tables` an empty state takes the table's place, never a sample, and only the Create table drawer can open.

| Prop                 | Type                              | What it does                                                                                                                                                   |
| -------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tables`             | `SchemaEditorTable[]`             | The database's tables; the selected one fills the definition table, every one feeds the foreign key selects. Empty or left out, the empty state.               |
| `database`           | `string`                          | The database name the drawers and messages name.                                                                                                               |
| `loading`            | `boolean`                         | A change is in flight: the open drawer or the dialog locks and its submit spins. When it turns off with no `error`, the change is applied and its toast shows. |
| `error`              | `string`                          | Why the change failed: on the Name field and in an `Alert` for Create table, in a danger toast with Try again for the others.                                  |
| `v-model:dialog`     | `SchemaEditorDialog`              | The open drawer or the dialog (`create`, `column`, `row`, `alter`, `truncate` or `none`); defaults to `create`.                                                |
| `v-model:table`      | `string`                          | The selected table's name; empty picks the first table.                                                                                                        |
| `defaultDraft`       | `{ name?, relations? }`           | The Create table name and foreign keys the drawer opens with.                                                                                                  |
| `defaultCsv`         | `SchemaEditorCsv`                 | A CSV file the Create table drawer opens with, already read.                                                                                                   |
| `defaultColumn`      | `Partial<SchemaEditorColumnForm>` | The Add column values the drawer opens with.                                                                                                                   |
| `defaultRow`         | `Record<string, string>`          | The Insert row values the drawer opens with.                                                                                                                   |
| `defaultAlterColumn` | `string`                          | The column the Change type drawer opens on.                                                                                                                    |
| `defaultSubmitted`   | `boolean`                         | The open drawer starts as if submitted, so its validation messages show.                                                                                       |
| `notify`             | `boolean`                         | Raises the success toasts; pass `false` when the page raises its own. Defaults to `true`.                                                                      |
| `labels`             | `SchemaEditorLabels`              | Copy that replaces the English defaults, key by key.                                                                                                           |

| Event          | Payload                            | When                                                               |
| -------------- | ---------------------------------- | ------------------------------------------------------------------ |
| `create-table` | `(event, table)`                   | Create table, valid: name, columns, foreign keys and the CSV rows. |
| `add-column`   | `(event, { table, column })`       | Add column, valid.                                                 |
| `insert-row`   | `(event, { table, values })`       | Insert row, valid; values keyed by column name.                    |
| `change-type`  | `(event, { table, column, type })` | Change type in the drawer.                                         |
| `truncate`     | `(event, table)`                   | Truncate table, once the typed name matches.                       |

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
