# SettingsCannedResponses (`settings/settings-canned-responses`)

> The admin page for the saved replies support agents insert into a ticket (macros, canned responses, saved replies): a `PageHeader` with New response, a `PropertyFilter` that searches title and body and filters by folder and visibility, and a `DataTable` of responses (title with the first line of the reply, folder `Tag`, visibility Personal / Team / Everyone, last used with `TableCellTime`, usage count) with Edit, Duplicate and Delete in `TableCellActions`. A row opens a `Drawer` to edit: title, folder `Combobox` that takes a new folder, visibility `RadioGroup`, the reply in a `MarkdownEditor` with an Insert placeholder `DropdownMenu` that writes `{{ticket.requester.first_name}}` at the caret, and an optional ticket status `Select` applied when the reply is sent. Delete asks in a `ConfirmDialog`. The page owns loading, first-use empty, no match, a load error with Try again, saving and a save error that keeps the values. A page body for ConsoleLayout.

- Surface: app
- Source: `blocks/settings/settings-canned-responses/settings-canned-responses.vue` in `@aziontech/ui`
- MCP: `get_block("settings/settings-canned-responses")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [Combobox](../../components/combobox.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [MarkdownEditor](../../components/markdown-editor.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [RadioGroup](../../components/radio-group.md), [Select](../../components/select.md), [Table](../../components/table.md), `TableCellActions`, `TableCellTime`, [Tag](../../components/tag.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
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
- F. Row actions — `TableCellActions`, `DropdownMenu` (required)
- G. No match — `ListState`, `Button` (required)
- H. Editor drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `PanelFooter` (required)
- I. Fields — `Field`, `Input`, `Combobox`, `RadioGroup`, `Select` (required)
- J. Reply and placeholders — `MarkdownEditor`, `DropdownMenu`, `Button` (required)
- K. Delete confirmation — `ConfirmDialog` (required)

What each part takes: [settings-canned-responses/api.md](settings-canned-responses/api.md#building-blocks).

## Data

The block takes its responses through props and emits every action; it fetches nothing and saves nothing. `CannedResponsesResponse`, `CannedResponsesPlaceholder`, `CannedResponsesValues`, `CannedResponsesVisibility`, `CannedResponsesTicketStatus` and `CannedResponsesProps` are exported from `settings-canned-responses.vue`, and `sample.ts` holds the six sample responses, the placeholders and the clock the block renders when `responses`, `placeholders` and `now` are left out (the responses never while `loading` or `error` is set).

Prop: `responses`, `placeholders`, `loading`, `error`, `saving`, `saveError`, `now`, `defaultQuery`, `editorOpen`, `editingKey`.

Event: `create`, `update`, `duplicate`, `remove`, `refresh`, `retry`.

Delete removes the row at once; when the request fails, the page says so in a toast and refreshes, and the fresh `responses` array brings the row back. Then delete `sample.ts` and its import.

Every prop, event and type, with the go-live code: [settings-canned-responses/api.md](settings-canned-responses/api.md#data).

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
- Don't drop a typed draft on Escape, an overlay tap or Cancel; ask with the unsaved-changes dialog first.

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
- **Toasts (sent by the page):** `Response “<title>” saved.` after a create or an update, `Copy of “<title>” created.` after Duplicate, `Response “<title>” deleted.` after Delete, and `“<title>” wasn't deleted. It is back in the list.` when a delete fails.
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
- Empty: first use (`responses` is `[]`); the explanation and New response replace the search and the table.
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
- `Empty` — First use: no response yet. A flush card explains what canned responses are and offers New response in place of the search and the table.
- `Loading` — The first load: the search row and the table's loading rows, before the empty state can be decided.
- `Error` — The list could not load: a danger Alert with Try again replaces the search and the table.
- `NoMatch` — Filters that match nothing (folder Billing and visibility Personal): the table shows No matching responses with Clear filters.
- `Editing` — The edit drawer open on Ask for the request ID: title, folder, visibility, the reply with Insert placeholder, and the status it sets.
- `Saving` — Save response in flight: the drawer's fields lock and the submit button spins; the drawer closes when the save ends without an error.
- `SaveError` — The save failed: a danger Alert at the top of the drawer says the previous version still applies, and every value stays as typed.

Each variant is the same screen in another state: `get_block("settings/settings-canned-responses", { variant })`, or the file under `blocks/settings/settings-canned-responses/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add settings/settings-canned-responses`, or read every file on [settings-canned-responses/code.md](settings-canned-responses/code.md).

- `blocks/settings/settings-canned-responses/settings-canned-responses.vue` (`Default`)
- `blocks/settings/settings-canned-responses/sample.ts`
- `blocks/settings/settings-canned-responses/canned-responses-copy.ts`
- `blocks/settings/settings-canned-responses/parts/response-drawer.vue`
- `blocks/settings/settings-canned-responses/parts/responses-table.vue`
