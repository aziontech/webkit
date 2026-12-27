# EditVariables (`edit/edit-variables`)

> The variables page: a list of names and values, some secret, and the drawer that creates or edits them, one by one or from a .env file. Use it for any plain name and value list. For ordered conditions and actions use edit/edit-rule-builder; for a list of resources that open a page of their own use view/view-table.

- Surface: app
- Source: `blocks/edit/edit-variables/edit-variables.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-variables")`
- Components: [Alert](../../components/alert.md), [AttributeEditor](../../components/attribute-editor.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CollectionControls](../../components/collection-controls.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, `DrawerTrigger`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), `InputGroupAddon`, `InputGroupInput`, `InputGroupRoot`, [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [SettingsGroup](../../components/settings-group.md), `TableCellActions`, `TableCellId`, `TableCellLink`, `TableCellTime`, [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-file-picker`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-create-surface`

## Asked as

variables; environment variables; env vars; secrets; create variable; edit variable; variables list; variáveis; variáveis de ambiente; segredos; criar variável; key value editor; attribute editor; .env upload; editor de chave e valor; delete variable; clone variable; paste .env; paste env file; import .env; colar .env; importar variáveis; dotenv; network list; ip list; asn list; country list; bulk paste; lista de rede; lista de ips; lista de red; variables page; variables block; environment variables page; list of variables; página de variáveis

A list of key and value pairs and the drawer that edits them, here environment variables. The user scans the variables already defined, then opens Create variable to type or paste several pairs at once, and mark the sensitive ones as secret before saving them in one step. Variables have no scope: each one is available to every workload of the account. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header, the ⌘K palette and the `main`.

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

- A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)
- B. Controls row — `CollectionControls` (required)
- C. Variables table — `Card`, `DataTable`, `TableCellId`, `TableCellLink`, `TableCellTime`, `Tooltip` (required)
- D. Row actions — `TableCellActions`, `DropdownMenu` (required)
- E. Create and edit drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `ConfirmDialog` (required)
- F. Variables section — `SettingsGroup`, `Button`, `ToggleGroup` (required)
- G. Key and value rows — `AttributeEditor`, `Field`, `InputGroupRoot`, `InputGroupAddon`, `InputGroupInput`, `Input`, `Tooltip`, `IconButton`, `Checkbox`, `FieldError` (required)
- H. Paste .env panel — `Button`, `Textarea`, `FieldDescription` (optional)
- I. JSON view — `Textarea`, `FieldDescription` (optional)
- J. Drawer footer — `PanelFooter`, `Button` (required)
- K. List states — `EmptyState`, `ListState`, `Alert`, `Button` (required)
- L. Delete confirmation — `ConfirmDialog`, `Alert`, `Input`, `Button` (required)
- M. Network list drawer — `Drawer`, `SettingsGroup`, `ToggleGroup`, `Button`, `Textarea`, `FieldDescription`, `AttributeEditor`, `MultiSelect` (optional)
- N. Shortcut keycap — `Kbd` (optional)

What each part takes: [edit-variables/api.md](edit-variables/api.md#building-blocks).

## Data

The block takes its variables through props and emits every action; it fetches nothing and saves nothing. `VariablesVariable`, `VariablesDraft`, `VariablesSavePayload` and `VariablesProps` are exported from `edit-variables.vue`, and `sample.ts` holds the variables and the clock the variants pass. With `variables` left out the list is empty, never a sample.

The block is a folder. `edit-variables.vue` is the wiring: the props, the list rows, the row actions and the save. `parts/` holds its regions: `variables-list.vue` (the controls row and the table, on `useCollection`), `variables-drawer-form.vue` (the drawer form with its header, alert, fieldset and Save), `variables-entries.vue` (the Variables section: rows, JSON view and import tools), `variables-leave-dialog.vue` (the Keep editing or Discard changes dialog), `paste-panel.vue` with `env-paste-panel.vue` (the inline paste panel), and `network-list-fields.vue` (the network list sections). `composables/use-variables-form.ts` owns the drawer form state and validation and provides it to the parts, `composables/use-variables-request.ts` waits for a save or delete to land, `composables/use-network-list-form.ts` does the same for the network list, and `lib/` holds the pure helpers (the copy catalog, the `.env` and JSON parsing, the row type, the network list rules). The PasteEnv and NetworkList variants render the same parts with their own sample text from `sample.ts`. `azion-ui add` copies every file listed in `block.json` `files`.

Prop: `variables`, `loading`, `error`, `saving`, `saveError`, `deleting`, `deleteError`, `title`, `description`, `docsHref`, `labels`, `defaultOpen`, `now`.

Event: `refresh`, `retry`, `save`, `clone`, `delete`.

Every prop, event and type, with the go-live code: [edit-variables/api.md](edit-variables/api.md#data).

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

- List: the variables list page with the controls row and table, from `variables`; the drawer is closed. `loading` spins Refresh; the table draws skeleton rows only on a first load and keeps its rows during a refresh.
- Loading: `loading` with no rows: the table draws skeleton rows under its controls.
- Error: `error` is set; a danger `Alert` with Try again replaces the controls row and table.
- Empty: `variables` is `[]` or left out; the card holds the state-first-use `EmptyState` with Create variable.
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
- `Create` — Use to open on the create drawer: pass `default-open`.
- `Loading` — Use while the first request runs: pass `loading` with no rows.
- `Empty` — Use for an account with no variables: the empty state offers Create variable.
- `Error` — Use when the list did not load: pass `error`, and Try again emits `retry`.
- `PasteEnv` — Use to add many variables at once from a pasted .env file, with a report of what it found.
- `NetworkList` — Use for a list of addresses, ASNs or countries instead of name and value pairs.

Each variant is the same screen in another state: `get_block("edit/edit-variables", { variant })`, or the file under `blocks/edit/edit-variables/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add edit/edit-variables`, or read every file on [edit-variables/code.md](edit-variables/code.md).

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
