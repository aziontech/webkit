# SettingsCannedResponses API (`settings/settings-canned-responses`)

> The sections of [SettingsCannedResponses](../settings-canned-responses.md) this page holds in full: Building blocks, Data.

## Building blocks

### A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)

Title `Canned responses` and one sentence that says what they are. One action, the primary `New response` at `size="medium"`, shown once the account has a response (the empty state owns it before that). A `ConfigProvider` around the page sets the sample clock (`now`) so Last used reads the same in every render; with real data it stays unset and the real clock applies.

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

A danger `ConfirmDialog` that names the response and says what changes: agents can no longer insert it, replies already sent keep their text, it cannot be undone. Confirm removes the row and emits `remove`; the page that runs the request ends with a toast.

## Data

The block takes its responses through props and emits every action; it fetches nothing and saves nothing. `CannedResponsesResponse`, `CannedResponsesPlaceholder`, `CannedResponsesValues`, `CannedResponsesVisibility`, `CannedResponsesTicketStatus` and `CannedResponsesProps` are exported from `settings-canned-responses.vue`, and `sample.ts` holds the six sample responses, the placeholders and the clock the block renders when `responses`, `placeholders` and `now` are left out (the responses never while `loading` or `error` is set).

| Prop | Type | What it does |
| --- | --- | --- |
| `responses` | `CannedResponsesResponse[]` | The rows; search, filters, sort and pages run on them in the browser. Pass `[]` for an account with none. |
| `placeholders` | `CannedResponsesPlaceholder[]` | What Insert placeholder offers: `{ value, label, group }`, `value` being the path between the double braces. |
| `loading` | `boolean` | A request is in flight. With no rows it is the first load; with rows Refresh spins. |
| `error` | `ResourceErrorInput` | Why the load failed: 403 the permission state, 404 not found, anything else the danger `Alert` with Try again. |
| `saving` | `boolean` | The save request is in flight; the drawer locks. Back to false with no `saveError`, the drawer closes. |
| `saveError` | `string` | Why the save failed, shown at the top of the drawer; the values stay. |
| `now` | `Date` | The moment Last used counts from. |
| `defaultQuery` | `PropertyFilterQuery` | Filter tokens applied on mount, for a link that opens the list filtered by a folder. |
| `editorOpen` | `boolean` | `v-model:editorOpen`: whether the drawer is open. |
| `editingKey` | `string \| null` | `v-model:editingKey`: the id of the response the drawer edits; `null` for a new one. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event, { title, folder, visibility, body, status })` | A new response passed validation and was saved. |
| `update` | `(event, response, { title, folder, visibility, body, status })` | An edited response passed validation and was saved. |
| `duplicate` | `(event, response)` | Duplicate in the row menu. |
| `remove` | `(event, response)` | The delete dialog was confirmed; the row is already gone. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |

A folder typed in the Combobox that is not in the list arrives as `values.folder`; the server creates it. To go live, render the block from a page that owns the requests:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import SettingsCannedResponses, {
    type CannedResponsesResponse,
    type CannedResponsesValues
  } from './settings-canned-responses.vue'

  const { data, pending, error, refresh } = useCannedResponses()
  const saving = ref(false)
  const saveError = ref('')
  const loadError = 'The canned responses could not be loaded. Nothing was changed; try again.'
  const updateError =
    "The response wasn't saved. Agents still insert the previous version; save again to apply your changes."
  const createError = "The response wasn't saved. Save again to create it."

  const save = async (request: Promise<unknown>, title: string, failure: string) => {
    saving.value = true
    saveError.value = ''
    try {
      await request
      toast.success(`Response “${title}” saved.`)
      refresh()
    } catch {
      saveError.value = failure
    }
    saving.value = false
  }

  const duplicate = async (_event: Event, response: CannedResponsesResponse) => {
    await duplicateResponse(response.id)
    toast.success(`Copy of “${response.title}” created.`)
    refresh()
  }

  const remove = async (_event: Event, response: CannedResponsesResponse) => {
    try {
      await deleteResponse(response.id)
      toast.success(`Response “${response.title}” deleted.`)
    } catch {
      toast.error(`“${response.title}” wasn't deleted. It is back in the list.`)
    }
    refresh()
  }
</script>

<template>
  <SettingsCannedResponses
    :responses="data ?? []"
    :placeholders="ticketPlaceholders"
    :loading="pending"
    :error="error ? loadError : ''"
    :saving="saving"
    :save-error="saveError"
    :now="new Date()"
    @create="
      (_event, values: CannedResponsesValues) =>
        save(createResponse(values), values.title, createError)
    "
    @update="
      (_event, response: CannedResponsesResponse, values) =>
        save(updateResponse(response.id, values), values.title, updateError)
    "
    @duplicate="duplicate"
    @remove="remove"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

Delete removes the row at once; when the request fails, the page says so in a toast and refreshes, and the fresh `responses` array brings the row back. Then delete `sample.ts` and its import.
