# CreateTicket API (`create/create-ticket`)

> The sections of [CreateTicket](../create-ticket.md) this page holds in full: Building blocks.

## Building blocks

### A. Creation header — `AppHeader`, `AppHeaderAccount`, `Brand`, `Breadcrumb`, `IconButton` (required)

`parts/ticket-creation-header.vue`: the outline Back `IconButton` (`Back to tickets`, the same path as Cancel), the `Brand`, a `Breadcrumb` `Tickets › Create ticket` and the account. No sidebar: creating is the whole task.

The brand links to `homeHref` (default `/home`) and the Tickets crumb to `ticketsHref` (default `/tickets`); pass the app's own routes so every link lands on a real page. The account avatar emits `account` with the click, so the app opens its account settings.

### B. Heading — `PageHeader` (required)

`size="small"`, `Create ticket` and one sentence on what happens next, with `title-id` so the `form` is named by it.

### C. Loading rows — `Card`, `Skeleton` (loading only)

`parts/ticket-loading-bands.vue`: while the contacts, groups and agents arrive, three flush cards of label and control bands stand in for the bands inside a `role="status"` region named `Loading contacts and agents`, and both create buttons are disabled.

### D. Requester band — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Combobox`, `Avatar`, `Button`, `Input`, `FieldError`, `MultiSelect` (required)

`parts/ticket-requester-band.vue` over `parts/ticket-requester-field.vue`. Requester is a required `Combobox` (`allow-custom` off, `clearable`) whose options are the contacts, each row a `parts/ticket-person-option.vue` (a small `Avatar`, the name and the email); the option value is the email, so typing either finds the contact. Under it a ghost `Button` Add new contact swaps the row for two required rows, Contact name and Contact email, and moves focus to Contact name; Search contacts under the email swaps back and focuses the search. CC is a `MultiSelect` with `variant="chips"`, `searchable` and `allow-custom`, offering the contacts' addresses and taking any typed one; an entry that is not an email address turns the field invalid on submit.

### E. Request band — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `FieldError`, `MarkdownEditor`, `IconButton`, `FileTokenGroup`, `Select`, `PriorityTag` (required)

`parts/ticket-request-band.vue`. Subject is a required `Input`. Description (`parts/ticket-description-field.vue`) is a required `MarkdownEditor` in a `stacked` row, six lines tall, with the agents in its `@` menu; its `footer` holds Attach files (a ghost `IconButton` that opens the system picker through `useFilePicker`) and, once files are picked, a horizontal `FileTokenGroup` with Remove per file. Channel (`Email`, `Chat`, `Web form`, `Phone`, each with its glyph; the values of `view/view-ticket-inbox`), Type (`Question`, `Incident`, `Problem`, `Task`) and Priority are `Select`s that start empty. Each priority option is a `PriorityTag`, and the trigger prints the tag's own label from the locale catalog (`displayValue`), so no priority word is typed twice.

### F. Assignment band — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Combobox`, `Avatar`, `MultiSelect` (required)

`parts/ticket-assignment-band.vue`. Group and Assignee are `Combobox`es with `allow-custom` off, so a typed name never becomes an owner. Group rows carry a square `Avatar`; Assignee rows carry the agent's `Avatar` with `presence` (spoken in its name, `Jane Doe, online`) and their groups, and list only the agents of the chosen group; changing the group clears an assignee outside it. Tags is a `MultiSelect` of chips that takes new tags.

### G. Failure — `Alert` (conditional)

A danger `Alert` under the page title, above the bands, scrolled into view when it appears, `The ticket wasn't created.` with the page's message and Try again, re-mounted on every failed attempt so it is announced again. Every value stays as entered.

### H. Commit — `SaveBar`, `Button`, `Kbd` (required)

`variant="centered"`, the buttons in `parts/ticket-save-actions.vue`: Cancel (outline), Save and add another (secondary) and Save (primary, `type="submit"`, with the `Kbd` for ⌘ Enter and `aria-keyshortcuts`). The pressed button shows `loading` and the other two are disabled while the request runs. Below `sm` the bar keeps one row, Cancel and Save side by side at equal width, so it stays as low as the other create pages; Save and add another and the `Kbd` hide there.

#### Leaving — `ConfirmDialog`

`parts/ticket-discard-dialog.vue` with the shared `useLeaveGuard`: Cancel, Back, Escape (`useEscapeToCancel`) and any route change the app's router makes (`installLeaveGuard(router)` once in the app) leave at once from a clean form and ask Keep editing or Discard changes from a changed one. It starts closed. After a plain Save the page navigates inside `leaveWithoutAsking` from `@aziontech/ui/use-leave-guard`, so the guard does not ask about a ticket that already exists, and with `router.replace`, so the browser Back never returns to the filled form.

### Outcomes — through `toast`

When the page passes `created`, the block raises `toast.success` `Ticket #4840 was created.` with the subject and an Open ticket action (it emits `open`), clears the form, marks it clean and puts focus back on Requester. The app mounts the one toast region; the block never renders a `Toaster`.
