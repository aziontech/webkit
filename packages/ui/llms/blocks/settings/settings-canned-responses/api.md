# SettingsCannedResponses API (`settings/settings-canned-responses`)

> The sections of [SettingsCannedResponses](../settings-canned-responses.md) this page holds in full: Building blocks, Copy.

## Building blocks

### A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)

Title `Canned responses` and one sentence that says what they are. One action, the primary `New response` at `size="medium"`, shown once the account has a response (the empty state owns it before that). A `ConfigProvider` around the page takes `now`, so the preview's Last used reads the same in every render; with real data leave it out and the real clock applies.

### B. Search row — `PropertyFilter`, `Tooltip`, `IconButton` (required)

A `PropertyFilter` bound with `v-bind="propertyFilterProps"`: free text searches the title, the reply and the folder; the Folder and Visibility properties filter by value. Refresh is an outlined `IconButton` with a `Tooltip`; it spins while `loading` is set on a list that already has rows. The row is hidden on first use and when the load failed.

### C. Load failure — `Alert` (conditional)

When the list does not load, the failure shows by status in place of the search row and the table; the heading and New response stay. A 401 or 403 shows a flush `Card` with a lock `EmptyState` (`You don't have access to canned responses`), a 404 or 410 a search `EmptyState` (`Canned responses not found`), and anything else a danger `Alert` with the message and a Try again action (`action-label`). Pass a message or a `ResourceError` (`{ status, message }`).

### D. First use — `Card`, `EmptyState` (conditional)

An account with no response yet sees a flush `Card` with an `EmptyState`: what canned responses are, why they save time, and the primary `New response`. The heading drops its own `New response` while the list is empty, so the page offers the action once. No search row: there is nothing to search.

### E. Response table — `DataTable`, `DataTablePagination`, `Tag`, `TableCellTime`, `useCollection`, `useLocale` (required)

One `useCollection` over the responses, `DataTable` bound with `v-bind="tableProps"` inside a flush `Card`, sorted by Uses (most used first) and paged by `DataTablePagination`. Columns: Title (the title, then the line of the reply after the greeting as plain text, muted; from `sm` up the cell stops at `--container-sm` and both lines truncate, so the other columns stay whole at 1280), Folder (a neutral small `Tag`; `No folder` when empty), Visibility (an icon and Personal, Team or Everyone), Last used (`TableCellTime`, relative with the exact time on its tooltip; `Never used`), Uses (end-aligned, formatted with `formatNumber` from `useLocale`), and the row menu. Below the `sm` width the Folder tag, the visibility and the count move under the title, and their columns hide (`narrow: false`), so each shows once. A row click or Enter on a focused row opens Edit.

### F. Row actions — `TableCellActions`, `DropdownMenu` (required)

`TableCellActions` named after the response: Edit and Duplicate, then Delete in its own group. Duplicate emits `duplicate` right away; the server makes the copy (named `Copy of <title>`, so the unique-title rule holds) and the page refreshes the list. Delete, from the menu or the Delete key on a focused row, opens the confirmation.

### G. No match — `ListState`, `Button` (required)

The table's `#empty` slot: a medium `ListState` (`filtered` from `filtersActive`), `No matching responses` with Clear filters, which empties the search and the filter tokens.

### H. Editor drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `PanelFooter` (required)

A large `Drawer` on the end side with one `form`, titled `New response` or `Edit response`. A failed save shows a danger `Alert` at the top of the body and keeps every value; the next time the drawer opens, the message is gone. While `saving` the fields lock (one `fieldset`, and each control also takes `:disabled`, so the reply editor, the visibility radios, the folder and status pickers and Insert placeholder draw the disabled tokens like the inputs), Save response spins, and Cancel, the close button and Escape are disabled (`:closable` and `:dismissible` follow `saving`), so the request cannot be left half-way; when `saving` returns to false with no `saveError`, the drawer closes. Once a value differs from what the drawer opened with, Escape and an overlay tap do nothing (`:dismissible` is also false while dirty) and Cancel or the close button open the unsaved-changes `ConfirmDialog` (`useLeaveGuard`, which also holds an app route change while the drawer is open): Keep editing or Discard changes, so one stray tap never loses a drafted reply. Footer: Cancel and `Save response`.

### I. Fields — `Field`, `Input`, `Combobox`, `RadioGroup`, `Select` (required)

- Title, required and unique in the list (case-insensitive); the error sits under the field and takes focus.
- Folder, a `Combobox` of the existing folders that accepts a typed name as a new folder (`allowCustom`, on by default); empty means no folder.
- Visibility, a `RadioGroup` in a `Field.Set` with a label-weight legend (`Field.Legend type="label"`, the size of the other field labels): Personal (only you), Team (your team), Everyone (every agent of the account), each with a one-line description.
- Also set the ticket status to, a `Select` of `Don't change the status` and the ticket statuses New, Open, Pending, On hold and Solved; applied when the agent sends the reply.

### J. Reply and placeholders — `MarkdownEditor`, `DropdownMenu`, `Button` (required)

The reply is a `MarkdownEditor` (the text over its formatting toolbar, Markdown value), required. Its `footer` slot holds an outlined `Insert placeholder` button, on the toolbar row inside the editor box and as tall as the formatting buttons, that opens a `DropdownMenu` grouped by Ticket, Requester, Agent and Account; each item shows the label and the token in code type. Picking one calls the editor's `insert()`: it writes `{{path}}` at the caret of the reply, or in place of the selection, as one undo step, and focus returns to the field after the token. The `@` mention menu is not used here: it inserts `@handle`, not a placeholder.

### K. Delete confirmation — `ConfirmDialog` (required)

A danger `ConfirmDialog` that names the response and says what changes: agents can no longer insert it, replies already sent keep their text, it cannot be undone. Confirm emits `remove`; the page that runs the request ends with a toast. The row stays until your page takes it out of its data: the dialog stays open while `deleting` is set, closes when `deleting` ends with no `deleteError` or the row leaves the data, and shows `deleteError` in a danger `Alert` so the person can try again.

## Copy

- **Translate or reword through `labels`:** every string lives in `canned-responses-copy.ts`; pass `labels` with any key (`{ newResponse: 'Nova resposta' }`) to replace it.
- **Title:** `Canned responses`; description `Saved replies agents insert into a ticket, with the requester's details filled in.`
- **Load failure:** `You don't have access to canned responses` with `Ask an account owner to give your role access to the support settings.`; `Canned responses not found` with `This workspace has no canned responses library. Check the link or pick another workspace.`
- **Actions:** `New response`, `Edit`, `Duplicate`, `Delete`, `Save response`, `Cancel`, `Insert placeholder`, `Try again`, `Clear filters`. Verb first, sentence case.
- **Drawer:** titles `New response`, `Edit response`; one sentence under the title that says where the response is used: `Agents insert it from the reply box of a ticket. Placeholders are filled in for each ticket.`
- **Fields:** `Title`, `Folder`, `Visibility`, `Reply`, `Also set the ticket status to`. Each description says how to fill the field, in one sentence: Title `Agents search for it by title, so name what the reply answers.`; Folder `Pick a folder or type a new name to create one. Leave it empty for no folder.`; Reply `Markdown. A placeholder such as the requester's name is written in double braces.`; status `Applied when the agent sends the reply.`; each visibility option says who can insert it (below). Errors say what to do: `Enter a title.`, `A response with this title already exists. Use another title.`, `Write the reply agents insert.`
- **Visibility:** `Personal` (Only you can insert it.), `Team` (Everyone in your team can insert it.), `Everyone` (Every agent of the account can insert it.).
- **Table:** `No folder`, `Never used`. The Uses column is the number formatted for the locale (`1,200`); the narrow summary picks the plural form with `plural` from `useLocale` (`1 use`, `12 uses`), never a word glued to a number.
- **First use:** `No canned responses yet`, then what they are and what they save. **No match:** `No matching responses`, `No canned response matches this search or these filters.`
- **Errors:** load `The canned responses could not be loaded. Nothing was changed; try again.`; save after an edit `The response wasn't saved. Agents still insert the previous version; save again to apply your changes.`; save of a new response `The response wasn't saved. Save again to create it.`
- **Delete:** a danger confirmation titled `Delete the “<title>” response?`; description `Agents can no longer insert “<title>”. Replies already sent keep their text. You cannot undo this.`; button `Delete response`.
- **Toasts (sent by the page):** `Response “<title>” saved.` after a create or an update, `Copy of “<title>” created.` after Duplicate, `Response “<title>” deleted.` after Delete. A failed delete says `“<title>” wasn't deleted. Try again.` in the open dialog.
- **Placeholders:** the label says what is filled in (`Requester first name`); the token is code (`{{ticket.requester.first_name}}`) and is never translated.
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.
