# EditVariables (`edit/edit-variables`)

> A key/value editor, drawn as a variables list page and the Create variable drawer its heading action opens. The list follows the view-table recipe: one client-mode `useCollection` drives a `PropertyFilter`, `CollectionPreferences` and a data-driven `DataTable`, with a state-first-use and a no-match `EmptyState`; each row's Edit opens the drawer on that variable, Clone inserts a copy below it, and Delete opens the typed `ConfirmDialog` of edit-delete-dialog. In the drawer the variables are an `AttributeEditor` (add, remove, focus, announcements, minimum one row) whose `row` slot draws each variable as a pair of `InputGroupRoot` rows with `InputGroupInput` fields, a Key row with a Remove button and a Value row with a show-value button and a Secret checkbox, beside a Form or JSON view and an Upload of a .env file; every scope is an `InputGroupRoot` joining its label, a `MultiSelect` of resources and an enable `Switch`, with Global giving way to any specific scope. Required and invalid states appear only after Save is pressed; every create, edit, clone and delete raises a success toast, and a save that fails keeps the drawer open with a danger `Alert`. Built from `AttributeEditor`, `PageHeader`, `PropertyFilter`, `CollectionPreferences`, `SettingsGroup`, `DataTable`, `Card`, `EmptyState`, `TableCellId`, `TableCellLink`, `TableCellActions`, `TableCellTime`, `DropdownMenu`, `ConfirmDialog`, `Alert`, `Input`, `IconButton`, `Tooltip`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `InputGroupRoot`, `InputGroupAddon`, `InputGroupInput`, `Checkbox`, `ToggleGroup`, `MultiSelect`, `Switch`, `FieldError` and `Button`; the JSON view is an Azion UI `Textarea`. A page body for ConsoleLayout.

- Surface: app
- Source: `blocks/edit/edit-variables/edit-variables.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-variables")`
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), `InputGroupAddon`, `InputGroupInput`, `InputGroupRoot`, [Kbd](../../components/kbd.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [SettingsGroup](../../components/settings-group.md), [Switch](../../components/switch.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellTime`, [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-file-picker`, `use-shortcuts`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-create-surface`

## Asked as

variables; environment variables; env vars; secrets; create variable; edit variable; variables list; variáveis; variáveis de ambiente; segredos; criar variável; key value editor; attribute editor; .env upload; editor de chave e valor; delete variable; clone variable; paste .env; paste env file; import .env; colar .env; importar variáveis; dotenv; network list; ip list; asn list; country list; bulk paste; lista de rede; lista de ips; lista de red; variables page; variables block; environment variables page; list of variables; página de variáveis

A list of key and value pairs and the drawer that edits them, here environment variables. The user scans the variables already defined, then opens Create variable to type or paste several pairs at once, mark the sensitive ones as secret, and select where they apply (the whole account, or specific environments, projects, services or policies) before saving them in one step. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header, the ⌘K palette and the `main`.

## When to use

- Use the variables block for a list of key/value variables with a create/edit drawer; the key/value field itself is the AttributeEditor component.
- Users define many free-form pairs of a name and a value (environment variables, headers, metadata, tags) and often bring them from a file.
- Some values are sensitive and must be masked and write-only once saved.
- Each pair applies to a scope the user picks from existing resources.

## When not to use

- Conditions and actions evaluated in order: use `edit/edit-rule-builder`.
- A fixed set of named settings on one resource: use `edit/edit-resource` or `settings/settings-form`.
- A short read-only list of related records inside a settings tab: use `detail/detail-domains-card`.
- A long document or code the user edits as text: use `edit/edit-function`.

## Building blocks

### A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)

`PageHeader` titled Variables with a one-sentence description and two actions: an outlined medium Documentation and the primary medium `Create variable`, the same height as Documentation, which opens the drawer. `ConfigProvider` only fixes the clock (`now`) for the sample, a test or a server render, so the relative update times read the same everywhere; with live data and no `now` they read the real clock.

### B. Controls row — `PropertyFilter`, `Tooltip`, `IconButton`, `CollectionPreferences` (required)

The same controls row as `view/view-table`, all bound to one client-mode `useCollection` call: a `PropertyFilter` labeled "Filter variables" (free text over key, ID, author and type, plus Key, Author and Type properties), outlined `IconButton`s for Refresh and Download CSV, each named by a `Tooltip`, and `CollectionPreferences` last. The filter, sort and page live in the URL; page size and columns are saved. See `skills/azion-ui-lists`.

### C. Variables table — `Card`, `DataTable`, `TableCellId`, `TableCellLink`, `TableCellTime`, `Tooltip` (required)

`Card :padded="false"` around a borderless data-driven `DataTable` bound with `v-bind="tableProps"`, with Key as the `principal`, unhideable column, then ID (hidden by default), Value, Scope and Last modified. ID is `TableCellId` ("Copy variable ID") and Value is `TableCellLink` with `copyable`; a secret value shows its mask and loses its copy control (`:copyable="!row.secret"`). Last modified is `TableCellTime` with the row's instant (a `Date` or an ISO string, never typed text such as `2 days ago`) and its `author`, so the column sorts by time and the relative text follows the locale. See `skills/azion-ui-tables`.

### D. Row actions — `TableCellActions`, `DropdownMenu` (required)

`TableCellActions`, named after the variable ("Actions for API_URL"), opens its menu of `DropdownMenu.Group`s placed `bottom-end`: Edit and Clone in the first group, Delete alone in the last. Edit opens the drawer on that variable; Clone inserts a copy right below it with `_COPY` appended to the key; Delete opens the confirmation dialog.

### E. Create and edit drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody` (required)

A right-side `Drawer` whose content is one `form` labeled Create variable or Edit variable. `PanelHeader` holds the `DrawerTitle` and the drawer's own close button; `PanelBody` scrolls the Variables and Scope sections. The form resets every time the drawer opens: from Create variable, one empty pair, the Form view, Global the only scope on; from a row's Edit, that variable's pair and scopes, with no Upload, view toggle or Add variable. A saved secret is never shown: its value starts empty, an empty value keeps the saved secret, and the Secret checkbox is locked. See `skills/azion-ui-create-surface`.

### F. Variables section — `SettingsGroup`, `Button`, `ToggleGroup` (required)

A `SettingsGroup` titled Variables with a hint that says what variables are for. Its toolbar holds an outlined Upload `Button` that reads a `.env` or text file into rows, and a medium `ToggleGroup` that switches between the Form and JSON views of the same data.

### G. Key and value rows — `AttributeEditor`, `Field`, `InputGroupRoot`, `InputGroupAddon`, `InputGroupInput`, `Input`, `Tooltip`, `IconButton`, `Checkbox`, `FieldError` (required)

The rows are one `AttributeEditor` (`v-model:items`, `min-items` 1, `add-disabled` until the last pair is filled), which owns the list semantics, Add variable, Remove, the focus after each, the polite "Item n added / removed" announcement and, while editing one variable, the limit of 1 with the note "Edit one variable at a time.". Its `row` slot draws each variable as two large `InputGroupRoot` rows. The Key row joins a Key label addon, an `InputGroupInput` that turns spaces into underscores, and a Remove variable `IconButton` (hidden while only one pair is left). The Value row joins a Value label addon, an `InputGroupInput` (a password field while the value is a secret), a Show value `IconButton` and a Secret `Checkbox` named by a `Tooltip`. Errors render as `FieldError` under the pair. The editor's outlined Add variable button is enabled only when the last pair is filled, and its `info` slot carries the hint that pasting `.env` or JSON contents into an empty key creates one row per variable. Remove is named with the row number ("Remove variable 2").

### H. Paste .env panel — `Button`, `Textarea`, `FieldDescription` (optional)

In the PasteEnv state an outlined Paste .env `Button` (with `aria-expanded`) beside Upload opens an inline panel above the rows: a labelled monospace `Textarea`, a report of what the text holds ("3 variables found.", the lines that are not `KEY=value` and will be skipped, keys repeated in the text, keys already in the list whose value will be replaced), and a primary Add N variables `Button` beside Cancel. Applying merges the pairs into the rows (replace by key, append the rest), closes the panel, announces the count and returns focus to Paste .env. Parsing follows the design sample: blank lines and `#` comments are ignored, `export` is accepted, quotes are removed, the last value of a repeated key wins.

### I. JSON view — `Textarea`, `FieldDescription` (optional)

The JSON view replaces the rows with one `Textarea` labeled Variables JSON over the same entries; a `FieldError` reports a parse error in place. Switching back to Form keeps what was typed.

### J. Scope — `SettingsGroup`, `InputGroupRoot`, `InputGroupAddon`, `MultiSelect`, `Input`, `Switch`, `FieldError` (required)

A `SettingsGroup` titled Scope with one large `InputGroupRoot` per scope type: a label addon, a `MultiSelect` of resources with a search `Input` (Global shows "The entire account" instead, with "Turns off by itself when another scope is on." as a `FieldDescription` under the row), and an enable `Switch`. Global turns off when any specific scope turns on. An enabled scope with no resource selected shows a required `FieldError`.

### K. Drawer footer — `PanelFooter`, `Button` (required)

`PanelFooter` holds an outlined medium Cancel `Button`, which closes the drawer and is disabled while saving, then the primary medium Save `Button` at the end (OD-1129-9), which submits the form and shows its loading state while saving. Save emits `save` with the pairs. When the save fails (`saveError` set), the drawer stays open with every row kept and a danger `Alert` at the top of `PanelBody` says why ("Variables not saved. You are offline; check your connection and save again."); pressing Save again retries.

### L. List states — `EmptyState`, `Button` (required)

With no variables at all, the card holds a state-first-use `EmptyState` (`No variables yet`) with Create variable and Documentation. When the filter matches nothing, the table's `#empty` slot holds a no-match `EmptyState` (`No matching variables`) with an outlined Clear filters `Button`.

### M. Delete confirmation — `ConfirmDialog`, `Alert`, `Input`, `Button` (required)

The dialog of `edit/edit-delete-dialog`, titled Delete variable: a warning `Alert`, one sentence on the consequence, and an `Input` where the user types the key. The danger Delete variable `Button` stays disabled until the trimmed value equals the key; Cancel closes the dialog.

Every change confirms itself with a success toast: "API_KEY created." or "3 variables created.", "API_KEY updated.", "API_KEY cloned as API_KEY_COPY.", "API_KEY deleted.".

### N. Network list drawer — `Drawer`, `SettingsGroup`, `ToggleGroup`, `Button`, `Textarea`, `FieldDescription`, `AttributeEditor`, `MultiSelect` (optional)

In the NetworkList state the same drawer recipe creates a network list for firewall rules: a General section with a required Name, then an Entries section whose `ToggleGroup` picks the type (IP/CIDR, ASN, Countries). IP/CIDR and ASN entries are an `AttributeEditor` in list mode, large, with an Address (or ASN) column in the code font through `cell-value` and an optional Comment, at most 200 rows; a paste that would pass 200 says how many lines will be skipped and adds only what fits. Paste list opens the panel of H for a whole list, one entry per line with `#` comments: its report counts the entries found, names the lines that are not valid ("Line 4 is not an IPv4 or IPv6 address, or a CIDR range") and the lines already in the list that will be skipped. Add N entries appends every new line as a row, valid or not, and each invalid row shows its own error under the field right away, so the user fixes the list line by line instead of retyping it; typed rows are checked only after Save, and empty rows are ignored once one row is filled. Countries is a required `MultiSelect`. Save validates, moves focus to the first field in error, then closes the drawer and raises a success toast with the entry count.

### O. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes its variables through props and emits every action; it fetches nothing and saves nothing. `VariablesVariable`, `VariablesScope`, `VariablesDraft`, `VariablesSavePayload` and `VariablesProps` are exported from `edit-variables.vue`, and `sample.ts` holds the sample variables the block renders when `variables` is left out (and never while `loading` is set).

The block is a folder. `edit-variables.vue` is the wiring: the props, the list rows, the row actions and the save. `parts/` holds its regions: `variables-list.vue` (the controls row and the table, on `useCollection`), `variables-drawer-form.vue` (the drawer form with its header, alert, fieldset and Save), `variables-entries.vue` (the Variables section: rows, JSON view and import tools), `variables-scope-group.vue` (the Scope section), `paste-panel.vue` with `env-paste-panel.vue` (the inline paste panel), and `network-list-fields.vue` (the network list sections). `composables/use-variables-form.ts` owns the drawer form state and validation and provides it to the parts, `composables/use-network-list-form.ts` does the same for the network list, and `lib/` holds the pure helpers (the `.env` and JSON parsing, the scopes, the row updates, the network list rules). The PasteEnv and NetworkList variants render the same parts with their own sample text from `sample.ts`. `azion-ui add` copies every file listed in `block.json` `files`.

| Prop          | Type                  | What it does                                                                                                                                              |
| ------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variables`   | `VariablesVariable[]` | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none.                                              |
| `loading`     | `boolean`             | The list is loading or refreshing: Refresh spins; the table shows its loading state only while it has no rows, and keeps them on screen during a refresh. |
| `saving`      | `boolean`             | The save is in flight: the drawer locks and Save spins. When it turns off with no `saveError`, the drawer closes.                                         |
| `saveError`   | `string`              | Why the save failed, in the danger `Alert` at the top of the drawer; every pair is kept so Save retries.                                                  |
| `defaultOpen` | `boolean`             | The create drawer starts open.                                                                                                                            |
| `now`         | `Date`                | A fixed clock the Last modified times read, for a test or a server render. Leave it out in the app; the sample uses its own.                              |

| Event     | Payload                         | When                                                                                          |
| --------- | ------------------------------- | --------------------------------------------------------------------------------------------- |
| `refresh` | `(event)`                       | Refresh.                                                                                      |
| `save`    | `(event, { variable, values })` | Save passed validation; `variable` is the row being edited, or `null` when creating `values`. |
| `clone`   | `(event, variable)`             | Clone in the row menu; the copy is already in the table below it.                             |
| `delete`  | `(event, variable)`             | The delete dialog was confirmed; the row is already gone from the table.                      |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import EditVariables, { type VariablesSavePayload } from './edit-variables.vue'

  const { data, pending, refresh } = useVariables()
  const { saving, error, run } = useSaveVariables()
  const save = (_event: Event, payload: VariablesSavePayload) => run(payload).then(refresh)
</script>

<template>
  <EditVariables
    :variables="data ?? []"
    :loading="pending"
    :saving="saving"
    :save-error="error ? 'Variables not saved. Check your connection and save again.' : ''"
    @refresh="refresh"
    @save="save"
  />
</template>
```

Then delete the sample variables from `sample.ts` and their import. With no `saving` set during the `save` handler the block treats the save as done at once, which is how it runs on its sample.

## Do

- Validate only after Save is pressed; then flag each empty, malformed or duplicated key under its own pair and move focus to the first field in error.
- Keep secret values masked in the list and in the drawer, and say in the hint that secrets are write-only once saved.
- Let users bring pairs in bulk: Upload, Paste .env, paste into a key, or edit as JSON.
- Before pasted pairs land, say how many were found, which lines are skipped and which keys will be replaced.
- Build the rows on `AttributeEditor` so add, remove, focus and announcements behave the same on every key and value editor.
- Keep the label of each field inside its `InputGroupAddon`, tied to the field by `for`.
- Reset the drawer on open so a closed and reopened drawer never shows stale rows.
- Follow `skills/azion-ui-form` for required states and `skills/azion-ui-lists` for the list page.
- Raise toasts with `toast` only; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so this page body never renders a `Toaster`.

## Don't

- Don't show required errors on first render or while the user is still typing the first pair.
- Don't offer Remove on the last remaining pair.
- Don't drop invalid pasted lines silently, and don't add duplicate keys from a paste: replace the existing value and say so.
- Don't reveal a saved secret value in the table, a tooltip or the copy control.
- Don't drop Cancel from the drawer footer or put it after Save; every create and edit drawer has Cancel first and the primary action last.
- Don't keep Global on together with a specific scope.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/variables-copy.ts`; pass `labels` with any key (`{ createVariable: 'Criar variável' }`) to replace it.
- **Title and create action:** "Variables" and "Create variable"; the drawer title repeats "Create variable", or reads "Edit variable" from a row.
- **Empty states:** "No variables yet" / "Create a variable to store a value your services read at runtime."; "No matching variables" / "No variable matches these filters."
- **Delete dialog:** title and danger button "Delete variable"; the prompt reads "Type API_BASE_URL to confirm."
- **Field placeholders:** none on the key and value; the example (the key API_URL with the value https://api.example.com) sits in the description under the rows, so an empty field never reads as filled.
- **Toasts:** "API_KEY created.", "3 variables created.", "API_KEY updated.", "API_KEY cloned as API_KEY_COPY.", "API_KEY deleted."; save failure "Variables not saved. You are offline; check your connection and save again."
- **Errors:** short and specific, e.g. "Key is required.", "Use only uppercase letters, numbers, and underscores.", "Select at least one resource for this scope."
- **Secret control:** "Mark as secret" and "Unmark as secret"; the hint states the rule, e.g. "Secret values are hidden and write-only after saving."
- **Network list:** title "Create network list"; types "IP/CIDR", "ASN", "Countries"; panel label "Paste one address per line"; report "7 entries found. Text after # is kept as the comment.", "Lines 4 and 8 are not an IPv4 or IPv6 address, or a CIDR range; they are added with an error to fix.", "Line 7 is already in the list and will be skipped."; row error "198.51.100.300 is not an IPv4 or IPv6 address, or a CIDR range."; toast "Office and partners created."
- **Paste panel:** label "Paste .env contents"; report "3 variables found. Lines starting with # are ignored.", "Line 5 is not KEY=value with an uppercase key and will be skipped.", "CACHE_TTL is already in the list; its value will be replaced."; buttons "Paste .env", "Add 3 variables", "Cancel".
- **Buttons:** verb first, three words or fewer, e.g. "Upload", "Add variable", "Save".
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- Every key and value field has a visible `label` in its addon; an invalid field sets `aria-invalid` and points to its `FieldError` through `aria-describedby`.
- Icon-only controls (Remove variable, Show value, Hide value, row actions, toolbar) carry an `aria-label` that matches their `Tooltip`.
- The Secret `Checkbox` and each scope `Switch` have an `aria-label` naming what they toggle, e.g. "Enable Project scope".
- The `ToggleGroup` is labeled "Variables view"; the Upload button opens the system file picker through `useFilePicker`, so no hidden input sits in the tab order.
- Adding a pair moves focus to its new Key field; removing one moves focus to the pair now in its place (or Add variable); both are announced in a polite live region by `AttributeEditor`.
- The paste panel's `Textarea` is described by its report, so skipped lines and replaced keys are read with the field; Paste .env exposes `aria-expanded`, and applying announces how many variables were added.
- The drawer traps focus while open and returns it to Create variable on close.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- The table rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, Enter opens the focused variable in the edit drawer as the row menu's Edit does, and Delete or Backspace opens the delete dialog. After a delete, focus lands on the next row.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the open drawer's form from any field, the same as Save, in the create and edit drawer, the Paste .env drawer and the network list drawer. Save carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- List: the variables list page with the controls row and table, from `variables` (the sample when left out); the drawer is closed. `loading` spins Refresh; the table draws skeleton rows only on a first load and keeps its rows during a refresh.
- First use: `variables` is `[]`; the card holds the state-first-use `EmptyState` with Create variable.
- No match: the filter matches nothing; the table shows the no-match `EmptyState` with Clear filters.
- Edit: a row's Edit opens the drawer on that variable; Save emits `save` with the variable and replaces it in the list and raises "<KEY> updated.".
- Save failed: `saveError` is set when the save ends; the drawer stays open with its rows and a danger `Alert` above the sections.
- Delete: a row's Delete opens the typed confirmation; confirming emits `delete`, removes the row and raises "<KEY> deleted.".
- Create: `defaultOpen`; the drawer open with one empty pair, the Form view and Global on; errors appear only after Save.
- PasteEnv: Create variable opens the drawer with one pair and the Paste .env panel holding a pasted file with a comment, an `export`, a skipped lowercase line and a repeated key that is already in the list; Add 3 variables merges them.
- NetworkList: Create network list opens the drawer named Office and partners, type IP/CIDR, with the Paste list panel holding nine lines: a comment line, two lines that are not valid addresses and one already pasted above; Add 7 entries appends them as rows, the two invalid ones showing their errors.

## Related

- `create/create-drawer` — the general drawer create pattern this drawer follows.
- `view/view-table` — the controls row and table recipe the list page reuses.
- `edit/edit-rule-builder` — a drawer for ordered conditions and behaviors instead of free pairs.
- `state/state-form-validation` — when and how errors appear after Save.
- `InputGroupRoot` — joins label, field and actions into one row; see `skills/azion-ui-form`.
- `AttributeEditor` and `TagEditor` — the components behind the rows; `TagEditor` for resource tags.

## Variants

- `List` — primary (the code below)
- `Create` — The list page with the create drawer open on load (`defaultOpen`): one empty Key and Value pair in an `AttributeEditor`, the Form view selected and Global the only scope switched on, all reset each time the drawer opens. Add variable waits for the last pair to be filled; Save flags the empty or malformed fields only after it is pressed, then emits `save` with the pairs and their scope.
- `PasteEnv` — The Variables page header with its drawer already open, so the state shows what it names: Create variable opens the drawer with the Paste .env panel open on a pasted file: the report counts the pairs found, names the line that will be skipped, the key repeated in the text and the key already in the list whose value will be replaced, and Add 3 variables merges them into the rows, announces the count and returns focus to Paste .env.
- `NetworkList` — A Network lists page header with its drawer already open, so the state shows what it names: Create network list opens a drawer with a Name, a type `ToggleGroup` (IP/CIDR, ASN, Countries) and the entries as an `AttributeEditor` of address and comment rows; Paste list holds a pasted list of nine lines whose report counts 7 entries, names the 2 lines that are not valid addresses and the line already in the list, and Add 7 entries appends them as rows where each invalid line shows its own error. Countries is a `MultiSelect`; Save checks every row and raises a success toast.

Each variant is the same screen in another state: `get_block("edit/edit-variables", { variant })`, or the file under `blocks/edit/edit-variables/variants/`.

## Code (`List`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Drawer from '@aziontech/ui/drawer-root'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { computed, nextTick, ref, watch } from 'vue'

  import { provideVariablesForm, useVariablesForm } from './composables/use-variables-form'
  import { VARIABLES_COPY, type VariablesCopy } from './lib/variables-copy'
  import {
    cloneKey,
    insertAfter,
    touched,
    updateRow,
    type VariablesRow,
    withType
  } from './lib/variables-rows'
  import { createScopes, scopesFor } from './lib/variables-scope'
  import VariablesDrawerForm from './parts/variables-drawer-form.vue'
  import VariablesEntries from './parts/variables-entries.vue'
  import VariablesList from './parts/variables-list.vue'
  import VariablesScopeGroup from './parts/variables-scope-group.vue'
  import { sampleNow, sampleVariables } from './sample'

  /** Where a variable applies: the whole account, or one environment, project, service or policy. */
  export interface VariablesScope {
    /** global, environment, project, service or policy. */
    type: string
    /** The resource ID; empty for global. */
    id: string
    /** The resource name shown in the Scope column; empty for global. */
    name: string
  }

  /** One saved variable, a row of the table. */
  export interface VariablesVariable {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** The variable name, uppercase letters, numbers and underscores. */
    key: string
    /** The value; a secret's value is shown masked. */
    value: string
    /** Whether the value is hidden and write-only. */
    secret: boolean
    /** Where the variable applies. */
    scope: VariablesScope[]
    /** Who changed it last. */
    lastEditor: string
    /** That person's avatar URL; empty shows the initials. */
    lastEditorAvatar: string
    /** When it changed last: a Date or an ISO 8601 string. */
    lastModified: Date | string
  }

  /** One pair the drawer saves, with the scope chosen for every pair. */
  export interface VariablesDraft {
    /** The variable name. */
    key: string
    /** The value; empty when an edited secret keeps its saved value. */
    value: string
    /** Whether the value is a secret. */
    secret: boolean
    /** Where the variable applies. */
    scope: VariablesScope[]
  }

  /** What Save sends. */
  export interface VariablesSavePayload {
    /** The variable being edited, or null when the drawer creates new ones. */
    variable: VariablesVariable | null
    /** The pairs in the drawer. */
    values: VariablesDraft[]
  }

  export interface VariablesProps {
    /** The variables to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    variables?: VariablesVariable[]
    /** The list is loading or refreshing: Refresh spins and the table shows its loading state. */
    loading?: boolean
    /** The save is in flight: the drawer locks and Save spins; when it ends with no saveError the drawer closes. */
    saving?: boolean
    /** Why the save failed, shown in the danger alert at the top of the drawer; the pairs are kept. */
    saveError?: string
    /** The create drawer starts open. */
    defaultOpen?: boolean
    /** A fixed moment the Last modified times read (a test, a server render). Left out, the real clock; the sample uses its own. */
    now?: Date
    /** Copy that replaces the English defaults, key by key. */
    labels?: VariablesLabels
  }

  /** The block's own copy; any key replaces the English default. */
  export type VariablesLabels = Partial<VariablesCopy>

  const props = withDefaults(defineProps<VariablesProps>(), {
    variables: undefined,
    loading: false,
    saving: false,
    saveError: '',
    defaultOpen: false,
    now: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    save: [event: Event, payload: VariablesSavePayload]
    clone: [event: Event, variable: VariablesVariable]
    delete: [event: Event, variable: VariablesVariable]
  }>()

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))

  const source = computed<VariablesVariable[]>(
    () => props.variables ?? (props.loading ? [] : sampleVariables)
  )
  const clock = computed(
    () => props.now ?? (props.variables || props.loading ? undefined : sampleNow)
  )
  const rows = ref<VariablesRow[]>([])
  watch(
    source,
    (next) => {
      rows.value = next.map((variable) => withType(copy.value, variable))
    },
    { immediate: true }
  )
  const editing = ref<VariablesRow | null>(null)
  const existingKeys = computed(() =>
    rows.value
      .filter((variable) => variable.id !== editing.value?.id)
      .map((variable) => variable.key)
  )

  const refresh = (event: MouseEvent) => {
    if (props.loading) return
    emit('refresh', event)
  }

  let nextVariableId = rows.value.length
  const newVariableId = () => `v-${String((nextVariableId += 1)).padStart(3, '0')}`

  const drawerOpen = ref(props.defaultOpen)
  const openCreate = () => {
    editing.value = null
    drawerOpen.value = true
  }

  const pending = ref<VariablesRow | null>(null)
  const deleteOpen = ref(false)
  const confirmDelete = (event: Event) => {
    if (!pending.value) return
    const key = pending.value.key
    emit('delete', event, pending.value)
    rows.value = rows.value.filter((variable) => variable.id !== pending.value?.id)
    deleteOpen.value = false
    toast.success(copy.value.variableDeleted(key))
  }

  const cloneRow = (event: Event, row: VariablesRow) => {
    const clone = touched(copy.value, {
      ...row,
      id: newVariableId(),
      key: cloneKey(rows.value, row.key)
    })
    emit('clone', event, row)
    rows.value = insertAfter(rows.value, row.id, clone)
    toast.success(copy.value.variableCloned(row.key, clone.key))
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: VariablesRow) => {
    if (value === 'edit') {
      editing.value = row
      drawerOpen.value = true
    } else if (value === 'duplicate') {
      cloneRow(event, row)
    } else if (value === 'delete') {
      pending.value = row
      deleteOpen.value = true
    }
  }

  const form = useVariablesForm({
    existingKeys,
    lockedSecret: () => Boolean(editing.value?.secret),
    copy: () => copy.value
  })
  provideVariablesForm(form)

  const submitting = computed(() => props.saving)
  const saveError = ref(props.defaultOpen ? props.saveError : '')
  const pendingSave = ref<VariablesSavePayload | null>(null)

  const drawerTitle = computed(() =>
    editing.value ? copy.value.editDrawerTitle : copy.value.createDrawerTitle
  )
  const drawerDescription = computed(() => {
    if (!editing.value) return copy.value.createDrawerDescription
    if (editing.value.secret) return copy.value.editSecretDescription
    return copy.value.editDescription
  })

  watch(drawerOpen, (isOpen) => {
    if (!isOpen) return
    const current = editing.value
    form.reset(
      current
        ? [form.createEntry(current.key, current.secret ? '' : current.value, current.secret)]
        : [form.createEntry()],
      current ? scopesFor(copy.value, current.scope) : createScopes(copy.value)
    )
    pendingSave.value = null
    saveError.value = ''
  })

  const finishSave = ({ variable, values }: VariablesSavePayload) => {
    if (variable) {
      rows.value = updateRow(copy.value, rows.value, variable.id, values)
      toast.success(copy.value.variableUpdated(values[0].key))
    } else {
      rows.value = [
        ...values.map((value) => touched(copy.value, { ...value, id: newVariableId() })),
        ...rows.value
      ]
      toast.success(
        values.length === 1
          ? copy.value.variableCreated(values[0].key)
          : copy.value.variablesCreated(values.length)
      )
    }
    editing.value = null
    drawerOpen.value = false
  }

  watch(
    () => props.saveError,
    (message) => {
      if (drawerOpen.value) saveError.value = message
    }
  )

  watch(
    () => props.saving,
    (now, was) => {
      const payload = pendingSave.value
      if (!was || now || !payload) return
      pendingSave.value = null
      if (props.saveError) {
        saveError.value = props.saveError
        return
      }
      finishSave(payload)
    }
  )

  const submit = async (event: Event, formEl: HTMLFormElement | null) => {
    if (submitting.value || !(await form.check(formEl))) return
    saveError.value = ''
    const payload: VariablesSavePayload = { variable: editing.value, values: form.drafts() }
    emit('save', event, payload)
    await nextTick()
    if (props.saving) {
      pendingSave.value = payload
      return
    }
    if (props.saveError) {
      saveError.value = props.saveError
      return
    }
    finishSave(payload)
  }
</script>

<template>
  <ConfigProvider :now="clock">
    <div class="layout-column layout-boundary flex flex-col">
      <PageHeader
        :title="copy.pageTitle"
        :description="copy.pageDescription"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            href="https://example.com/docs/variables"
            target="_blank"
            size="medium"
          />
          <Button
            :label="copy.createVariable"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="openCreate"
          />
        </template>
      </PageHeader>

      <VariablesList
        :rows="rows"
        :loading="loading"
        :labels="labels"
        @refresh="refresh"
        @create="openCreate"
        @row-action="onRowAction"
      />

      <Drawer
        v-model:open="drawerOpen"
        size="large"
        side="end"
      >
        <VariablesDrawerForm
          :title="drawerTitle"
          :description="drawerDescription"
          :shortcut-label="copy.saveShortcut"
          :labels="labels"
          :active="drawerOpen"
          :submitting="submitting"
          :save-error="saveError"
          @submit="submit"
          @cancel="drawerOpen = false"
        >
          <VariablesEntries
            :editing="!!editing"
            :secret-locked="Boolean(editing?.secret)"
            :labels="labels"
          />
          <VariablesScopeGroup :labels="labels" />
        </VariablesDrawerForm>
      </Drawer>

      <ConfirmDialog
        v-model:open="deleteOpen"
        :title="copy.deleteTitle"
        size="medium"
        :confirm-label="copy.deleteConfirm"
        :confirmation-phrase="pending?.key ?? ''"
        @confirm="confirmDelete"
      >
        <div class="flex flex-col gap-(--spacing-md)">
          <Alert
            severity="warning"
            :label="copy.deleteWarning"
          />
          <p class="m-0 text-body-sm text-(--text-muted)">
            {{ copy.deleteConsequence }}
          </p>
        </div>
      </ConfirmDialog>
    </div>
  </ConfigProvider>
</template>
```

## `sample.ts`

```ts
import type { VariablesVariable } from './edit-variables.vue'
import type { VariablesScopeOption } from './lib/variables-scope'

export const sampleNow = new Date(Date.UTC(2026, 10, 10, 12))

export const sampleVariables: VariablesVariable[] = [
  {
    id: 'v-001',
    key: 'API_BASE_URL',
    value: 'https://api.example.com',
    secret: false,
    scope: [{ type: 'global', id: '', name: '' }],
    lastEditor: 'Ethan Brooks',
    lastEditorAvatar: '',
    lastModified: '2026-10-10T12:00:00Z'
  },
  {
    id: 'v-002',
    key: 'PAYMENT_SECRET_KEY',
    value: 'sk_example_4f8a2c9e',
    secret: true,
    scope: [{ type: 'environment', id: 'env-production', name: 'Production' }],
    lastEditor: 'Jordan Kim',
    lastEditorAvatar: '',
    lastModified: '2026-09-08T12:00:00Z'
  },
  {
    id: 'v-003',
    key: 'FEATURE_FLAGS',
    value: 'checkout_v2,dark_mode',
    secret: false,
    scope: [{ type: 'service', id: '3344556677', name: 'storefront' }],
    lastEditor: 'Taylor Reed',
    lastEditorAvatar: '',
    lastModified: '2026-09-08T12:00:00Z'
  },
  {
    id: 'v-004',
    key: 'DATABASE_PASSWORD',
    value: 'p4ssw0rd-r0t4t3d',
    secret: true,
    scope: [{ type: 'policy', id: '5540117', name: 'production-policy' }],
    lastEditor: 'John Smith',
    lastEditorAvatar: '',
    lastModified: '2026-09-08T12:00:00Z'
  },
  {
    id: 'v-005',
    key: 'MAX_UPLOAD_MB',
    value: '25',
    secret: false,
    scope: [{ type: 'global', id: '', name: '' }],
    lastEditor: 'Sam Lee',
    lastEditorAvatar: '',
    lastModified: '2026-08-06T12:00:00Z'
  }
]

export const sampleEnv = [
  '# Copied from the project .env',
  'API_BASE_URL=https://api.example.com',
  'CACHE_TTL=300',
  'export FEATURE_FLAGS="search,checkout"',
  'api_token=example',
  'CACHE_TTL=600'
].join('\n')

export const sampleNetworkList = [
  '# Office and partner ranges',
  '203.0.113.0/24  # head office',
  '198.51.100.17',
  '198.51.100.300',
  '2001:db8::/32  # partner VPN',
  '192.0.2.44',
  '198.51.100.17',
  '192.0.2.0/33',
  '192.0.2.128/25  # staging'
].join('\n')

export const sampleScopeOptions: Record<string, VariablesScopeOption[]> = {
  environment: [
    { value: 'env-production', label: 'Production' },
    { value: 'env-preview', label: 'Preview' },
    { value: 'env-stage', label: 'Stage' }
  ],
  project: [
    { value: '1020655', label: 'web-app' },
    { value: '1020828', label: 'docs-site' },
    { value: '1021001', label: 'api-gateway' },
    { value: '1021174', label: 'mobile-backend' }
  ],
  service: [
    { value: '4410203040', label: 'checkout' },
    { value: '3344556677', label: 'storefront' },
    { value: '8899001122', label: 'search' },
    { value: '9988776655', label: 'marketing-site' }
  ],
  policy: [
    { value: '5540117', label: 'production-policy' },
    { value: '5540118', label: 'staging-policy' },
    { value: '5540119', label: 'api-hardening' },
    { value: '5540120', label: 'checkout-shield' }
  ]
}
```

## `lib/paste-report.ts`

```ts
import { nextTick, type Ref } from 'vue'

export const closePastePanel = async (
  open: Ref<boolean>,
  toggle: Ref<{ $el?: HTMLElement } | null>
): Promise<void> => {
  open.value = false
  await nextTick()
  toggle.value?.$el?.focus()
}
```

## `lib/variables-format.ts`

```ts
/** A key and value read from a file, a paste or the JSON view. */
export type VariablesPair = { key: string; value: string }

export const formatKey = (value: string): string => value.replace(/\s/g, '_').toUpperCase()

const unquote = (value: string) => {
  const quote = value[0]
  if ((quote === '"' || quote === "'") && value.length > 1 && value.at(-1) === quote) {
    return value.slice(1, -1)
  }
  return value
}

export const parseEnvFile = (
  content: string | undefined
): { parsed: VariablesPair[]; invalidLines: number[] } => {
  const parsed: VariablesPair[] = []
  const invalidLines: number[] = []
  String(content ?? '')
    .split(/\r?\n/)
    .forEach((line, index) => {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) return
      const declaration = trimmed.startsWith('export ') ? trimmed.slice(7).trim() : trimmed
      const match = declaration.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/)
      if (!match) {
        invalidLines.push(index + 1)
        return
      }
      parsed.push({ key: match[1], value: unquote(match[2]) })
    })
  return { parsed, invalidLines }
}

const jsonValue = (value: unknown): string => {
  if (typeof value === 'string') return value
  if (value == null) return ''
  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}

export const parseJsonObject = (content: string): VariablesPair[] | null => {
  const parsed: unknown = JSON.parse(content)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
  return Object.entries(parsed)
    .filter(([key]) => key.trim())
    .map(([key, value]) => ({ key: formatKey(key), value: jsonValue(value) }))
}

export const parsePasted = (content: string | undefined): VariablesPair[] | null => {
  const text = String(content ?? '').trim()
  if (!text) return null
  if (text.startsWith('{')) {
    try {
      const pairs = parseJsonObject(text)
      return pairs?.length ? pairs : null
    } catch {
      return null
    }
  }
  const { parsed, invalidLines } = parseEnvFile(text)
  return invalidLines.length || !parsed.length ? null : parsed
}

export const envPasteReport = (
  text: string,
  listedKeys: string[]
): { pairs: VariablesPair[]; invalidLines: number[]; repeated: string[]; replaced: string[] } => {
  const { parsed, invalidLines } = parseEnvFile(text)
  const byKey = new Map(parsed.map((pair) => [pair.key, pair]))
  const repeated = [...new Set(parsed.map((pair) => pair.key))].filter(
    (key) => parsed.filter((pair) => pair.key === key).length > 1
  )
  const listed = new Set(listedKeys)
  const replaced = [...byKey.keys()].filter((key) => listed.has(key))
  return { pairs: [...byKey.values()], invalidLines, repeated, replaced }
}

export const plural = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`
```

## `lib/variables-rows.ts`

```ts
import type { VariablesDraft, VariablesVariable } from '../edit-variables.vue'
import type { VariablesCopy } from './variables-copy'

/** A table row: the variable with its Plain or Secret type for the filter. */
export type VariablesRow = VariablesVariable & { type: string }

export const SECRET_MASK = '••••••••'

export const withType = (copy: VariablesCopy, variable: VariablesVariable): VariablesRow => ({
  ...variable,
  type: variable.secret ? copy.typeSecret : copy.typePlain
})

export const touched = (
  copy: VariablesCopy,
  variable: Omit<VariablesVariable, 'lastEditor' | 'lastEditorAvatar' | 'lastModified'>
): VariablesRow =>
  withType(copy, {
    ...variable,
    lastEditor: 'Jane Doe',
    lastEditorAvatar: '',
    lastModified: new Date()
  })

export const updateRow = (
  copy: VariablesCopy,
  rows: VariablesRow[],
  id: string,
  [changed]: VariablesDraft[]
): VariablesRow[] =>
  rows.map((variable) =>
    variable.id === id
      ? touched(copy, {
          ...variable,
          ...changed,
          value: changed.secret && !changed.value ? variable.value : changed.value
        })
      : variable
  )

export const cloneKey = (rows: VariablesRow[], key: string): string => {
  const taken = new Set(rows.map((variable) => variable.key))
  let candidate = `${key}_COPY`
  let n = 1
  while (taken.has(candidate)) candidate = `${key}_COPY_${(n += 1)}`
  return candidate
}

export const insertAfter = (
  rows: VariablesRow[],
  id: string,
  copy: VariablesRow
): VariablesRow[] => {
  const index = rows.findIndex((variable) => variable.id === id)
  return [...rows.slice(0, index + 1), copy, ...rows.slice(index + 1)]
}
```

## `lib/variables-scope.ts`

```ts
import type { VariablesScope } from '../edit-variables.vue'
import { sampleScopeOptions } from '../sample'
import type { VariablesCopy } from './variables-copy'

/** One resource a scope can select. */
export type VariablesScopeOption = { value: string; label: string }

/** One scope row of the drawer. */
export type VariablesScopeState = {
  type: string
  label: string
  plural: string
  placeholder: string
  enabled: boolean
  ids: string[]
  query: string
  options: VariablesScopeOption[]
}

const SCOPE_TYPES = [
  { type: 'global', labelKey: 'scopeGlobal', pluralKey: '' },
  { type: 'environment', labelKey: 'scopeEnvironment', pluralKey: 'scopeEnvironments' },
  { type: 'project', labelKey: 'scopeProject', pluralKey: 'scopeProjects' },
  { type: 'service', labelKey: 'scopeService', pluralKey: 'scopeServices' },
  { type: 'policy', labelKey: 'scopePolicy', pluralKey: 'scopePolicies' }
] as const satisfies readonly {
  type: string
  labelKey: keyof VariablesCopy
  pluralKey: keyof VariablesCopy | ''
}[]

const scopeWords = (copy: VariablesCopy) =>
  SCOPE_TYPES.map((scope) => ({
    type: scope.type,
    label: copy[scope.labelKey],
    plural: scope.pluralKey ? copy[scope.pluralKey] : ''
  }))

export const createScopes = (copy: VariablesCopy): VariablesScopeState[] =>
  scopeWords(copy).map((scope) => ({
    ...scope,
    placeholder: scope.plural ? copy.scopePlaceholder(scope.plural) : '',
    enabled: scope.type === 'global',
    ids: [],
    query: '',
    options: sampleScopeOptions[scope.type] ?? []
  }))

export const scopesFor = (copy: VariablesCopy, scope: VariablesScope[]): VariablesScopeState[] =>
  createScopes(copy).map((item) => {
    const ids = (scope ?? []).filter((entry) => entry.type === item.type).map((entry) => entry.id)
    return item.type === 'global'
      ? { ...item, enabled: ids.length > 0 }
      : { ...item, enabled: ids.length > 0, ids }
  })

export const setScopeEnabled = (
  scopes: VariablesScopeState[],
  scope: VariablesScopeState,
  enabled: boolean
): void => {
  if (scope.type === 'global') return
  scope.enabled = enabled
  scope.ids = enabled ? scope.options.map((option) => option.value) : []
  scope.query = ''
  scopes[0].enabled = !scopes.some((item) => item.type !== 'global' && item.enabled)
}

export const scopeMissing = (scope: VariablesScopeState): boolean =>
  scope.enabled && scope.type !== 'global' && scope.ids.length === 0

export const scopeDisplay =
  (copy: VariablesCopy, scope: VariablesScopeState) =>
  (ids: unknown[]): string => {
    if (!ids?.length) return ''
    if (ids.length > 1) return copy.scopeSelected(ids.length, scope.plural)
    return scope.options.find((option) => option.value === ids[0])?.label ?? String(ids[0])
  }

export const visibleScopeOptions = (scope: VariablesScopeState): VariablesScopeOption[] => {
  const query = scope.query.trim().toLowerCase()
  if (!query) return scope.options
  return scope.options.filter((option) => option.label.toLowerCase().includes(query))
}

export const scopePayload = (scopes: VariablesScopeState[]): VariablesScope[] =>
  scopes.flatMap((scope) => {
    if (!scope.enabled) return []
    if (scope.type === 'global') return [{ type: 'global', id: '', name: '' }]
    return scope.ids.map((id) => ({
      type: scope.type,
      id,
      name: scope.options.find((option) => option.value === id)?.label ?? id
    }))
  })

const scopeDetail = (copy: VariablesCopy, type: string, names: string[], pluralName: string) => {
  if (type === 'global') return ''
  return names.length === 1 ? names[0] : copy.scopeCount(names.length, pluralName)
}

export const scopeSummary = (
  copy: VariablesCopy,
  scope: VariablesScope[] | undefined
): { label: string; detail: string }[] =>
  scopeWords(copy)
    .map((entry) => ({
      ...entry,
      names: (scope ?? []).filter((item) => item.type === entry.type).map((item) => item.name)
    }))
    .filter((entry) => entry.names.length > 0)
    .map((group) => ({
      label: group.label,
      detail: scopeDetail(copy, group.type, group.names, group.plural)
    }))
```

## `lib/network-list.ts`

```ts
import type { VariablesCopy } from './variables-copy'

/** One row of a network list: the address or ASN, a comment, and whether it came from a paste. */
export type NetworkListEntry = { value: string; note: string; pasted: boolean }

/** The words of an IP/CIDR or ASN list. */
export type NetworkListCopy = {
  column: string
  placeholder: string
  noun: string
  rule: string
  hint: string
}

export const networkListTypes = (copy: VariablesCopy) => [
  { label: copy.networkTypeIp, value: 'ip' },
  { label: copy.networkTypeAsn, value: 'asn' },
  { label: copy.networkTypeCountries, value: 'countries' }
]

export const networkListWords = (
  copy: VariablesCopy,
  kind: string
): NetworkListCopy | undefined => {
  if (kind === 'ip')
    return {
      column: copy.ipColumn,
      placeholder: copy.ipPlaceholder,
      noun: copy.ipNoun,
      rule: copy.ipRule,
      hint: copy.ipHint
    }
  if (kind === 'asn')
    return {
      column: copy.asnColumn,
      placeholder: copy.asnPlaceholder,
      noun: copy.asnNoun,
      rule: copy.asnRule,
      hint: copy.asnHint
    }
  return undefined
}

export const countryOptions = (copy: VariablesCopy) => [
  { value: 'AR', label: copy.countryArgentina },
  { value: 'BR', label: copy.countryBrazil },
  { value: 'CL', label: copy.countryChile },
  { value: 'DE', label: copy.countryGermany },
  { value: 'IN', label: copy.countryIndia },
  { value: 'JP', label: copy.countryJapan },
  { value: 'MX', label: copy.countryMexico },
  { value: 'PT', label: copy.countryPortugal },
  { value: 'US', label: copy.countryUnitedStates }
]

export const NETWORK_LIST_LIMIT = 200

const isIPv4 = (value: string) => {
  const parts = value.split('.')
  return parts.length === 4 && parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255)
}

const isIPv6 = (value: string) =>
  /^[0-9a-f:]+$/i.test(value) &&
  value.includes(':') &&
  (value.match(/::/g) ?? []).length <= 1 &&
  value.split(':').every((group) => group.length <= 4)

const validIp = (raw: string) => {
  const [address, prefix, extra] = raw.split('/')
  if (extra !== undefined) return false
  const v4 = isIPv4(address)
  if (!v4 && !isIPv6(address)) return false
  if (prefix === undefined) return true
  if (!/^\d{1,3}$/.test(prefix)) return false
  return Number(prefix) <= (v4 ? 32 : 128)
}

const validAsn = (raw: string) => {
  const digits = raw.replace(/^AS/i, '')
  return /^\d{1,10}$/.test(digits) && Number(digits) >= 1 && Number(digits) <= 4294967295
}

export const entryError = (copy: VariablesCopy, kind: string, value: string): string => {
  const text = value.trim()
  if (!text) return kind === 'ip' ? copy.ipRequired : copy.asnRequired
  const ok = kind === 'ip' ? validIp(text) : validAsn(text)
  return ok ? '' : copy.entryInvalid(text, kind === 'ip' ? copy.ipRule : copy.asnRule)
}

const normalize = (kind: string, value: string) =>
  kind === 'asn' ? value.trim().replace(/^AS/i, '') : value.trim().toLowerCase()

export const createListEntry = (value = '', note = '', pasted = false): NetworkListEntry => ({
  value,
  note,
  pasted
})

export const listPasteReport = (
  copy: VariablesCopy,
  text: string,
  kind: string,
  rows: NetworkListEntry[]
): { lines: NetworkListEntry[]; duplicates: number[]; invalid: number[] } => {
  const seen = new Set(
    rows.filter((entry) => entry.value.trim()).map((entry) => normalize(kind, entry.value))
  )
  const lines: NetworkListEntry[] = []
  const duplicates: number[] = []
  const invalid: number[] = []
  text.split(/\r?\n/).forEach((line, index) => {
    const [body, ...comment] = line.split('#')
    const value = body.trim()
    if (!value) return
    const key = normalize(kind, value)
    if (seen.has(key)) {
      duplicates.push(index + 1)
      return
    }
    seen.add(key)
    if (entryError(copy, kind, value)) invalid.push(index + 1)
    lines.push(createListEntry(value, comment.join('#').trim(), true))
  })
  return { lines, duplicates, invalid }
}
```

## `lib/variables-copy.ts`

```ts
const count = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`

export const VARIABLES_COPY = {
  pageTitle: 'Variables',
  pageDescription: 'Configure variable names, values, and settings for use across your projects.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  createVariable: 'Create variable',

  variableCreated: (key: string) => `${key} created.`,
  variablesCreated: (total: number) => `${count(total, 'variable', 'variables')} created.`,
  variableUpdated: (key: string) => `${key} updated.`,
  variableDeleted: (key: string) => `${key} deleted.`,
  variableCloned: (key: string, cloneKey: string) => `${key} cloned as ${cloneKey}.`,

  deleteTitle: 'Delete variable',
  deleteConfirm: 'Delete variable',
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteConsequence:
    'The selected variable will be deleted, and services in its scope stop reading it on their next deployment.',

  filterPlaceholder: 'Filter variables',
  filterAriaLabel: 'Filter variables',
  refresh: 'Refresh',
  downloadCsv: 'Download CSV',
  tablePreferences: 'Table preferences',
  columnKey: 'Key',
  columnId: 'ID',
  columnValue: 'Value',
  columnScope: 'Scope',
  columnLastModified: 'Last modified',
  filterAuthor: 'Author',
  filterType: 'Type',
  typePlain: 'Plain',
  typeSecret: 'Secret',
  idResource: 'variable',
  edit: 'Edit',
  clone: 'Clone',
  delete: 'Delete',
  emptyTitle: 'No variables yet',
  emptyDescription: 'Create a variable to store a value your services read at runtime.',
  noMatchTitle: 'No matching variables',
  noMatchDescription: 'No variable matches these filters.',
  clearFilters: 'Clear filters',

  createDrawerTitle: 'Create variable',
  editDrawerTitle: 'Edit variable',
  createDrawerDescription: 'Create one or more variables and define where they are available.',
  editSecretDescription: 'Leave the value empty to keep the saved secret.',
  editDescription: 'Change the key, value or scope of this variable.',
  saveShortcut: 'Save variable',
  shortcutGroup: 'Drawer',
  cancel: 'Cancel',
  save: 'Save',

  variablesSection: 'Variables',
  variablesHint:
    'Store values your services read at runtime. Add one row per variable, or import a .env file.',
  upload: 'Upload',
  viewForm: 'Form',
  viewJson: 'JSON',
  viewAriaLabel: 'Variables view',
  addVariable: 'Add variable',
  removeVariable: 'Remove variable',
  entriesAriaLabel: 'Variables',
  keyLabel: 'Key',
  valueLabel: 'Value',
  secretLabel: 'Secret',
  hideValue: 'Hide value',
  showValue: 'Show value',
  secretOnTooltip: 'The value is hidden and write-only.',
  markSecret: 'Mark as secret',
  unmarkSecret: 'Unmark as secret',
  editLimit: 'Edit one variable at a time.',
  entryExample: 'For example, the key API_URL with the value https://api.example.com.',
  pasteIntoKeyHint:
    'Paste JSON or .env contents into an empty key field to create one row per variable.',
  jsonAriaLabel: 'Variables JSON',
  jsonFormatHint: 'Use a JSON object format, for example:',
  secretHint:
    'Secret values are hidden and write-only after saving. Once saved as a secret, this behavior cannot be changed.',
  noVariables: 'Add at least one variable.',

  keyRequired: 'Key is required.',
  keyFormat: 'Use only uppercase letters, numbers, and underscores.',
  keyDuplicated: (keys: string) => `Duplicated key: ${keys}`,
  keyExists: (key: string) => `${key} already exists in this list.`,
  valueRequired: 'Value is required.',
  jsonNotObject: 'Variables must be a JSON object with key/value pairs.',
  jsonInvalid: 'Variables must be valid JSON.',

  scopeSection: 'Scope',
  scopeHint:
    'Global covers the entire account and turns off when you enable a specific scope. Each scope starts with every resource selected. Scope cannot be changed after the variable is created.',
  scopeGlobal: 'Global',
  scopeEnvironment: 'Environment',
  scopeProject: 'Project',
  scopeService: 'Service',
  scopePolicy: 'Policy',
  scopeEnvironments: 'environments',
  scopeProjects: 'projects',
  scopeServices: 'services',
  scopePolicies: 'policies',
  scopeEntireAccount: 'The entire account',
  scopeGlobalHint: 'Turns off by itself when another scope is on.',
  scopeMissing: 'Select at least one resource for this scope.',
  scopeSearch: 'Search',
  scopeEnable: (scope: string) => `Enable ${scope} scope`,
  scopePlaceholder: (plural: string) => `Select ${plural}`,
  scopeSelected: (total: number, plural: string) => `Selected ${total} ${plural}`,
  scopeCount: (total: number, plural: string) => `${total} ${plural}`,

  lineList: (lines: number[]) =>
    lines.length === 1
      ? `Line ${lines[0]} is`
      : `Lines ${lines.slice(0, -1).join(', ')} and ${lines.at(-1)} are`,
  addFound: (found: string) => `Add ${found}`,

  pasteEnv: 'Paste .env',
  pasteEnvLabel: 'Paste .env contents',
  variablesCount: (total: number) => count(total, 'variable', 'variables'),
  envInvalid: (lines: string) =>
    `${lines} not KEY=value with an uppercase key and will be skipped.`,
  envRepeated: (keys: string) => `${keys} appears more than once; the last value is kept.`,
  envReplaced: (keys: string) => `${keys} is already in the list; its value will be replaced.`,
  envFound: (found: string) => `${found} found. Lines starting with # are ignored.`,
  envAdded: (found: string) => `${found} added from the pasted text.`,

  networkGeneral: 'General',
  networkGeneralHint: 'Names the list where firewall rules pick it.',
  networkName: 'Name',
  networkNamePlaceholder: 'Office and partners',
  networkNameRequired: 'Name is required.',
  networkEntries: 'Entries',
  networkCountriesHint: 'The countries the list matches, by where the request comes from.',
  networkTypeAriaLabel: 'List type',
  networkTypeIp: 'IP/CIDR',
  networkTypeAsn: 'ASN',
  networkTypeCountries: 'Countries',
  pasteList: 'Paste list',
  networkPasteLabel: (noun: string) => `Paste one ${noun} per line`,
  entriesCount: (total: number) => count(total, 'entry', 'entries'),
  networkFound: (found: string) => `${found} found. Text after # is kept as the comment.`,
  networkInvalid: (lines: string, rule: string, total: number) =>
    `${lines} not ${rule}; ${total === 1 ? 'it is' : 'they are'} added with an error to fix.`,
  networkDuplicates: (lines: string) => `${lines} already in the list and will be skipped.`,
  networkOverflow: (limit: number, overflow: number) =>
    `A list holds at most ${limit} entries; the last ${overflow} will be skipped.`,
  networkAdded: (added: number, invalid: number) =>
    `${count(added, 'entry', 'entries')} added from the pasted list.${
      invalid ? ` ${invalid} ${invalid === 1 ? 'needs' : 'need'} a fix.` : ''
    }`,
  addNoun: (noun: string) => `Add ${noun}`,
  removeNoun: (noun: string) => `Remove ${noun}`,
  networkEntriesAriaLabel: (column: string) => `${column} entries`,
  commentColumn: 'Comment',
  commentPlaceholder: 'Optional',
  ipColumn: 'Address',
  ipNoun: 'address',
  ipPlaceholder: '203.0.113.0/24',
  ipRule: 'an IPv4 or IPv6 address, or a CIDR range',
  ipHint: 'One IPv4 or IPv6 address or CIDR range per row, with an optional comment.',
  ipRequired: 'Enter an address.',
  asnColumn: 'ASN',
  asnNoun: 'ASN',
  asnPlaceholder: 'AS64500',
  asnRule: 'a number from 1 to 4294967295, with or without AS',
  asnHint: 'One autonomous system number per row, written 64500 or AS64500.',
  asnRequired: 'Enter an ASN.',
  entryInvalid: (value: string, rule: string) => `${value} is not ${rule}.`,
  countriesLabel: 'Countries',
  countriesPlaceholder: 'Select countries',
  countriesMissing: 'Select at least one country.',
  countriesCount: (total: number) => `${total} countries`,
  countryArgentina: 'Argentina',
  countryBrazil: 'Brazil',
  countryChile: 'Chile',
  countryGermany: 'Germany',
  countryIndia: 'India',
  countryJapan: 'Japan',
  countryMexico: 'Mexico',
  countryPortugal: 'Portugal',
  countryUnitedStates: 'United States'
}

export type VariablesCopy = typeof VARIABLES_COPY
```

## `composables/use-variables-form.ts`

```ts
import { useFilePicker } from '@aziontech/ui/use-file-picker'
import {
  computed,
  type ComputedRef,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  nextTick,
  provide,
  reactive,
  type Ref,
  ref,
  toValue,
  useId,
  watch
} from 'vue'

import type { VariablesDraft } from '../edit-variables.vue'
import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'
import {
  formatKey,
  parseEnvFile,
  parseJsonObject,
  parsePasted,
  type VariablesPair
} from '../lib/variables-format'
import {
  createScopes,
  scopeMissing,
  scopePayload,
  type VariablesScopeState
} from '../lib/variables-scope'

const writable = <T>(source: Ref<T>) =>
  computed({
    get: () => source.value,
    set: (value: T) => {
      source.value = value
    }
  })

/** One key and value row of the drawer. */
export type VariablesEntry = {
  key: string
  id: number
  value: string
  secret: boolean
  visible: boolean
}

/** Why a key or value is not accepted. */
export type VariablesEntryProblem = { type: 'helper' | 'invalid' | 'required'; message: string }

export interface UseVariablesFormOptions {
  /** Keys already saved, which a new pair may not reuse. */
  existingKeys: MaybeRefOrGetter<string[]>
  /** True while the edited variable is a saved secret: its value may stay empty. */
  lockedSecret?: MaybeRefOrGetter<boolean>
  /** The block copy the validation messages and scope rows read; English by default. */
  copy?: MaybeRefOrGetter<VariablesCopy>
}

export interface UseVariablesFormReturn {
  /** The id prefix of every field in the drawer. */
  formId: string
  /** The rows in the drawer. */
  entries: Ref<VariablesEntry[]>
  /** Form or JSON. */
  view: Ref<string>
  /** The text of the JSON view. */
  jsonText: Ref<string>
  /** Why the JSON view cannot be read; empty when it can. */
  jsonError: Ref<string>
  /** True once Save was pressed. */
  submitted: Ref<boolean>
  /** The rows that hold a key or a value. */
  filledEntries: ComputedRef<VariablesEntry[]>
  /** True when no row holds a key or a value. */
  noVariables: ComputedRef<boolean>
  /** True when the last row is filled, so another one may be added. */
  canAdd: ComputedRef<boolean>
  /** The scope rows. */
  scopes: VariablesScopeState[]
  /** A new row. */
  createEntry: (key?: string, value?: string, secret?: boolean) => VariablesEntry
  /** The key problem of a row, shown once Save was pressed. */
  keyError: (entry: VariablesEntry) => VariablesEntryProblem | null
  /** The value problem of a row, shown once Save was pressed. */
  valueError: (entry: VariablesEntry) => VariablesEntryProblem | null
  /** True when an enabled scope has no resource, once Save was pressed. */
  scopeError: (scope: VariablesScopeState) => boolean
  /** Writes a key as the variable format: spaces to underscores, uppercase. */
  setKey: (entry: VariablesEntry, value: string) => void
  /** Turns pasted .env or JSON contents in an empty key into one row per variable. */
  pasteIntoKey: (event: ClipboardEvent, index: number) => void
  /** Reads a .env file into rows. */
  pickEnvFile: () => Promise<void>
  /** Replaces the values of listed keys and appends the other pairs. */
  mergePairs: (pairs: VariablesPair[]) => void
  /** Puts the form back to its first state with these rows and scopes. */
  reset: (seed: VariablesEntry[], nextScopes?: VariablesScopeState[]) => void
  /** The filled rows with the chosen scope, as Save sends them. */
  drafts: () => VariablesDraft[]
  /** Validates after Save; focuses the first field in error and resolves false when invalid. */
  check: (form: HTMLFormElement | null) => Promise<boolean>
}

const INVALID_FIELD =
  ':is(input, textarea, button)[aria-invalid="true"], :is(input, textarea, button)[aria-required="true"]'

const isEmptyEntry = (entry: VariablesEntry) => !entry.key.trim() && !entry.value.trim()

const countKeys = (entries: VariablesEntry[]) =>
  entries.reduce((counts, entry) => {
    const key = entry.key.trim()
    counts.set(key, (counts.get(key) ?? 0) + 1)
    return counts
  }, new Map<string, number>())

function useEntryChecks(
  entries: Ref<VariablesEntry[]>,
  submitted: Ref<boolean>,
  options: UseVariablesFormOptions
) {
  const filledEntries = computed(() => entries.value.filter((entry) => !isEmptyEntry(entry)))
  const keyCounts = computed(() => countKeys(filledEntries.value))
  const duplicatedKeys = computed(() =>
    [...keyCounts.value].filter(([, count]) => count > 1).map(([key]) => key)
  )
  const copy = () => toValue(options.copy) ?? VARIABLES_COPY
  const keyError = (entry: VariablesEntry): VariablesEntryProblem | null => {
    if (!submitted.value || isEmptyEntry(entry)) return null
    const key = entry.key.trim()
    if (!key) return { type: 'required', message: copy().keyRequired }
    if (!/^[A-Z0-9_]+$/.test(key)) return { type: 'invalid', message: copy().keyFormat }
    if ((keyCounts.value.get(key) ?? 0) > 1)
      return { type: 'invalid', message: copy().keyDuplicated(duplicatedKeys.value.join(', ')) }
    if (toValue(options.existingKeys).includes(key))
      return { type: 'invalid', message: copy().keyExists(key) }
    return null
  }
  const keepsSecret = (entry: VariablesEntry) =>
    Boolean(toValue(options.lockedSecret) && entry.secret && entry.key.trim())
  const valueError = (entry: VariablesEntry): VariablesEntryProblem | null => {
    if (!submitted.value || isEmptyEntry(entry) || entry.value.trim() || keepsSecret(entry))
      return null
    return { type: 'required', message: copy().valueRequired }
  }
  const noVariables = computed(() => filledEntries.value.length === 0)
  const isValid = computed(
    () =>
      !noVariables.value &&
      filledEntries.value.every((entry) => !keyError(entry) && !valueError(entry))
  )
  const canAdd = computed(() => {
    const last = entries.value.at(-1)
    return Boolean(last?.key.trim() && last?.value.trim())
  })
  return { filledEntries, keyError, valueError, noVariables, isValid, canAdd }
}

function useJsonView(
  entries: Ref<VariablesEntry[]>,
  filledEntries: ComputedRef<VariablesEntry[]>,
  toEntries: (pairs: VariablesPair[], secrets?: Set<string>) => VariablesEntry[],
  createEntry: () => VariablesEntry,
  copy: () => VariablesCopy
) {
  const view = ref('Form')
  const jsonText = ref('{}')
  const jsonError = ref('')
  watch(view, (next) => {
    if (next === 'JSON') {
      jsonError.value = ''
      jsonText.value = JSON.stringify(
        Object.fromEntries(filledEntries.value.map((entry) => [entry.key.trim(), entry.value])),
        null,
        2
      )
      return
    }
    if (jsonError.value) return
    const secrets = new Set(
      filledEntries.value.filter((entry) => entry.secret).map((entry) => entry.key.trim())
    )
    const pairs = parseJsonObject(jsonText.value) ?? []
    entries.value = pairs.length ? toEntries(pairs, secrets) : [createEntry()]
  })
  watch(jsonText, (text) => {
    if (view.value !== 'JSON') return
    try {
      jsonError.value = parseJsonObject(text) ? '' : copy().jsonNotObject
    } catch {
      jsonError.value = copy().jsonInvalid
    }
  })
  return { view, jsonText, jsonError }
}

function useEntryImport(
  entries: Ref<VariablesEntry[]>,
  filledEntries: ComputedRef<VariablesEntry[]>,
  toEntries: (pairs: VariablesPair[]) => VariablesEntry[],
  createEntry: () => VariablesEntry
) {
  const envFilePicker = useFilePicker({ accept: '.env,.txt,text/plain' })
  const pasteIntoKey = (event: ClipboardEvent, index: number) => {
    if (!isEmptyEntry(entries.value[index])) return
    const pairs = parsePasted(event.clipboardData?.getData('text/plain'))
    if (!pairs) return
    event.preventDefault()
    entries.value.splice(index, 1, ...toEntries(pairs))
  }
  const pickEnvFile = async (view: Ref<string>) => {
    const [file] = await envFilePicker.open()
    if (!file) return
    const { parsed, invalidLines } = parseEnvFile(await file.text())
    if (!parsed.length && invalidLines.length) return
    view.value = 'Form'
    await nextTick()
    entries.value = [...filledEntries.value, ...toEntries(parsed)]
    if (!entries.value.length) entries.value = [createEntry()]
  }
  const mergePairs = (pairs: VariablesPair[]) => {
    const merged = filledEntries.value.map((entry) => {
      const pasted = pairs.find((pair) => pair.key === entry.key.trim())
      return pasted ? { ...entry, value: pasted.value } : entry
    })
    const known = new Set(merged.map((entry) => entry.key.trim()))
    entries.value = [...merged, ...toEntries(pairs.filter((pair) => !known.has(pair.key)))]
  }
  return { pasteIntoKey, pickEnvFile, mergePairs }
}

function useFormSubmit(
  view: Ref<string>,
  jsonError: Ref<string>,
  submitted: Ref<boolean>,
  valid: () => boolean
) {
  return async (form: HTMLFormElement | null) => {
    if (view.value === 'JSON') {
      if (jsonError.value) return false
      view.value = 'Form'
      await nextTick()
    }
    submitted.value = true
    if (valid()) return true
    await nextTick()
    form?.querySelector<HTMLElement>(INVALID_FIELD)?.focus()
    return false
  }
}

const toDrafts = (entries: VariablesEntry[], scopes: VariablesScopeState[]): VariablesDraft[] => {
  const scope = scopePayload(scopes)
  return entries.map((entry) => ({
    key: entry.key.trim(),
    value: entry.value,
    secret: entry.secret,
    scope
  }))
}

export function useVariablesForm(options: UseVariablesFormOptions): UseVariablesFormReturn {
  const formId = useId()
  let nextEntryId = 0
  const createEntry = (key = '', value = '', secret = false): VariablesEntry => ({
    key,
    id: (nextEntryId += 1),
    value,
    secret,
    visible: false
  })
  const toEntries = (pairs: VariablesPair[], secrets = new Set<string>()) =>
    pairs.map((pair) => createEntry(pair.key, pair.value, secrets.has(pair.key)))
  const submitted = ref(false)
  const entries = ref<VariablesEntry[]>([createEntry()])
  const checks = useEntryChecks(entries, submitted, options)
  const copy = () => toValue(options.copy) ?? VARIABLES_COPY
  const json = useJsonView(entries, checks.filledEntries, toEntries, createEntry, copy)
  const imports = useEntryImport(entries, checks.filledEntries, toEntries, createEntry)
  const scopes = reactive(createScopes(copy()))
  const check = useFormSubmit(
    json.view,
    json.jsonError,
    submitted,
    () => checks.isValid.value && !scopes.some(scopeMissing)
  )
  const reset = (seed: VariablesEntry[], nextScopes = createScopes(copy())) => {
    entries.value = seed
    json.view.value = 'Form'
    json.jsonText.value = '{}'
    json.jsonError.value = ''
    submitted.value = false
    Object.assign(scopes, nextScopes)
  }
  return {
    formId,
    entries: writable(entries),
    submitted: writable(submitted),
    scopes,
    createEntry,
    setKey: (entry, value) => {
      entry.key = formatKey(value)
    },
    scopeError: (scope) => submitted.value && scopeMissing(scope),
    pasteIntoKey: imports.pasteIntoKey,
    pickEnvFile: () => imports.pickEnvFile(json.view),
    mergePairs: imports.mergePairs,
    reset,
    drafts: () => toDrafts(checks.filledEntries.value, scopes),
    check,
    ...json,
    ...checks
  }
}

const VariablesFormInjectionKey: InjectionKey<UseVariablesFormReturn> = Symbol('VariablesForm')

export function provideVariablesForm(form: UseVariablesFormReturn): void {
  provide(VariablesFormInjectionKey, form)
}

export function useVariablesFormContext(): UseVariablesFormReturn {
  const form = inject(VariablesFormInjectionKey, null)
  if (!form) throw new Error('useVariablesFormContext must be used within the variables drawer.')
  return form
}
```

## `composables/use-network-list-form.ts`

```ts
import {
  computed,
  type ComputedRef,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  nextTick,
  provide,
  type Ref,
  ref,
  toValue,
  useId,
  type WritableComputedRef
} from 'vue'

import {
  countryOptions,
  createListEntry,
  entryError,
  listPasteReport,
  NETWORK_LIST_LIMIT,
  type NetworkListCopy,
  type NetworkListEntry,
  networkListWords
} from '../lib/network-list'
import { closePastePanel } from '../lib/paste-report'
import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'

const writable = <T>(source: Ref<T>) =>
  computed({
    get: () => source.value,
    set: (value: T) => {
      source.value = value
    }
  })

/** One column of the entries editor. */
export type NetworkListColumn = {
  key: string
  label: string
  placeholder: string
  required?: boolean
}

export interface UseNetworkListFormReturn {
  /** The list name. */
  name: Ref<string>
  /** ip, asn or countries. */
  type: Ref<string>
  /** The countries picked when the type is countries. */
  countries: Ref<string[]>
  /** The rows of the current type. */
  rows: WritableComputedRef<NetworkListEntry[]>
  /** The words of the current type; undefined for countries. */
  words: ComputedRef<NetworkListCopy | undefined>
  /** The columns of the entries editor. */
  columns: ComputedRef<NetworkListColumn[]>
  /** The error of each row, shown after Save or right away for a pasted row. */
  rowErrors: ComputedRef<Record<string, string>[]>
  /** True once Save was pressed with no name. */
  nameMissing: ComputedRef<boolean>
  /** True once Save was pressed on a countries list with none picked. */
  countriesMissing: ComputedRef<boolean>
  /** The id of the paste field. */
  pasteId: string
  /** The paste panel is open. */
  pasteOpen: Ref<boolean>
  /** The pasted text. */
  pasteText: Ref<string>
  /** What the last paste added, for the live region. */
  status: Ref<string>
  /** The Paste list button, which gets the focus back when the panel closes. */
  pasteToggleEl: Ref<{ $el?: HTMLElement } | null>
  /** What the pasted text holds. */
  pasteReport: ComputedRef<{ lines: NetworkListEntry[]; duplicates: number[]; invalid: number[] }>
  /** How many pasted lines do not fit under the limit. */
  pasteOverflow: ComputedRef<number>
  /** Closes the paste panel. */
  cancelPaste: () => Promise<void>
  /** Appends the pasted lines that fit as rows. */
  applyPaste: () => Promise<void>
  /** The text of the countries trigger. */
  countryDisplay: (ids: unknown[]) => string
  /** Puts the form back to its first state with this name and pasted text. */
  reset: (seedName: string, seedPaste: string) => void
  /** Validates after Save; focuses the first field in error and resolves false when invalid. */
  check: (form: HTMLFormElement | null) => Promise<boolean>
  /** How many entries or countries Save keeps. */
  count: () => number
}

const INVALID_FIELD =
  ':is(input, textarea, button)[aria-invalid="true"], :is(input, textarea, button)[aria-required="true"]'

const emptyEntries = () => ({ ip: [createListEntry()], asn: [createListEntry()] })

function useListRows(type: Ref<string>, submitted: Ref<boolean>, copy: () => VariablesCopy) {
  const entries = ref<Record<string, NetworkListEntry[]>>(emptyEntries())
  const rows = computed({
    get: () => entries.value[type.value] ?? [],
    set: (next: NetworkListEntry[]) => {
      entries.value = { ...entries.value, [type.value]: next }
    }
  })
  const words = computed(() => networkListWords(copy(), type.value))
  const columns = computed<NetworkListColumn[]>(() =>
    words.value
      ? [
          {
            key: 'value',
            label: words.value.column,
            placeholder: words.value.placeholder,
            required: true
          },
          { key: 'note', label: copy().commentColumn, placeholder: copy().commentPlaceholder }
        ]
      : []
  )
  const filled = computed(() => rows.value.filter((entry) => entry.value.trim()))
  const checked = (entry: NetworkListEntry) =>
    Boolean(entry.value.trim() || entry.note.trim() || !filled.value.length)
  const rowErrors = computed(() =>
    rows.value.map((entry): Record<string, string> => {
      const shown = submitted.value ? checked(entry) : entry.pasted && entry.value.trim()
      const message = shown ? entryError(copy(), type.value, entry.value) : ''
      return message ? { value: message } : {}
    })
  )
  const rowsValid = () =>
    filled.value.length > 0 &&
    rows.value.filter(checked).every((entry) => !entryError(copy(), type.value, entry.value))
  const clear = () => {
    entries.value = emptyEntries()
  }
  return { rows, words, columns, filled, rowErrors, rowsValid, clear }
}

function useListPaste(
  type: Ref<string>,
  rows: WritableComputedRef<NetworkListEntry[]>,
  copy: () => VariablesCopy
) {
  const pasteId = useId()
  const pasteOpen = ref(false)
  const pasteText = ref('')
  const status = ref('')
  const pasteToggleEl = ref<{ $el?: HTMLElement } | null>(null)
  const pasteReport = computed(() =>
    listPasteReport(copy(), pasteText.value, type.value, rows.value)
  )
  const keptRows = () => rows.value.filter((entry) => entry.value.trim() || entry.note.trim())
  const pasteOverflow = computed(() =>
    Math.max(0, pasteReport.value.lines.length - (NETWORK_LIST_LIMIT - keptRows().length))
  )
  const cancelPaste = () => closePastePanel(pasteOpen, pasteToggleEl)
  const applyPaste = async () => {
    const { invalid } = pasteReport.value
    const kept = keptRows()
    const lines = pasteReport.value.lines.slice(0, Math.max(0, NETWORK_LIST_LIMIT - kept.length))
    rows.value = [...kept, ...lines]
    status.value = copy().networkAdded(lines.length, invalid.length)
    pasteText.value = ''
    await cancelPaste()
  }
  return {
    pasteId,
    pasteOpen,
    pasteText,
    status,
    pasteToggleEl,
    pasteReport,
    pasteOverflow,
    cancelPaste,
    applyPaste
  }
}

const countryDisplay =
  (copy: () => VariablesCopy) =>
  (ids: unknown[]): string => {
    if (!ids?.length) return ''
    if (ids.length > 1) return copy().countriesCount(ids.length)
    return countryOptions(copy()).find((option) => option.value === ids[0])?.label ?? String(ids[0])
  }

export function useNetworkListForm(
  labels: MaybeRefOrGetter<VariablesCopy> = VARIABLES_COPY
): UseNetworkListFormReturn {
  const copy = () => toValue(labels)
  const name = ref('')
  const type = ref('ip')
  const countries = ref<string[]>([])
  const submitted = ref(false)
  const list = useListRows(type, submitted, copy)
  const paste = useListPaste(type, list.rows, copy)
  const nameMissing = computed(() => submitted.value && !name.value.trim())
  const countriesMissing = computed(
    () => submitted.value && type.value === 'countries' && !countries.value.length
  )
  const isValid = () => {
    if (!name.value.trim()) return false
    if (type.value === 'countries') return countries.value.length > 0
    return list.rowsValid()
  }
  const reset = (seedName: string, seedPaste: string) => {
    name.value = seedName
    type.value = 'ip'
    countries.value = []
    list.clear()
    submitted.value = false
    paste.status.value = ''
    paste.pasteOpen.value = true
    paste.pasteText.value = seedPaste
  }
  const check = async (form: HTMLFormElement | null) => {
    submitted.value = true
    if (isValid()) return true
    await nextTick()
    form?.querySelector<HTMLElement>(INVALID_FIELD)?.focus()
    return false
  }
  const count = () =>
    type.value === 'countries' ? countries.value.length : list.filled.value.length
  const { rows, words, columns, rowErrors } = list
  return {
    name: writable(name),
    type: writable(type),
    countries: writable(countries),
    rows,
    words,
    columns,
    rowErrors,
    nameMissing,
    countriesMissing,
    countryDisplay: countryDisplay(copy),
    reset,
    check,
    count,
    ...paste
  }
}

const NetworkListFormInjectionKey: InjectionKey<UseNetworkListFormReturn> =
  Symbol('NetworkListForm')

export function provideNetworkListForm(form: UseNetworkListFormReturn): void {
  provide(NetworkListFormInjectionKey, form)
}

export function useNetworkListFormContext(): UseNetworkListFormReturn {
  const form = inject(NetworkListFormInjectionKey, null)
  if (!form)
    throw new Error('useNetworkListFormContext must be used within the network list drawer.')
  return form
}
```

## `parts/variables-list.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'
  import { SECRET_MASK, type VariablesRow } from '../lib/variables-rows'
  import { scopeSummary } from '../lib/variables-scope'

  export interface VariablesListProps {
    /** The rows to list; filtered, sorted and paged in the browser. */
    rows: VariablesRow[]
    /** The list is loading or refreshing. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<VariablesListProps>(), {
    loading: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    create: []
    'row-action': [event: Event, value: DropdownMenuItemValue, row: VariablesRow]
  }>()

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'key',
      header: copy.value.columnKey,
      sortable: true,
      principal: true,
      hideable: false,
      frozen: 'start'
    },
    { accessorKey: 'id', header: copy.value.columnId, minWidth: 80 },
    { accessorKey: 'value', header: copy.value.columnValue, grow: 2, minWidth: 120 },
    { accessorKey: 'scope', header: copy.value.columnScope, minWidth: 80 },
    {
      accessorKey: 'lastModified',
      header: copy.value.columnLastModified,
      sortable: true,
      minWidth: 80
    },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const properties = computed(() => [
    { key: 'key', label: copy.value.columnKey },
    {
      key: 'lastEditor',
      label: copy.value.filterAuthor,
      options: [...new Set(props.rows.map((variable) => variable.lastEditor))].map((value) => ({
        value
      }))
    },
    {
      key: 'type',
      label: copy.value.filterType,
      options: [{ value: copy.value.typePlain }, { value: copy.value.typeSecret }]
    }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters,
    loading: fetching
  } = useCollection({
    items: () => props.rows,
    columns: () => columns.value,
    filtering: { fields: ['key', 'id', 'lastEditor', 'type'] },
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: {
      storageKey: 'variables-table',
      defaults: { columns: [{ id: 'id', visible: false }] }
    },
    url: true
  })

  const tableEl = ref<TableExposed<VariablesRow> | null>(null)
  const exportCsv = () => tableEl.value?.exportCsv({ filename: 'variables.csv' })

  const displayValue = (row: VariablesRow) => (row.secret ? SECRET_MASK : row.value)

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: VariablesRow) => {
    if (event instanceof KeyboardEvent) emit('row-action', event, 'edit', row)
  }
</script>

<template>
  <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
    <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
      <header class="flex items-start gap-(--layout-group-gap)">
        <div class="flex min-w-0 grow">
          <PropertyFilter
            v-bind="propertyFilterProps"
            :placeholder="copy.filterPlaceholder"
            :aria-label="copy.filterAriaLabel"
          />
        </div>
        <div class="flex shrink-0 items-center gap-(--spacing-xs)">
          <Tooltip
            :content="copy.refresh"
            class="shrink-0"
          >
            <IconButton
              icon="az az-refresh"
              variant="outline"
              size="medium"
              :loading="loading"
              :aria-label="copy.refresh"
              @click="(event) => emit('refresh', event)"
            />
          </Tooltip>
          <Tooltip
            :content="copy.downloadCsv"
            class="shrink-0"
          >
            <IconButton
              icon="az az-download"
              variant="outline"
              size="medium"
              :disabled="!matchingItems.length"
              :aria-label="copy.downloadCsv"
              @click="exportCsv"
            />
          </Tooltip>
          <CollectionPreferences
            v-bind="preferencesProps"
            :title="copy.tablePreferences"
          />
        </div>
      </header>

      <section class="flex min-h-0 flex-col">
        <Card
          v-if="status === 'empty' && !loading"
          key="first-use"
          :padded="false"
        >
          <template #default>
            <EmptyState
              size="medium"
              icon="az az-key"
              :title="copy.emptyTitle"
              :description="copy.emptyDescription"
            >
              <template #actions>
                <div class="flex flex-wrap items-center justify-center gap-(--spacing-xs)">
                  <Button
                    :label="copy.createVariable"
                    icon="az az-plus"
                    variant="secondary"
                    size="small"
                    @click="emit('create')"
                  />
                  <Button
                    :label="copy.documentation"
                    :aria-label="copy.documentationAriaLabel"
                    icon="az az-book"
                    variant="outline"
                    size="small"
                    href="https://example.com/docs/variables"
                    target="_blank"
                  />
                </div>
              </template>
            </EmptyState>
          </template>
        </Card>
        <Card
          v-else
          key="table"
          :padded="false"
        >
          <template #default>
            <DataTable
              ref="tableEl"
              v-bind="tableProps"
              :loading="(loading || fetching) && rows.length === 0"
              sortable
              :bordered="false"
              @row-click="onRowOpen"
              @row-remove="(event, row) => emit('row-action', event, 'delete', row)"
            >
              <template #cell-key="{ value }">
                <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                  <i
                    class="az az-key shrink-0 text-body-lg text-(--text-muted)"
                    aria-hidden="true"
                  />
                  <span
                    class="min-w-0 truncate text-start"
                    dir="ltr"
                    >{{ value }}</span
                  >
                </div>
              </template>

              <template #cell-id="{ value }">
                <TableCellId
                  :value="value"
                  :resource="copy.idResource"
                />
              </template>

              <template #cell-value="{ row }">
                <TableCellLink
                  :label="displayValue(row)"
                  :copyable="!row.secret"
                  :copy-value="row.value"
                />
              </template>

              <template #cell-lastModified="{ row, value }">
                <TableCellTime
                  :value="value"
                  :author="row.lastEditor"
                  :avatar-src="row.lastEditorAvatar || undefined"
                />
              </template>

              <template #cell-scope="{ value }">
                <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                  <span
                    v-for="item in scopeSummary(copy, value)"
                    :key="item.label"
                    class="truncate whitespace-nowrap"
                  >
                    {{ item.label }}
                    <span
                      v-if="item.detail"
                      class="text-(--text-muted)"
                      >{{ item.detail }}</span
                    >
                  </span>
                </div>
              </template>

              <template #cell-actions="{ row }">
                <TableCellActions
                  :name="row.key"
                  @select="(event, value) => emit('row-action', event, value, row)"
                >
                  <DropdownMenu.Group>
                    <DropdownMenu.Item
                      value="edit"
                      :label="copy.edit"
                    >
                      <template #leading>
                        <i
                          class="az az-pencil"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      value="duplicate"
                      :label="copy.clone"
                    >
                      <template #leading>
                        <i
                          class="az az-copy"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                  </DropdownMenu.Group>

                  <DropdownMenu.Group>
                    <DropdownMenu.Item
                      value="delete"
                      :label="copy.delete"
                      severity="danger"
                    >
                      <template #leading>
                        <i
                          class="az az-trash"
                          aria-hidden="true"
                        />
                      </template>
                    </DropdownMenu.Item>
                  </DropdownMenu.Group>
                </TableCellActions>
              </template>

              <template #empty>
                <EmptyState
                  size="medium"
                  icon="az az-filter-off"
                  :title="copy.noMatchTitle"
                  :description="copy.noMatchDescription"
                >
                  <template #actions>
                    <Button
                      :label="copy.clearFilters"
                      variant="outline"
                      size="small"
                      @click="clearFilters"
                    />
                  </template>
                </EmptyState>
              </template>
              <template #pagination>
                <DataTablePagination
                  v-bind="paginationProps"
                  manual
                />
              </template>
            </DataTable>
          </template>
        </Card>
      </section>
    </section>
  </section>
</template>
```

## `parts/variables-drawer-form.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref } from 'vue'

  import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'

  export interface VariablesDrawerFormProps {
    /** The drawer title, also the name of the form. */
    title: string
    /** The sentence under the title. */
    description: string
    /** What the Command Enter shortcut does, as the shortcut list names it. */
    shortcutLabel: string
    /** The drawer is open: the shortcut submits the form. */
    active?: boolean
    /** The save is in flight: the fields lock and Save spins. */
    submitting?: boolean
    /** Why the save failed, in a danger alert above the sections. */
    saveError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<VariablesDrawerFormProps>(), {
    active: false,
    submitting: false,
    saveError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, form: HTMLFormElement | null]
    cancel: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The sections of the form. */
    default(): unknown
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)
  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))

  useShortcuts({
    keys: 'meta+enter',
    label: props.shortcutLabel,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => props.active && !props.submitting,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <DrawerContent>
    <form
      ref="formEl"
      class="flex min-h-0 flex-1 flex-col"
      :aria-label="title"
      novalidate
      @submit.prevent="(event) => emit('submit', event, formEl)"
    >
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DrawerTitle>{{ title }}</DrawerTitle>
          <p class="text-body-sm text-(--text-muted)">
            {{ description }}
          </p>
        </div>
      </PanelHeader>

      <PanelBody>
        <div
          v-if="saveError"
          class="mb-(--spacing-md)"
        >
          <Alert
            severity="danger"
            :label="saveError"
            data-testid="variables-save-error"
          />
        </div>
        <fieldset
          class="m-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="submitting"
        >
          <legend class="sr-only">{{ title }}</legend>
          <slot />
        </fieldset>
      </PanelBody>

      <PanelFooter>
        <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
          <Button
            type="button"
            :label="copy.cancel"
            variant="outline"
            size="medium"
            :disabled="submitting"
            @click="(event: MouseEvent) => emit('cancel', event)"
          />
          <Button
            variant="primary"
            size="medium"
            :loading="submitting"
            type="submit"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ copy.save }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </div>
      </PanelFooter>
    </form>
  </DrawerContent>
</template>
```

## `parts/variables-entries.vue`

```ts
<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Button from '@aziontech/ui/button'
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import InputGroupAddon from '@aziontech/ui/input-group-addon'
  import InputGroupInput from '@aziontech/ui/input-group-input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { useVariablesFormContext, type VariablesEntry } from '../composables/use-variables-form'
  import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'
  import { SECRET_MASK } from '../lib/variables-rows'

  export interface VariablesEntriesProps {
    /** One saved variable is being edited: no import tools, at most one row. */
    editing?: boolean
    /** The edited variable is a saved secret: its Secret checkbox is locked. */
    secretLocked?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<VariablesEntriesProps>(), {
    editing: false,
    secretLocked: false,
    labels: () => ({})
  })

  defineSlots<{
    /** Tools placed before Upload. */
    toolbar(): unknown
    /** Content placed above the rows in the Form view. */
    panel(): unknown
  }>()

  const {
    formId,
    entries,
    view,
    jsonText,
    jsonError,
    submitted,
    noVariables,
    canAdd,
    createEntry,
    keyError,
    valueError,
    setKey,
    pasteIntoKey,
    pickEnvFile
  } = useVariablesFormContext()

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))
  const viewOptions = computed(() => [
    { label: copy.value.viewForm, value: 'Form' },
    { label: copy.value.viewJson, value: 'JSON' }
  ])

  const fieldId = (entry: VariablesEntry, part: string) => `${formId}-${part}-${entry.id}`
  const messageId = (entry: VariablesEntry, part: string) => `${fieldId(entry, part)}-message`
  const secretTooltip = (entry: VariablesEntry) =>
    entry.secret ? copy.value.secretOnTooltip : copy.value.markSecret
  const secretAriaLabel = (entry: VariablesEntry) =>
    entry.secret ? copy.value.unmarkSecret : copy.value.markSecret
</script>

<template>
  <SettingsGroup
    :label="copy.variablesSection"
    :hint="copy.variablesHint"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
      <div
        v-if="!editing"
        class="flex items-center gap-(--spacing-xs) self-end"
      >
        <slot name="toolbar" />
        <Button
          :label="copy.upload"
          icon="az az-upload"
          variant="outline"
          size="medium"
          @click="pickEnvFile"
        />
        <ToggleGroup
          v-model="view"
          :options="viewOptions"
          :aria-label="copy.viewAriaLabel"
          size="medium"
        />
      </div>

      <template v-if="view === 'Form'">
        <slot name="panel" />
        <AttributeEditor
          v-model:items="entries"
          :new-item="createEntry"
          :min-items="1"
          :limit="editing ? 1 : undefined"
          :add-disabled="!canAdd"
          :add-button-label="copy.addVariable"
          :remove-button-label="copy.removeVariable"
          :aria-label="copy.entriesAriaLabel"
        >
          <template #row="{ index, remove, removable, removeLabel }">
            <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <Field>
                <InputGroupRoot
                  size="large"
                  required
                  :invalid="!!keyError(entries[index])"
                >
                  <InputGroupAddon>
                    <span class="inline-block w-20">
                      <Field.Label :for="fieldId(entries[index], 'key')">{{
                        copy.keyLabel
                      }}</Field.Label>
                    </span>
                  </InputGroupAddon>
                  <InputGroupInput
                    :id="fieldId(entries[index], 'key')"
                    :model-value="entries[index].key"
                    autocomplete="off"
                    spellcheck="false"
                    :invalid="!!keyError(entries[index])"
                    :aria-describedby="
                      keyError(entries[index]) ? messageId(entries[index], 'key') : undefined
                    "
                    @update:model-value="(value) => setKey(entries[index], value)"
                    @paste="pasteIntoKey($event, index)"
                  />
                  <Tooltip
                    v-if="removable"
                    :content="copy.removeVariable"
                  >
                    <IconButton
                      icon="az az-trash"
                      variant="outline"
                      size="large"
                      :aria-label="removeLabel"
                      @click="remove"
                    />
                  </Tooltip>
                </InputGroupRoot>
              </Field>

              <Field>
                <InputGroupRoot
                  size="large"
                  required
                  :invalid="!!valueError(entries[index])"
                >
                  <InputGroupAddon>
                    <span class="inline-block w-20">
                      <Field.Label :for="fieldId(entries[index], 'value')">{{
                        copy.valueLabel
                      }}</Field.Label>
                    </span>
                  </InputGroupAddon>
                  <InputGroupInput
                    :id="fieldId(entries[index], 'value')"
                    v-model="entries[index].value"
                    :type="entries[index].secret && !entries[index].visible ? 'password' : 'text'"
                    :placeholder="entries[index].secret ? SECRET_MASK : ''"
                    autocomplete="off"
                    spellcheck="false"
                    :invalid="!!valueError(entries[index])"
                    :aria-describedby="
                      valueError(entries[index]) ? messageId(entries[index], 'value') : undefined
                    "
                  />
                  <Tooltip
                    v-if="entries[index].secret"
                    :content="entries[index].visible ? copy.hideValue : copy.showValue"
                  >
                    <IconButton
                      :icon="entries[index].visible ? 'az az-eye-off' : 'az az-eye'"
                      variant="outline"
                      size="large"
                      :aria-label="entries[index].visible ? copy.hideValue : copy.showValue"
                      :aria-pressed="entries[index].visible"
                      @click="entries[index].visible = !entries[index].visible"
                    />
                  </Tooltip>
                  <InputGroupAddon>
                    <Tooltip :content="secretTooltip(entries[index])">
                      <Field
                        orientation="horizontal"
                        :disabled="secretLocked"
                      >
                        <Field.Label :for="fieldId(entries[index], 'secret')">{{
                          copy.secretLabel
                        }}</Field.Label>
                        <Checkbox
                          v-model="entries[index].secret"
                          :id="fieldId(entries[index], 'secret')"
                          :aria-label="secretAriaLabel(entries[index])"
                        />
                      </Field>
                    </Tooltip>
                  </InputGroupAddon>
                </InputGroupRoot>
              </Field>
            </div>

            <FieldError
              v-if="keyError(entries[index])"
              key="key-error"
              :id="messageId(entries[index], 'key')"
              >{{ keyError(entries[index])?.message }}</FieldError
            >
            <FieldError
              v-if="valueError(entries[index])"
              key="value-error"
              :id="messageId(entries[index], 'value')"
              >{{ valueError(entries[index])?.message }}</FieldError
            >
          </template>
          <template #limit>{{ copy.editLimit }}</template>
          <template #info>
            <FieldDescription
              >{{ copy.entryExample
              }}<template v-if="!editing"> {{ copy.pasteIntoKeyHint }}</template></FieldDescription
            >
          </template>
        </AttributeEditor>
      </template>

      <template v-else>
        <Textarea
          v-model="jsonText"
          :aria-label="copy.jsonAriaLabel"
          :invalid="!!jsonError"
          :aria-describedby="jsonError ? formId + '-json-message' : undefined"
        />
        <FieldDescription>
          {{ copy.jsonFormatHint }}
          <code class="text-label-code-sm">{"API_URL":"https://example.com"}</code>
        </FieldDescription>
        <FieldError
          v-if="jsonError"
          :id="formId + '-json-message'"
          >{{ jsonError }}</FieldError
        >
      </template>

      <FieldDescription>{{ copy.secretHint }}</FieldDescription>
      <FieldError v-if="submitted && noVariables">{{ copy.noVariables }}</FieldError>
    </div>
  </SettingsGroup>
</template>
```

## `parts/variables-scope-group.vue`

```ts
<script setup lang="ts">
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import InputGroupAddon from '@aziontech/ui/input-group-addon'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import MultiSelect from '@aziontech/ui/multi-select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { useVariablesFormContext } from '../composables/use-variables-form'
  import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'
  import { scopeDisplay, setScopeEnabled, visibleScopeOptions } from '../lib/variables-scope'

  export interface VariablesScopeGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<VariablesScopeGroupProps>(), { labels: () => ({}) })

  const { formId, scopes, scopeError } = useVariablesFormContext()
  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.scopeSection"
    :hint="copy.scopeHint"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
      <div
        v-for="scope in scopes"
        :key="scope.type"
        class="flex min-w-0 flex-col gap-(--spacing-xs)"
      >
        <InputGroupRoot
          size="large"
          :required="scope.enabled && scope.type !== 'global'"
          :invalid="scopeError(scope)"
        >
          <InputGroupAddon>
            <span class="sm:w-20">{{ scope.label }}</span>
          </InputGroupAddon>
          <span
            v-if="scope.type === 'global'"
            class="flex h-full min-w-0 flex-1 items-center bg-(--bg-canvas) px-(--spacing-md) text-label-sm text-(--text-default)"
          >
            {{ copy.scopeEntireAccount }}
          </span>
          <div
            v-else
            class="h-full min-w-0 flex-1"
          >
            <MultiSelect
              v-model="scope.ids"
              size="large"
              :placeholder="scope.placeholder"
              :display-value="scopeDisplay(copy, scope)"
              :disabled="!scope.enabled"
              :required="scope.enabled && scope.type !== 'global'"
              :invalid="scopeError(scope)"
            >
              <MultiSelect.Trigger
                :aria-label="scope.placeholder"
                :aria-describedby="scopeError(scope) ? formId + '-scope-' + scope.type : undefined"
              />
              <MultiSelect.Content>
                <template #search>
                  <Input
                    v-model="scope.query"
                    size="small"
                    :placeholder="copy.scopeSearch"
                    :aria-label="copy.scopeSearch"
                  >
                    <template #leading>
                      <i
                        class="az az-search"
                        aria-hidden="true"
                      />
                    </template>
                  </Input>
                </template>
                <MultiSelect.Item
                  v-for="option in visibleScopeOptions(scope)"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </MultiSelect.Item>
              </MultiSelect.Content>
            </MultiSelect>
          </div>
          <InputGroupAddon>
            <Switch
              :model-value="scope.enabled"
              :disabled="scope.type === 'global'"
              :aria-label="copy.scopeEnable(scope.label)"
              @update:model-value="(value) => setScopeEnabled(scopes, scope, value)"
            />
          </InputGroupAddon>
        </InputGroupRoot>
        <FieldDescription v-if="scope.type === 'global'">{{
          copy.scopeGlobalHint
        }}</FieldDescription>
        <FieldError
          v-if="scopeError(scope)"
          :id="formId + '-scope-' + scope.type"
          >{{ copy.scopeMissing }}</FieldError
        >
      </div>
    </div>
  </SettingsGroup>
</template>
```

## `parts/paste-panel.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Textarea from '@aziontech/ui/textarea'
  import { computed } from 'vue'

  import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'

  export interface PastePanelProps {
    /** The id of the text field; the panel and its report derive theirs from it. */
    id: string
    /** The label of the text field. */
    label: string
    /** The rows of the text field. */
    rows: number
    /** The text of the apply button. */
    applyLabel: string
    /** The test id of the apply button. */
    applyTestid: string
    /** True when the text holds nothing to apply. */
    applyDisabled?: boolean
    /** True when the text holds lines that will be skipped. */
    invalid?: boolean
    /** Writes the text in the code font through the Textarea monospace look. */
    monospace?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<PastePanelProps>(), {
    applyDisabled: false,
    invalid: false,
    monospace: false,
    labels: () => ({})
  })

  const text = defineModel<string>({ default: '' })

  const emit = defineEmits<{
    apply: [event: MouseEvent]
    cancel: [event: MouseEvent]
  }>()

  defineSlots<{
    /** What the text holds, read with the field. */
    report(): unknown
  }>()

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))
</script>

<template>
  <div
    :id="`${id}-panel`"
    class="flex min-w-0 flex-col gap-(--spacing-xs) rounded-(--shape-card) border border-(--border-muted) bg-(--bg-surface) p-(--spacing-md)"
  >
    <Field>
      <Field.Label :for="id">{{ label }}</Field.Label>
      <Textarea
        :id="id"
        v-model="text"
        :rows="rows"
        :monospace="monospace"
        spellcheck="false"
        :invalid="invalid"
        :aria-describedby="`${id}-report`"
      />
    </Field>
    <div
      :id="`${id}-report`"
      class="flex flex-col gap-(--spacing-2xs)"
    >
      <slot name="report" />
    </div>
    <div class="flex flex-wrap items-center gap-(--spacing-xs)">
      <Button
        :label="applyLabel"
        variant="primary"
        size="medium"
        :disabled="applyDisabled"
        :data-testid="applyTestid"
        @click="(event) => emit('apply', event)"
      />
      <Button
        :label="copy.cancel"
        variant="ghost"
        size="medium"
        @click="(event) => emit('cancel', event)"
      />
    </div>
  </div>
</template>
```

## `parts/env-paste-panel.vue`

```ts
<script setup lang="ts">
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import { computed } from 'vue'

  import { useVariablesFormContext } from '../composables/use-variables-form'
  import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'
  import { envPasteReport, type VariablesPair } from '../lib/variables-format'
  import PastePanel from './paste-panel.vue'

  export interface EnvPastePanelProps {
    /** The id of the text field. */
    id: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<EnvPastePanelProps>(), { labels: () => ({}) })

  const text = defineModel<string>({ default: '' })

  const emit = defineEmits<{
    apply: [event: MouseEvent, pairs: VariablesPair[]]
    cancel: [event: MouseEvent]
  }>()

  const { filledEntries } = useVariablesFormContext()
  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))

  const report = computed(() =>
    envPasteReport(
      text.value,
      filledEntries.value.map((entry) => entry.key.trim())
    )
  )
  const found = computed(() => copy.value.variablesCount(report.value.pairs.length))
</script>

<template>
  <PastePanel
    :id="id"
    v-model="text"
    :label="copy.pasteEnvLabel"
    :rows="6"
    monospace
    :invalid="report.invalidLines.length > 0"
    :apply-label="copy.addFound(found)"
    apply-testid="paste-env-apply"
    :apply-disabled="!report.pairs.length"
    data-testid="paste-env-panel"
    :labels="labels"
    @apply="(event) => emit('apply', event, report.pairs)"
    @cancel="(event) => emit('cancel', event)"
  >
    <template #report>
      <FieldError
        v-if="report.invalidLines.length"
        key="invalid"
        >{{ copy.envInvalid(copy.lineList(report.invalidLines)) }}</FieldError
      >
      <FieldDescription
        v-if="report.repeated.length"
        key="repeated"
        >{{ copy.envRepeated(report.repeated.join(', ')) }}</FieldDescription
      >
      <FieldDescription
        v-if="report.replaced.length"
        key="replaced"
        >{{ copy.envReplaced(report.replaced.join(', ')) }}</FieldDescription
      >
      <FieldDescription key="found">{{ copy.envFound(found) }}</FieldDescription>
    </template>
  </PastePanel>
</template>
```

## `parts/variables-env-entries.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed, ref, useId, watch } from 'vue'

  import { useVariablesFormContext } from '../composables/use-variables-form'
  import { closePastePanel } from '../lib/paste-report'
  import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'
  import type { VariablesPair } from '../lib/variables-format'
  import EnvPastePanel from './env-paste-panel.vue'
  import VariablesEntries from './variables-entries.vue'

  export interface VariablesEnvEntriesProps {
    /** The drawer is open: the Paste .env panel opens on the seed text each time. */
    active?: boolean
    /** The text the Paste .env panel opens on. */
    seed?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<VariablesEnvEntriesProps>(), {
    active: false,
    seed: '',
    labels: () => ({})
  })

  const form = useVariablesFormContext()
  const { view } = form

  const pasteId = useId()
  const pasteOpen = ref(false)
  const pasteText = ref('')
  const pasteStatus = ref('')
  const pasteToggleEl = ref<{ $el?: HTMLElement } | null>(null)
  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))

  watch(
    () => props.active,
    (isOpen) => {
      if (!isOpen) return
      pasteOpen.value = true
      pasteText.value = props.seed
      pasteStatus.value = ''
    },
    { immediate: true }
  )

  const onCancel = () => closePastePanel(pasteOpen, pasteToggleEl)
  const onApply = async (_event: MouseEvent, pairs: VariablesPair[]) => {
    if (!pairs.length) return
    form.mergePairs(pairs)
    pasteStatus.value = copy.value.envAdded(copy.value.variablesCount(pairs.length))
    pasteText.value = ''
    await onCancel()
  }
</script>

<template>
  <VariablesEntries :labels="labels">
    <template #toolbar>
      <Button
        ref="pasteToggleEl"
        :label="copy.pasteEnv"
        icon="az az-clipboard"
        variant="outline"
        size="medium"
        :aria-expanded="pasteOpen"
        :aria-controls="pasteOpen ? `${pasteId}-panel` : undefined"
        :disabled="view !== 'Form'"
        @click="pasteOpen = !pasteOpen"
      />
    </template>
    <template #panel>
      <EnvPastePanel
        v-if="pasteOpen"
        :id="pasteId"
        v-model="pasteText"
        :labels="labels"
        @apply="onApply"
        @cancel="onCancel"
      />
      <p
        class="sr-only"
        role="status"
        v-text="pasteStatus"
      />
    </template>
  </VariablesEntries>
</template>
```

## `parts/network-list-fields.vue`

```ts
<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import MultiSelect from '@aziontech/ui/multi-select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import { useNetworkListFormContext } from '../composables/use-network-list-form'
  import {
    countryOptions,
    createListEntry,
    NETWORK_LIST_LIMIT,
    networkListTypes
  } from '../lib/network-list'
  import { VARIABLES_COPY, type VariablesCopy } from '../lib/variables-copy'
  import PastePanel from './paste-panel.vue'

  export interface NetworkListFieldsProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<NetworkListFieldsProps>(), { labels: () => ({}) })

  const {
    name,
    type,
    countries,
    rows,
    words,
    columns,
    rowErrors,
    nameMissing,
    countriesMissing,
    countryDisplay,
    pasteId,
    pasteOpen,
    pasteText,
    status,
    pasteToggleEl,
    pasteReport,
    pasteOverflow,
    cancelPaste,
    applyPaste
  } = useNetworkListFormContext()

  const setPasteToggle = (el: unknown) => {
    pasteToggleEl.value = el as { $el?: HTMLElement } | null
  }

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))
  const found = computed(() => copy.value.entriesCount(pasteReport.value.lines.length))
</script>

<template>
  <SettingsGroup
    :label="copy.networkGeneral"
    :hint="copy.networkGeneralHint"
  >
    <Field
      required
      :invalid="nameMissing"
    >
      <Field.Label>{{ copy.networkName }}</Field.Label>
      <Input
        v-model="name"
        size="large"
        :placeholder="copy.networkNamePlaceholder"
        autocomplete="off"
      />
      <Field.Error v-if="nameMissing">{{ copy.networkNameRequired }}</Field.Error>
    </Field>
  </SettingsGroup>

  <SettingsGroup
    :label="copy.networkEntries"
    :hint="words?.hint ?? copy.networkCountriesHint"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
      <div class="flex flex-wrap items-center justify-between gap-(--spacing-xs)">
        <ToggleGroup
          v-model="type"
          :options="networkListTypes(copy)"
          :aria-label="copy.networkTypeAriaLabel"
          size="medium"
        />
        <Button
          v-if="words"
          :ref="setPasteToggle"
          :label="copy.pasteList"
          icon="az az-clipboard"
          variant="outline"
          size="medium"
          :aria-expanded="pasteOpen"
          :aria-controls="pasteOpen ? `${pasteId}-panel` : undefined"
          @click="pasteOpen = !pasteOpen"
        />
      </div>

      <template v-if="words">
        <PastePanel
          v-if="pasteOpen"
          :id="pasteId"
          v-model="pasteText"
          :label="copy.networkPasteLabel(words.noun)"
          :rows="7"
          monospace
          :apply-label="copy.addFound(found)"
          apply-testid="network-list-paste-apply"
          :apply-disabled="!pasteReport.lines.length"
          data-testid="network-list-paste-panel"
          :labels="labels"
          @apply="applyPaste"
          @cancel="cancelPaste"
        >
          <template #report>
            <FieldDescription key="found">{{ copy.networkFound(found) }}</FieldDescription>
            <FieldError
              v-if="pasteReport.invalid.length"
              key="invalid"
              >{{
                copy.networkInvalid(
                  copy.lineList(pasteReport.invalid),
                  words.rule,
                  pasteReport.invalid.length
                )
              }}</FieldError
            >
            <FieldDescription
              v-if="pasteReport.duplicates.length"
              key="duplicates"
              >{{ copy.networkDuplicates(copy.lineList(pasteReport.duplicates)) }}</FieldDescription
            >
            <FieldError
              v-if="pasteOverflow"
              key="overflow"
              >{{ copy.networkOverflow(NETWORK_LIST_LIMIT, pasteOverflow) }}</FieldError
            >
          </template>
        </PastePanel>
        <p
          class="sr-only"
          role="status"
          aria-live="polite"
        >
          {{ status }}
        </p>
        <AttributeEditor
          v-model:items="rows"
          :definition="columns"
          :errors="rowErrors"
          :new-item="() => createListEntry()"
          :min-items="1"
          :limit="NETWORK_LIST_LIMIT"
          size="large"
          :add-button-label="copy.addNoun(words.noun)"
          :remove-button-label="copy.removeNoun(words.noun)"
          :aria-label="copy.networkEntriesAriaLabel(words.column)"
        >
          <template #cell-value="{ value, update, invalid }">
            <Input
              :model-value="value"
              size="large"
              :placeholder="words.placeholder"
              autocomplete="off"
              :spellcheck="false"
              monospace
              :invalid="invalid"
              @update:model-value="update"
            />
          </template>
        </AttributeEditor>
      </template>

      <Field
        v-else
        required
        :invalid="countriesMissing"
      >
        <Field.Label>{{ copy.countriesLabel }}</Field.Label>
        <MultiSelect
          :options="countryOptions(copy)"
          v-model="countries"
          size="large"
          :placeholder="copy.countriesPlaceholder"
          :display-value="countryDisplay"
        >
          <MultiSelect.Trigger :aria-label="copy.countriesLabel" />
          <MultiSelect.Content />
        </MultiSelect>
        <Field.Error v-if="countriesMissing">{{ copy.countriesMissing }}</Field.Error>
      </Field>
    </div>
  </SettingsGroup>
</template>
```
