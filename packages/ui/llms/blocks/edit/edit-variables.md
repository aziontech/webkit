# EditVariables (`edit/edit-variables`)

> A key/value editor, drawn as a variables list page and the Create variable drawer its heading action opens. The list follows the view-table recipe: one client-mode `useCollection` drives the `CollectionControls` row and a data-driven `DataTable`, with a state-first-use `EmptyState` and a no-match `ListState`; each row's Edit opens the drawer on that variable, Clone emits for the app to copy it, and Delete opens the typed `ConfirmDialog` of edit-delete-dialog. In the drawer the variables are an `AttributeEditor` (add, remove, focus, announcements, minimum one row) whose `row` slot draws each variable as a pair of `InputGroupRoot` rows with `InputGroupInput` fields, a Key row with a Remove button and a Value row with a show-value button and a Secret checkbox, beside a Form or JSON view and an Upload of a .env file; v6 variables have no scope. Required and invalid states appear only after Save is pressed; the list is controlled (the block never changes a row itself): a create, edit or delete raises a success toast once `saving` or `deleting` ends with no error, clone only emits, a save or delete that fails keeps the drawer or dialog open with a danger `Alert`, a load `error` shows Retry, closing a changed drawer asks first through `useLeaveGuard`, an edited secret left empty saves as `value: undefined` to keep it, `title`, `description` and `docsHref` set the page heading and Documentation, and every visible string comes from the `labels` catalog. Built from `AttributeEditor`, `PageHeader`, `CollectionControls`, `SettingsGroup`, `DataTable`, `Card`, `EmptyState`, `TableCellId`, `TableCellLink`, `TableCellActions`, `TableCellTime`, `DropdownMenu`, `ConfirmDialog`, `Alert`, `Input`, `IconButton`, `Tooltip`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `InputGroupRoot`, `InputGroupAddon`, `InputGroupInput`, `Checkbox`, `ToggleGroup`, `MultiSelect`, `FieldDescription`, `FieldError` and `Button`; the JSON view is an Azion UI `Textarea`. A page body for ConsoleLayout.

- Surface: app
- Source: `blocks/edit/edit-variables/edit-variables.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-variables")`
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CollectionControls](../../components/collection-controls.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), `InputGroupAddon`, `InputGroupInput`, `InputGroupRoot`, [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [SettingsGroup](../../components/settings-group.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellTime`, [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-file-picker`, `use-leave-guard`, `use-locale`, `use-shortcuts`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-create-surface`

## Asked as

variables; environment variables; env vars; secrets; create variable; edit variable; variables list; variáveis; variáveis de ambiente; segredos; criar variável; key value editor; attribute editor; .env upload; editor de chave e valor; delete variable; clone variable; paste .env; paste env file; import .env; colar .env; importar variáveis; dotenv; network list; ip list; asn list; country list; bulk paste; lista de rede; lista de ips; lista de red; variables page; variables block; environment variables page; list of variables; página de variáveis

A list of key and value pairs and the drawer that edits them, here environment variables. The user scans the variables already defined, then opens Create variable to type or paste several pairs at once, and mark the sensitive ones as secret before saving them in one step. Variables in v6 have no scope: a variable is available to every workload of the account. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header, the ⌘K palette and the `main`.

## When to use

- Use the variables block for a list of key/value variables with a create/edit drawer; the key/value field itself is the AttributeEditor component.
- Users define many free-form pairs of a name and a value (environment variables, headers, metadata, tags) and often bring them from a file.
- Some values are sensitive and must be masked and write-only once saved.

## When not to use

- Conditions and actions evaluated in order: use `edit/edit-rule-builder`.
- A fixed set of named settings on one resource: use `edit/edit-resource` or `settings/settings-form`.
- A short read-only list of related records inside a settings tab: use `detail/detail-domains-card`.
- A long document or code the user edits as text: use `edit/edit-function`.

## Building blocks

### A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)

`PageHeader` titled Variables (or `title`) with a one-sentence description (or `description`) and two actions: an outlined medium Documentation that opens `docsHref` in a new tab (hidden when `docsHref` is empty) and the primary medium `Create variable`, the same height as Documentation, which opens the drawer. `ConfigProvider` only fixes the clock (`now`) for the sample, a test or a server render, so the relative update times read the same everywhere; with live data and no `now` they read the real clock.

### B. Controls row — `CollectionControls` (required)

The same controls row as `view/view-table`, one `CollectionControls` bound to one client-mode `useCollection` call: a `PropertyFilter` labeled "Filter variables" (free text over key, ID, author and type, plus Key, Author and Type properties), Refresh and Download CSV, and `CollectionPreferences` last. The filter, sort and page live in the URL; page size and columns are saved. See `skills/azion-ui-lists`.

### C. Variables table — `Card`, `DataTable`, `TableCellId`, `TableCellLink`, `TableCellTime`, `Tooltip` (required)

`Card :padded="false"` around a borderless data-driven `DataTable` bound with `v-bind="tableProps"`, with Key as the `principal`, unhideable column, then ID (hidden by default), Value and Last modified. ID is `TableCellId` ("Copy variable ID") and Value is `TableCellLink` with `copyable`; a secret value shows its mask and loses its copy control (`:copyable="!row.secret"`). Last modified is `TableCellTime` with the row's instant (a `Date` or an ISO string, never typed text such as `2 days ago`) and its `author`, so the column sorts by time and the relative text follows the locale. See `skills/azion-ui-tables`.

### D. Row actions — `TableCellActions`, `DropdownMenu` (required)

`TableCellActions`, named after the variable ("Actions for API_URL"), opens its menu of `DropdownMenu.Group`s placed `bottom-end`: Edit and Clone in the first group, Delete alone in the last. Edit opens the drawer on that variable; Clone emits `clone` and the app creates the copy; Delete opens the confirmation dialog.

### E. Create and edit drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `ConfirmDialog` (required)

A right-side `Drawer` whose content is one `form` labeled Create variable or Edit variable. `PanelHeader` holds the `DrawerTitle` and the drawer's own close button; `PanelBody` scrolls the Variables section. The form resets every time the drawer opens: from Create variable, one empty pair and the Form view; from a row's Edit, that variable's pair, with no Upload, view toggle or Add variable. A saved secret is never shown: its value starts empty with the placeholder "Leave empty to keep" and the field hint "Leave the value empty to keep the saved secret; type a new one to replace it.", the Secret checkbox is locked, and Save sends that pair with `value: undefined`, which the app must read as keep the saved secret (never as an empty value). Closing a changed drawer (Cancel, Close, Escape, an overlay tap or a route change) asks Keep editing or Discard changes through `useLeaveGuard` from `@aziontech/ui/use-leave-guard`, in `parts/variables-leave-dialog.vue`. See `skills/azion-ui-create-surface`.

### F. Variables section — `SettingsGroup`, `Button`, `ToggleGroup` (required)

A `SettingsGroup` titled Variables with a hint that says what variables are for. Its toolbar holds an outlined Upload `Button` that reads a `.env` or text file into rows, and a medium `ToggleGroup` that switches between the Form and JSON views of the same data.

### G. Key and value rows — `AttributeEditor`, `Field`, `InputGroupRoot`, `InputGroupAddon`, `InputGroupInput`, `Input`, `Tooltip`, `IconButton`, `Checkbox`, `FieldError` (required)

The rows are one `AttributeEditor` (`v-model:items`, `min-items` 1, `add-disabled` until the last pair is filled), which owns the list semantics, Add variable, Remove, the focus after each, the polite "Item n added / removed" announcement and, while editing one variable, the limit of 1 with the note "Edit one variable at a time.". Its `row` slot draws each variable as two large `InputGroupRoot` rows. The Key row joins a Key label addon, an `InputGroupInput` that turns spaces into underscores, and a Remove variable `IconButton` (hidden while only one pair is left). The Value row joins a Value label addon, an `InputGroupInput` (a password field while the value is a secret), a Show value `IconButton` and a Secret `Checkbox` named by a `Tooltip`. Errors render as `FieldError` under the pair. The editor's outlined Add variable button is enabled only when the last pair is filled, and its `info` slot carries the hint that pasting `.env` or JSON contents into an empty key creates one row per variable. Remove is named with the row number ("Remove variable 2").

### H. Paste .env panel — `Button`, `Textarea`, `FieldDescription` (optional)

In the PasteEnv state an outlined Paste .env `Button` (with `aria-expanded`) beside Upload opens an inline panel above the rows: a labelled monospace `Textarea`, a report of what the text holds ("3 variables found.", the lines that are not `KEY=value` and will be skipped, keys repeated in the text, keys already in the list whose value will be replaced), and a primary Add N variables `Button` beside Cancel. Applying merges the pairs into the rows (replace by key, append the rest), closes the panel, announces the count and returns focus to Paste .env. Parsing follows the design sample: blank lines and `#` comments are ignored, `export` is accepted, quotes are removed, the last value of a repeated key wins.

### I. JSON view — `Textarea`, `FieldDescription` (optional)

The JSON view replaces the rows with one `Textarea` labeled Variables JSON over the same entries; a `FieldError` reports a parse error in place. Switching back to Form keeps what was typed.

### J. Drawer footer — `PanelFooter`, `Button` (required)

`PanelFooter` holds an outlined medium Cancel `Button`, which closes the drawer and is disabled while saving, then the primary medium Save `Button` at the end (OD-1129-9), which submits the form and shows its loading state while saving. Save emits `save` with the pairs. When the save fails (`saveError` set), the drawer stays open with every row kept and a danger `Alert` at the top of `PanelBody` says why ("Variables not saved. You are offline; check your connection and save again."); pressing Save again retries.

### K. List states — `EmptyState`, `ListState`, `Alert`, `Button` (required)

With no variables at all, the card holds a state-first-use `EmptyState` (`No variables yet`) with Create variable and Documentation (when `docsHref` is set). When the filter matches nothing, the table's `#empty` slot holds a medium `ListState` (`filtered` from `filtersActive`, `No matching variables`) with a secondary Clear filters `Button` in its `no-match-actions` slot.

### L. Delete confirmation — `ConfirmDialog`, `Alert`, `Input`, `Button` (required)

The dialog of `edit/edit-delete-dialog`, titled Delete variable (`deleteAction(noun)` in the catalog): a warning `Alert`, one sentence on the consequence (`deleteConsequence(noun)`), and an `Input` where the user types the key. The danger Delete variable `Button` stays disabled until the trimmed value equals the key and spins while `deleting`; Cancel closes the dialog. A confirmation, never an edit form: every edit happens in the drawer.

The list is controlled: the block never adds, changes or removes a row itself. A save or a delete runs while `saving` or `deleting` is set; when it ends with no error the drawer or dialog closes with a success toast ("API_KEY created." or "3 variables created.", "API_KEY updated.", "API_KEY deleted."), and the app passes the new `variables`. A failed delete keeps the dialog open with a danger `Alert` (`deleteError`) in place of the warning, and Delete variable runs again. Clone only emits `clone`; the app creates the copy, refreshes the list and raises its own toast. A list that fails to load (`error`) shows a danger `Alert` with Retry in the table's place.

### M. Network list drawer — `Drawer`, `SettingsGroup`, `ToggleGroup`, `Button`, `Textarea`, `FieldDescription`, `AttributeEditor`, `MultiSelect` (optional)

In the NetworkList state the same drawer recipe creates a network list for firewall rules: a General section with a required Name, then an Entries section whose `ToggleGroup` picks the type (IP/CIDR, ASN, Countries). IP/CIDR and ASN entries are an `AttributeEditor` in list mode, large, with an Address (or ASN) column in the code font through `cell-value` and an optional Comment, at most 200 rows; a paste that would pass 200 says how many lines will be skipped and adds only what fits. Paste list opens the panel of H for a whole list, one entry per line with `#` comments: its report counts the entries found, names the lines that are not valid ("Line 4 is not an IPv4 or IPv6 address, or a CIDR range") and the lines already in the list that will be skipped. Add N entries appends every new line as a row, valid or not, and each invalid row shows its own error under the field right away, so the user fixes the list line by line instead of retyping it; typed rows are checked only after Save, and empty rows are ignored once one row is filled. Countries is a required `MultiSelect`. Save validates, moves focus to the first field in error, then closes the drawer and raises a success toast with the entry count.

### N. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes its variables through props and emits every action; it fetches nothing and saves nothing. `VariablesVariable`, `VariablesDraft`, `VariablesSavePayload` and `VariablesProps` are exported from `edit-variables.vue`, and `sample.ts` holds the sample variables the block renders when `variables` is left out (and never while `loading` or `error` is set).

The block is a folder. `edit-variables.vue` is the wiring: the props, the list rows, the row actions and the save. `parts/` holds its regions: `variables-list.vue` (the controls row and the table, on `useCollection`), `variables-drawer-form.vue` (the drawer form with its header, alert, fieldset and Save), `variables-entries.vue` (the Variables section: rows, JSON view and import tools), `variables-leave-dialog.vue` (the Keep editing or Discard changes dialog), `paste-panel.vue` with `env-paste-panel.vue` (the inline paste panel), and `network-list-fields.vue` (the network list sections). `composables/use-variables-form.ts` owns the drawer form state and validation and provides it to the parts, `composables/use-variables-request.ts` waits for a save or delete to land, `composables/use-network-list-form.ts` does the same for the network list, and `lib/` holds the pure helpers (the copy catalog, the `.env` and JSON parsing, the row type, the network list rules). The PasteEnv and NetworkList variants render the same parts with their own sample text from `sample.ts`. `azion-ui add` copies every file listed in `block.json` `files`.

| Prop          | Type                  | What it does                                                                                                                                              |
| ------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variables`   | `VariablesVariable[]` | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none.                                              |
| `loading`     | `boolean`             | The list is loading or refreshing: Refresh spins; the table shows its loading state only while it has no rows, and keeps them on screen during a refresh. |
| `error`       | `string`              | Why the list could not load; a danger `Alert` with Retry takes the table's place.                                                                         |
| `saving`      | `boolean`             | The save is in flight: the drawer locks and Save spins. When it turns off with no `saveError`, the drawer closes.                                         |
| `saveError`   | `string`              | Why the save failed, in the danger `Alert` at the top of the drawer; every pair is kept so Save retries.                                                  |
| `deleting`    | `boolean`             | The delete is in flight: Delete variable spins. When it turns off with no `deleteError`, the dialog closes.                                               |
| `deleteError` | `string`              | Why the delete failed, in a danger `Alert` in the dialog; Delete variable runs again.                                                                     |
| `title`       | `string`              | The page title; empty reads `pageTitle` from the catalog (Variables).                                                                                     |
| `description` | `string`              | The sentence under the title; empty reads `pageDescription` from the catalog.                                                                             |
| `docsHref`    | `string`              | Where Documentation opens, in the heading and the first-use state; empty hides the button.                                                                |
| `labels`      | `VariablesLabels`     | Copy that replaces the English defaults of `lib/variables-copy.ts`, key by key.                                                                           |
| `defaultOpen` | `boolean`             | The create drawer starts open.                                                                                                                            |
| `now`         | `Date`                | A fixed clock the Last modified times read, for a test or a server render. Leave it out in the app; the sample uses its own.                              |

| Event     | Payload                         | When                                                                                          |
| --------- | ------------------------------- | --------------------------------------------------------------------------------------------- |
| `refresh` | `(event)`                       | Refresh.                                                                                      |
| `retry`   | `(event)`                       | Retry in the load error `Alert`.                                                              |
| `save`    | `(event, { variable, values })` | Save passed validation; `variable` is the row being edited, or `null` when creating `values`. |
| `clone`   | `(event, variable)`             | Clone in the row menu; the app creates the copy and passes the new list.                      |
| `delete`  | `(event, variable)`             | The delete dialog was confirmed; set `deleting` while it runs, then pass the list without it. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import EditVariables, {
    type VariablesSavePayload,
    type VariablesVariable
  } from './edit-variables.vue'

  const { data, pending, error: loadError, refresh } = useVariables()
  const { saving, error, run } = useSaveVariables()
  const { deleting, error: deleteError, remove } = useDeleteVariable()
  const save = (_event: Event, payload: VariablesSavePayload) => run(payload).then(refresh)
  const drop = (_event: Event, variable: VariablesVariable) => remove(variable.id).then(refresh)
</script>

<template>
  <EditVariables
    :variables="data ?? []"
    :loading="pending"
    :error="loadError ? 'Variables did not load. Check your connection and try again.' : ''"
    :saving="saving"
    :save-error="error ? 'Variables not saved. Check your connection and save again.' : ''"
    :deleting="deleting"
    :delete-error="deleteError ? 'Variable not deleted. Try again.' : ''"
    @refresh="refresh"
    @retry="refresh"
    @save="save"
    @delete="drop"
  />
</template>
```

Then delete the sample variables from `sample.ts` and their import. With no `saving` (or `deleting`) set during the `save` (or `delete`) handler the block treats the request as done at once, which is how it runs on its sample.

## Do

- Validate only after Save is pressed; then flag each empty, malformed or duplicated key under its own pair and move focus to the first field in error.
- Keep secret values masked in the list and in the drawer, and say in the hint that secrets are write-only once saved.
- Let users bring pairs in bulk: Upload, Paste .env, paste into a key, or edit as JSON.
- Before pasted pairs land, say how many were found, which lines are skipped and which keys will be replaced.
- Build the rows on `AttributeEditor` so add, remove, focus and announcements behave the same on every key and value editor.
- Keep the label of each field inside its `InputGroupAddon`, tied to the field by `for`.
- Reset the drawer on open so a closed and reopened drawer never shows stale rows.
- Open the drawer from a URL flag (a link such as `?create=1`) in `onMounted`, after the page renders in the browser, so a server render never draws an open drawer the browser then has to tear down.
- Follow `skills/azion-ui-form` for required states and `skills/azion-ui-lists` for the list page.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't show required errors on first render or while the user is still typing the first pair.
- Don't offer Remove on the last remaining pair.
- Don't drop invalid pasted lines silently, and don't add duplicate keys from a paste: replace the existing value and say so.
- Don't reveal a saved secret value in the table, a tooltip or the copy control.
- Don't drop Cancel from the drawer footer or put it after Save; every create and edit drawer has Cancel first and the primary action last.
- Don't edit a variable in a dialog; the dialog only confirms a delete.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/variables-copy.ts`; pass `labels` with any key (`{ createVariable: 'Criar variável' }`) to replace it.
- **Title and create action:** "Variables" and "Create variable"; the drawer title repeats "Create variable", or reads "Edit variable" from a row.
- **Empty states:** "No variables yet" / "Create a variable to store a value your services read at runtime."; "No matching variables" / "No variable matches these filters."
- **Delete dialog:** title and danger button "Delete variable"; the prompt reads "Type API_BASE_URL to confirm."
- **Field placeholders:** none on the key and value; the example (the key API_URL with the value https://api.example.com) sits in the description under the rows, so an empty field never reads as filled.
- **Toasts:** "API_KEY created.", "3 variables created.", "API_KEY updated.", "API_KEY deleted."; save failure "Variables not saved. You are offline; check your connection and save again."
- **Errors:** short and specific, e.g. "Key is required.", "Use only uppercase letters, numbers, and underscores."
- **Secret control:** "Mark as secret" and "Unmark as secret"; the hint states the rule, e.g. "Secret values are hidden and write-only after saving."
- **Network list:** title "Create network list"; types "IP/CIDR", "ASN", "Countries"; panel label "Paste one address per line"; report "7 entries found. Text after # is kept as the comment.", "Lines 4 and 8 are not an IPv4 or IPv6 address, or a CIDR range; they are added with an error to fix.", "Line 7 is already in the list and will be skipped."; row error "198.51.100.300 is not an IPv4 or IPv6 address, or a CIDR range."; toast "Office and partners created."
- **Paste panel:** label "Paste .env contents"; report "3 variables found. Lines starting with # are ignored.", "Line 5 is not KEY=value with an uppercase key and will be skipped.", "CACHE_TTL is already in the list; its value will be replaced."; buttons "Paste .env", "Add 3 variables", "Cancel".
- **Buttons:** verb first, three words or fewer, e.g. "Upload", "Add variable", "Save".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- Every key and value field has a visible `label` in its addon; an invalid field sets `aria-invalid` and points to its `FieldError` through `aria-describedby`.
- Icon-only controls (Remove variable, Show value, Hide value, row actions, toolbar) carry an `aria-label` that matches their `Tooltip`.
- The Secret `Checkbox` has an `aria-label` naming what it toggles.
- The `ToggleGroup` is labeled "Variables view"; the Upload button opens the system file picker through `useFilePicker`, so no hidden input sits in the tab order.
- Adding a pair moves focus to its new Key field; removing one moves focus to the pair now in its place (or Add variable); both are announced in a polite live region by `AttributeEditor`.
- The paste panel's `Textarea` is described by its report, so skipped lines and replaced keys are read with the field; Paste .env exposes `aria-expanded`, and applying announces how many variables were added.
- The drawer traps focus while open and returns it to Create variable on close. A changed drawer asks before it closes, in a `ConfirmDialog` that takes the focus and gives it back.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- The table rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, Enter opens the focused variable in the edit drawer as the row menu's Edit does, and Delete or Backspace opens the delete dialog. After a delete, focus lands on the next row.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the open drawer's form from any field, the same as Save, in the create and edit drawer, the Paste .env drawer and the network list drawer. Save carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- List: the variables list page with the controls row and table, from `variables` (the sample when left out); the drawer is closed. `loading` spins Refresh; the table draws skeleton rows only on a first load and keeps its rows during a refresh.
- Load failed: `error` is set; a danger `Alert` with Retry replaces the controls row and table.
- First use: `variables` is `[]`; the card holds the state-first-use `EmptyState` with Create variable.
- No match: the filter matches nothing; the table shows the no-match `ListState` with Clear filters.
- Edit: a row's Edit opens the drawer on that variable; Save emits `save` with the variable and raises "<KEY> updated." once `saving` ends with no error.
- Save failed: `saveError` is set when the save ends; the drawer stays open with its rows and a danger `Alert` above the sections.
- Delete: a row's Delete opens the typed confirmation; confirming emits `delete` and raises "<KEY> deleted." once `deleting` ends with no error; a `deleteError` keeps the dialog open with a danger `Alert`.
- Create: `defaultOpen`; the drawer open with one empty pair and the Form view; errors appear only after Save.
- PasteEnv: Create variable opens the drawer with one pair and the Paste .env panel holding a pasted file with a comment, an `export`, a skipped lowercase line and a repeated key that is already in the list; Add 3 variables merges them.
- NetworkList: Create network list opens the drawer named Office and partners, type IP/CIDR, with the Paste list panel holding nine lines: a comment line, two lines that are not valid addresses and one already pasted above; Add 7 entries appends them as rows, the two invalid ones showing their errors.

## Related

- `create/create-drawer`: the general drawer create pattern this drawer follows.
- `view/view-table`: the controls row and table recipe the list page reuses.
- `edit/edit-rule-builder`: a drawer for ordered conditions and behaviors instead of free pairs.
- `state/state-form-validation`: when and how errors appear after Save.
- `InputGroupRoot`: joins label, field and actions into one row; see `skills/azion-ui-form`.
- `AttributeEditor` and `TagEditor`: the components behind the rows; `TagEditor` for resource tags.

## Variants

- `List` — primary (the files below)
- `Create` — The list page with the create drawer open on load (`defaultOpen`): one empty Key and Value pair in an `AttributeEditor`, the Form view selected, all reset each time the drawer opens. Add variable waits for the last pair to be filled; Save flags the empty or malformed fields only after it is pressed, then emits `save` with the pairs.
- `PasteEnv` — The Variables page header with its drawer already open, so the state shows what it names: Create variable opens the drawer with the Paste .env panel open on a pasted file: the report counts the pairs found, names the line that will be skipped, the key repeated in the text and the key already in the list whose value will be replaced, and Add 3 variables merges them into the rows, announces the count and returns focus to Paste .env.
- `NetworkList` — A Network lists page header with its drawer already open, so the state shows what it names: Create network list opens a drawer with a Name, a type `ToggleGroup` (IP/CIDR, ASN, Countries) and the entries as an `AttributeEditor` of address and comment rows; Paste list holds a pasted list of nine lines whose report counts 7 entries, names the 2 lines that are not valid addresses and the line already in the list, and Add 7 entries appends them as rows where each invalid line shows its own error. Countries is a `MultiSelect`; Save checks every row and raises a success toast.

Each variant is the same screen in another state: `get_block("edit/edit-variables", { variant })`, or the file under `blocks/edit/edit-variables/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add edit/edit-variables`.

- `blocks/edit/edit-variables/edit-variables.vue` (`List`)
- `blocks/edit/edit-variables/sample.ts`
- `blocks/edit/edit-variables/lib/paste-report.ts`
- `blocks/edit/edit-variables/lib/variables-format.ts`
- `blocks/edit/edit-variables/lib/variables-rows.ts`
- `blocks/edit/edit-variables/lib/network-list.ts`
- `blocks/edit/edit-variables/lib/variables-copy.ts`
- `blocks/edit/edit-variables/composables/use-variables-form.ts`
- `blocks/edit/edit-variables/composables/use-variables-request.ts`
- `blocks/edit/edit-variables/composables/use-network-list-form.ts`
- `blocks/edit/edit-variables/parts/variables-list.vue`
- `blocks/edit/edit-variables/parts/variables-drawer-form.vue`
- `blocks/edit/edit-variables/parts/variables-entries.vue`
- `blocks/edit/edit-variables/parts/variables-leave-dialog.vue`
- `blocks/edit/edit-variables/parts/paste-panel.vue`
- `blocks/edit/edit-variables/parts/env-paste-panel.vue`
- `blocks/edit/edit-variables/parts/variables-env-entries.vue`
- `blocks/edit/edit-variables/parts/network-list-fields.vue`
