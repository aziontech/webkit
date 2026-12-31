# SettingsCannedResponses (`settings/settings-canned-responses`)

> The admin page for the saved replies agents insert into a ticket (macros, canned responses): a searchable table filtered by folder and visibility, and a drawer that edits a reply with placeholders and the status it sets. For replies a rule sends on its own use `edit/edit-rule-builder`.

- Surface: app
- Source: `blocks/settings/settings-canned-responses/settings-canned-responses.vue` in `@aziontech/ui`
- MCP: `get_block("settings/settings-canned-responses")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [Combobox](../../components/combobox.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [MarkdownEditor](../../components/markdown-editor.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [RadioGroup](../../components/radio-group.md), [ResourceActions](../../components/resource-actions.md), [Select](../../components/select.md), [Table](../../components/table.md), `TableCellTime`, [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

canned responses; saved replies; macros; support macros; reply templates; response templates; email templates for agents; insert placeholder; template variables; respostas prontas; respostas salvas; macros de atendimento; modelos de resposta; respostas padrão

The admin page for the saved replies support agents insert into a ticket. Zendesk calls them macros, Freshdesk canned responses, Help Scout saved replies. An admin or an agent finds a response by its title or its text, files it in a folder, decides who can insert it, writes the reply in Markdown with placeholders the app fills in for each ticket (the requester's first name, the ticket number, the agent's signature), and can move the ticket to a status when the reply is sent. The list shows which replies the team actually uses. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- Reusable replies, macros or snippets that agents insert into a ticket, a chat or an email.
- Any library of text templates with folders, a visibility scope and placeholders, managed from a list and edited in a drawer.

## When not to use

- Replies the product sends on its own when a rule matches (auto-replies, triggers): start from `edit/edit-rule-builder`.
- One notification email with a fixed set of options: use `settings/settings-form`.
- Answering a ticket: the agent's reply box is `MarkdownEditor` in the ticket view; the ticket list is `view/view-ticket-inbox`.
- Deleting with a typed confirmation, for a response library shared by many teams: open `edit/edit-delete-dialog` instead of the plain confirmation.

## Building blocks

- A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)
- B. Search row — `PropertyFilter`, `Tooltip`, `IconButton` (required)
- C. Load failure — `Alert` (conditional)
- D. First use — `Card`, `EmptyState` (conditional)
- E. Response table — `DataTable`, `DataTablePagination`, `Tag`, `TableCellTime`, `useCollection`, `useLocale` (required)
- F. Row actions — `ResourceActions` (required)
- G. No match — `ListState`, `Button` (required)
- H. Editor drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `PanelFooter` (required)
- I. Fields — `Field`, `Input`, `Combobox`, `RadioGroup`, `Select` (required)
- J. Reply and placeholders — `MarkdownEditor`, `DropdownMenu`, `Button` (required)
- K. Delete confirmation — `ConfirmDialog` (required)

What each part takes: [settings-canned-responses/api.md](settings-canned-responses/api.md#building-blocks).

## Data

The block takes its responses through props and emits every action; it fetches nothing and saves nothing. `CannedResponsesResponse`, `CannedResponsesPlaceholder`, `CannedResponsesValues`, `CannedResponsesVisibility`, `CannedResponsesTicketStatus` and `CannedResponsesProps` are exported from `settings-canned-responses.vue`, and `sample.ts` holds the six sample responses, the placeholders and the clock the preview passes; the page never imports it.

| Prop | Type | What it does |
| --- | --- | --- |
| `responses` | `CannedResponsesResponse[]` | The rows; search, filters, sort and pages run on them in the browser. Left out or `[]`, the first-use state. |
| `placeholders` | `CannedResponsesPlaceholder[]` | What Insert placeholder offers: `{ value, label, group }`, `value` being the path between the double braces. Left out, the editor has no Insert placeholder menu. |
| `loading` | `boolean` | A request is in flight. With no rows it is the first load; with rows Refresh spins. |
| `error` | `ResourceErrorInput` | Why the load failed: 403 the permission state, 404 not found, anything else the danger `Alert` with Try again. |
| `saving` | `boolean` | The save request is in flight; the drawer locks. Back to false with no `saveError`, the drawer closes. |
| `saveError` | `string` | Why the save failed, shown at the top of the drawer; the values stay. |
| `now` | `Date` | The moment Last used counts from; left out, the real clock. |
| `defaultQuery` | `PropertyFilterQuery` | Filter tokens applied on mount, for a link that opens the list filtered by a folder. |
| `editorOpen` | `boolean` | `v-model:editorOpen`: whether the drawer is open. |
| `editingKey` | `string \| null` | `v-model:editingKey`: the id of the response the drawer edits; `null` for a new one. |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete response spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in the dialog, which stays open for another try. |
| `labels` | `CannedResponsesLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event, { title, folder, visibility, body, status })` | A new response passed validation; the page saves it. |
| `update` | `(event, response, { title, folder, visibility, body, status })` | An edited response passed validation; the page saves it. |
| `duplicate` | `(event, response)` | Duplicate in the row menu. |
| `remove` | `(event, response)` | The delete dialog was confirmed; the row stays until your page removes it. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |

A folder typed in the Combobox that is not in the list arrives as `values.folder`; the server creates it. To go live, render the block from a page that owns the requests:

```vue
<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import {
    createResponse,
    deleteResponse,
    duplicateResponse,
    ticketPlaceholders,
    updateResponse,
    useCannedResponses
  } from '@/api'
  import SettingsCannedResponses, {
    type CannedResponsesResponse,
    type CannedResponsesValues
  } from './settings-canned-responses.vue'

  const { data, pending, error, refresh } = useCannedResponses()
  const saving = ref(false)
  const saveError = ref('')
  const deleting = ref(false)
  const deleteError = ref('')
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
    deleting.value = true
    deleteError.value = ''
    try {
      await deleteResponse(response.id)
      await refresh()
      toast.success(`Response “${response.title}” deleted.`)
    } catch {
      deleteError.value = `“${response.title}” wasn't deleted. Try again.`
    }
    deleting.value = false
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
    :deleting="deleting"
    :delete-error="deleteError"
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

Then delete `sample.ts`; the page never imports it.

## Do

- Name a response after the question it answers (`Ask for the request ID`), so an agent finds it by searching.
- Offer the placeholders from a menu that shows what each one stands for; few writers remember the paths.
- Show how often each response is used, so the team can retire the ones nobody sends.
- Keep the typed values when a save fails, and say the previous version still applies.

## Don't

- Don't use the `@` mention menu for placeholders; it inserts a handle, not a placeholder.
- Don't let two responses share a title; agents pick by title.
- Don't make Everyone the default visibility; a new response starts Personal.
- Don't close the drawer before the save succeeds.
- Don't drop a typed draft on Escape, an overlay tap or Cancel: while the draft is dirty Escape and the overlay do nothing, and Cancel or the close button asks with the unsaved-changes dialog.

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

## Accessibility

- No `main` of its own (the layout's is the only one); the `PageHeader` title is the only `h1`, and the drawer title names the drawer.
- Focus order: New response, the search, Refresh, the table rows (one tab stop: Arrow Up and Down move, Home and End jump, Enter opens Edit, Delete asks to delete), the row menus, the pagination.
- The search and Refresh carry an `aria-label`; each row menu is named `Actions for <title>`.
- The drawer traps focus, opens on its first field and returns focus to the control that opened it. After Save, the first invalid field takes focus and its `Field.Error` is announced (`role="alert"`). A save error is a danger `Alert` at the top of the body.
- Insert placeholder is a menu button; after a pick, focus returns to the reply field with the caret after the token. Each token renders `dir="ltr"` inside a `bdi`, so it reads in order in a right-to-left page.
- The delete dialog names the response; after it closes the focused row's place goes to the next row, as `DataTable` does. The page's toast announces the outcome of save, duplicate and delete; the block itself announces nothing else.
- User data reads in its own direction: the title, the reply excerpt and the folder render with `dir="auto"`, the Title field and the reply field set it too, and the delete dialog wraps the title in Unicode isolates (U+2068, U+2069) because its sentence is a string. Placeholder tokens are `dir="ltr"` in a `bdi`.
- Layout uses logical sides only; at 320 px the controls row wraps, the table keeps Title and the menu with the other values under the title, and the drawer takes the full width.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the response drawer from any field, the reply editor included, the same as Save response, and does nothing while saving; Save response carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: six responses in four folders and three visibilities, sorted by use, with search, filters, row menus, the editor drawer, placeholders and delete wired.
- Empty: first use (`responses` left out or `[]`); the explanation and New response replace the search and the table.
- Loading: the first load (`loading` with no `responses`); the search row and the table's loading rows.
- Error: the list did not load (`error` is set); a danger Alert with Try again replaces the table, or the permission or not-found state when `error` carries a 403 or 404 status.
- NoMatch: filters that match nothing (`defaultQuery` with folder Billing and visibility Personal); No matching responses with Clear filters.
- Editing: the drawer open on one response (`editorOpen` with `editingKey`).
- Saving: the drawer locked while the save runs (`saving`).
- SaveError: the save failed (`saveError` is set); the alert at the top of the drawer, values kept.

## Related

- `view/view-ticket-inbox`: the ticket list; its statuses are the ones a response can set.
- `account/account-personal-tokens`: the same list, drawer and confirmation pattern.
- `settings/settings-form`: the other settings pages and their save states.
- `edit/edit-delete-dialog`: the typed confirmation for a library many teams share.

## Variants

- `Default` — primary (the files below)
- `Empty` — Use before the first response exists: a card says what canned responses are and offers New response.
- `Loading` — Use on the first load: the search row and the table's loading rows.
- `Error` — Use when the list could not load: an alert with Try again replaces the search and the table.
- `NoMatch` — Use when the filters match nothing: the table says No matching responses and offers Clear filters.
- `Editing` — Use while one response is open in the drawer: title, folder, visibility, the reply with Insert placeholder and the status it sets.
- `Saving` — Use while the drawer saves: its fields lock and its submit button spins.
- `SaveError` — Use when the save failed: an alert at the top of the drawer gives the reason and every value stays as typed.

Each variant is the same screen in another state: `get_block("settings/settings-canned-responses", { variant })`, or the file under `blocks/settings/settings-canned-responses/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add settings/settings-canned-responses`, or read every file on [settings-canned-responses/code.md](settings-canned-responses/code.md).

- `blocks/settings/settings-canned-responses/settings-canned-responses.vue` (`Default`)
- `blocks/settings/settings-canned-responses/sample.ts`
- `blocks/settings/settings-canned-responses/canned-responses-copy.ts`
- `blocks/settings/settings-canned-responses/parts/response-drawer.vue`
- `blocks/settings/settings-canned-responses/parts/responses-table.vue`
