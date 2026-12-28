# EditVariables API (`edit/edit-variables`)

> The sections of [EditVariables](../edit-variables.md) this page holds in full: Building blocks, Copy.

## Building blocks

### A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)

`PageHeader` titled Variables (or `title`) with a one-sentence description (or `description`) and two actions: an outlined medium Documentation that opens `docsHref` in a new tab (hidden when `docsHref` is empty) and the primary medium `Create variable`, the same height as Documentation, which opens the drawer. `ConfigProvider` only fixes the clock (`now`) for a test or a server render, so the relative update times read the same everywhere; with live data and no `now` they read the real clock.

### B. Controls row — `CollectionControls` (required)

The same controls row as `view/view-table`, one `CollectionControls` bound to one client-mode `useCollection` call: a `PropertyFilter` labeled "Filter variables" (free text over key, ID, author and type, plus Key, Author and Type properties), Refresh and Download CSV, and `CollectionPreferences` last. The filter, sort and page live in the URL; page size and columns are saved. See `skills/azion-ui-lists`.

### C. Variables table — `Card`, `DataTable`, `TableCellId`, `TableCellLink`, `TableCellTime`, `Tooltip` (required)

`Card :padded="false"` around a borderless data-driven `DataTable` bound with `v-bind="tableProps"`, with Key as the `principal`, unhideable column, then ID (hidden by default), Value and Last modified. ID is `TableCellId` ("Copy variable ID") and Value is `TableCellLink` with `copyable`; a secret value shows its mask and loses its copy control (`:copyable="!row.secret"`). Last modified is `TableCellTime` with the row's instant (a `Date` or an ISO string, never typed text such as `2 days ago`) and its `author`, so the column sorts by time and the relative text follows the locale. See `skills/azion-ui-tables`.

### D. Row actions — `TableCellActions`, `DropdownMenu` (required)

`TableCellActions`, named after the variable ("Actions for API_URL"), opens its menu of `DropdownMenu.Group`s placed `bottom-end`: Edit and Clone in the first group, Delete alone in the last. Edit opens the drawer on that variable; Clone emits `clone` and the app creates the copy; Delete opens the confirmation dialog.

### E. Create and edit drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `ConfirmDialog` (required)

A right-side `Drawer` whose content is one `form` labeled Create variable or Edit variable. `PanelHeader` holds the `DrawerTitle` and the drawer's own close button; `PanelBody` scrolls the Variables section. The form resets every time the drawer opens: from Create variable, one empty pair and the Form view; from a row's Edit, that variable's pair, with no Upload, view toggle or Add variable. A saved secret is never shown: its value starts empty with the placeholder "Leave empty to keep" and the field hint "Leave the value empty to keep the saved secret; type a new one to replace it.", the Secret checkbox is locked, and Save sends that pair with `value: undefined`, which the app must read as keep the saved secret (never as an empty value). Closing a changed drawer (Cancel, Close, Escape, an overlay tap or a route change) asks Keep editing or Discard changes through `useLeaveGuard` from `@aziontech/ui/use-leave-guard`, in `parts/variables-leave-dialog.vue`. See `skills/azion-ui-create-surface`.

### F. Variables section — `SettingsGroup`, `Button`, `ToggleGroup` (required)

A `SettingsGroup` titled Variables with a hint that says what variables are for. Its toolbar holds an outlined Upload `Button` that reads a `.env` or text file into rows and names the lines it had to skip under the toolbar, and a medium `ToggleGroup` that switches between the Form and JSON views of the same data.

### G. Key and value rows — `AttributeEditor`, `Field`, `InputGroupRoot`, `InputGroupAddon`, `InputGroupInput`, `Input`, `Tooltip`, `IconButton`, `Checkbox`, `FieldError` (required)

The rows are one `AttributeEditor` (`v-model:items`, `min-items` 1, `add-disabled` until the last pair is filled), which owns the list semantics, Add variable, Remove, the focus after each, the polite "Item n added / removed" announcement and, while editing one variable, the limit of 1 with the note "Edit one variable at a time.". Its `row` slot draws each variable as two large `InputGroupRoot` rows. The Key row joins a Key label addon, an `InputGroupInput` that turns spaces into underscores, and a Remove variable `IconButton` (hidden while only one pair is left). The Value row joins a Value label addon, an `InputGroupInput` (a password field while the value is a secret), a Show value `IconButton` and a Secret `Checkbox` named by a `Tooltip`. Errors render as `FieldError` under the pair. The editor's outlined Add variable button is enabled only when the last pair is filled, and its `info` slot carries the hint that pasting `.env` or JSON contents into an empty key creates one row per variable. Remove is named with the row number ("Remove variable 2").

### H. Paste .env panel — `Button`, `Textarea`, `FieldDescription` (optional)

In the PasteEnv state an outlined Paste .env `Button` (with `aria-expanded`) beside Upload opens an inline panel above the rows: a labelled monospace `Textarea`, a report of what the text holds ("3 variables found.", the lines that are not `KEY=value` and will be skipped, keys repeated in the text, keys already in the list whose value will be replaced), and a primary Add N variables `Button` beside Cancel. Applying merges the pairs into the rows (replace by key, append the rest), closes the panel, announces the count and returns focus to Paste .env. When it parses, blank lines and `#` comments are ignored, `export` is accepted, quotes are removed, the last value of a repeated key wins.

### I. JSON view — `Textarea`, `FieldDescription` (optional)

The JSON view replaces the rows with one `Textarea` labeled Variables JSON over the same entries; a `FieldError` reports a parse error in place. Switching back to Form keeps what was typed; while the JSON cannot be read, the view stays on JSON and focus returns to the text.

### J. Drawer footer — `PanelFooter`, `Button` (required)

`PanelFooter` holds an outlined medium Cancel `Button`, which closes the drawer and is disabled while saving, then the primary medium Save `Button` at the end, which submits the form and shows its loading state while saving. Save emits `save` with the pairs. When the save fails (`saveError` set), the drawer stays open with every row kept and a danger `Alert` at the top of `PanelBody` says why ("Variables not saved. You are offline; check your connection and save again."); pressing Save again retries.

### K. List states — `EmptyState`, `ListState`, `Alert`, `Button` (required)

With no variables at all, the card holds a state-first-use `EmptyState` (`No variables yet`) with Create variable and Documentation (when `docsHref` is set). When the filter matches nothing, the table's `#empty` slot holds a medium `ListState` (`filtered` from `filtersActive`, `No matching variables`) with a secondary Clear filters `Button` in its `no-match-actions` slot.

### L. Delete confirmation — `ConfirmDialog`, `Alert`, `Input`, `Button` (required)

The dialog of `edit/edit-delete-dialog`, titled Delete variable (`deleteAction(noun)` in the catalog): a warning `Alert`, one sentence on the consequence (`deleteConsequence(noun)`), and an `Input` where the user types the key. The danger Delete variable `Button` stays disabled until the trimmed value equals the key and spins while `deleting`; Cancel closes the dialog. A confirmation, never an edit form: every edit happens in the drawer.

The list is controlled: the block never adds, changes or removes a row itself. A save or a delete runs while `saving` or `deleting` is set; when it ends with no error the drawer or dialog closes with a success toast ("API_KEY created." or "3 variables created.", "API_KEY updated.", "API_KEY deleted."), and the app passes the new `variables`. A failed delete keeps the dialog open with a danger `Alert` (`deleteError`) in place of the warning, and Delete variable runs again. Clone only emits `clone`; the app creates the copy, refreshes the list and raises its own toast. A list that fails to load (`error`) shows a danger `Alert` with Try again in the table's place.

### M. Network list drawer — `Drawer`, `SettingsGroup`, `ToggleGroup`, `Button`, `Textarea`, `FieldDescription`, `AttributeEditor`, `MultiSelect` (optional)

In the NetworkList state the same drawer recipe creates a network list for firewall rules: a General section with a required Name, then an Entries section whose `ToggleGroup` picks the type (IP/CIDR, ASN, Countries). IP/CIDR and ASN entries are an `AttributeEditor` in list mode, large, with an Address (or ASN) column in the code font through `cell-value` and an optional Comment, at most 200 rows; a paste that would pass 200 says how many lines will be skipped and adds only what fits. Paste list opens the panel of H for a whole list, one entry per line with `#` comments: its report counts the entries found, names the lines that are not valid ("Line 4 is not an IPv4 or IPv6 address, or a CIDR range") and the lines already in the list that will be skipped. Add N entries appends every new line as a row, valid or not, and each invalid row shows its own error under the field right away, so the user fixes the list line by line instead of retyping it; typed rows are checked only after Save, and empty rows are ignored once one row is filled. Countries is a required `MultiSelect`. Save validates, moves focus to the first field in error, then closes the drawer and raises a success toast with the entry count.

### N. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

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
