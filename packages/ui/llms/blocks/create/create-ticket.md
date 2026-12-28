# CreateTicket (`create/create-ticket`)

> The page a support agent creates a ticket on for a customer who called, chatted or wrote in: who asked, what they need and who owns it. Use it for a work item with a requester, a description and an owner. For the queue the agent comes from, use `view/view-ticket-inbox`.

- Surface: app
- Source: `blocks/create/create-ticket/create-ticket.vue` in `@aziontech/ui`
- MCP: `get_block("create/create-ticket")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `AppHeaderAccount`, `janeDoeAvatar`, `johnSmithAvatar`, `alexMorganAvatar`, `priyaPatelAvatar`, `samLeeAvatar`, `chrisTaylorAvatar`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), `FieldError`, [FileTokenGroup](../../components/file-token-group.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [MarkdownEditor](../../components/markdown-editor.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), [PriorityTag](../../components/priority-tag.md), [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [Toast](../../components/toast.md), `use-entry-focus`, `use-escape-to-cancel`, `use-file-picker`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-create-surface`, `azion-ui-form`, `azion-ui-errors`, `azion-ui-layout`

## Asked as

create ticket; new ticket; new support ticket; log a ticket for a customer; agent creates ticket; helpdesk new ticket form; support request form; ticket form with requester and assignee; create and add another; add new contact inline; criar ticket; novo ticket; novo chamado; abrir chamado em nome de alguém; formulário de chamado; criar chamado de suporte; registrar solicitação de suporte

The page a support agent opens a ticket on, on behalf of a customer who called, chatted or wrote in. The agent's job is to say who asked, what they need and who owns it, then create the ticket and either go to it or log the next one. It follows the Zendesk and Freshdesk new-ticket forms on the house create page (`create/create-page`): its own creation header with no sidebar, a centred form column, three bands of rows, and a raised commit card at the bottom with Cancel, Save and add another, and Save.

A ticket creates on a page, not in a drawer: it is a first-level resource the inbox routes to (`/tickets/new`, the Create ticket button of `view/view-ticket-inbox`), one ticket is one deliberate act rather than a small tuple created in bulk, and the description needs the full measure (`skills/azion-ui-create-surface`).

## When to use

- An agent logs a request for a customer: a phone call, a chat that needs a follow-up, an email forwarded from another inbox.
- Any first-level work item with a requester, a written description, an owner and a priority (an abuse report, an onboarding case).

## When not to use

- A record created inside another resource without leaving it (a note on a ticket, a macro in a group): use `create/create-drawer`.
- A short create with a handful of fields and no sections: use `state/state-form-validation`.
- Replying to an existing ticket: use the `message-thread` component with a `markdown-editor` on the ticket's own page.
- The queue the agent comes from: use `view/view-ticket-inbox`.
- A customer filing their own request on a public help center: no block covers it yet; it is a short form without assignment, not this agent page.

## Building blocks

- A. Creation header — `AppHeader`, `AppHeaderAccount`, `Brand`, `Breadcrumb`, `IconButton` (required)
- B. Heading — `PageHeader` (required)
- C. Loading rows — `Card`, `Skeleton` (loading only)
- D. Requester band — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Combobox`, `Avatar`, `Button`, `Input`, `FieldError`, `MultiSelect` (required)
- E. Request band — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `FieldError`, `MarkdownEditor`, `IconButton`, `FileTokenGroup`, `Select`, `PriorityTag` (required)
- F. Assignment band — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Combobox`, `Avatar`, `MultiSelect` (required)
- G. Failure — `Alert` (conditional)
- H. Commit — `SaveBar`, `Button`, `Kbd` (required)
- Outcomes — through `toast`

What each part takes: [create-ticket/api.md](create-ticket/api.md#building-blocks).

## Data

The block keeps the form as a local draft, validates it on submit and emits `create`; it sends no request and fakes none. `CreateTicketValues`, `CreateTicketPayload`, `CreateTicketContact`, `CreateTicketGroup`, `CreateTicketAgent`, `CreateTicketCreated`, `CreateTicketChannel`, `CreateTicketType`, `CreateTicketPriority` and `CreateTicketProps` are exported from `create-ticket.vue`. `sample.ts` holds the sample contacts, groups, agents and tags, the filled ticket and the created ticket. The block never reads the sample: the variants import it and pass it as props. `lib/ticket-form.ts` holds the option lists, the empty draft and the validation messages.

| Prop | Type | What it does |
| --- | --- | --- |
| `contacts` | `CreateTicketContact[]` | The contacts the requester search offers. Empty, the search finds nobody and Add new contact still works. |
| `groups` | `CreateTicketGroup[]` | The groups a ticket can be routed to. |
| `agents` | `CreateTicketAgent[]` | The agents with presence and groups; Assignee and the description's `@` menu offer them. |
| `tagOptions` | `string[]` | The tags offered while tagging. |
| `defaultValues` | `Partial<CreateTicketValues>` | Values the form opens with, such as a kept draft. Left out, every field is empty. |
| `defaultSubmitted` | `boolean` | Opens with the validation messages shown, as after a create press. |
| `loading` | `boolean` | The pickers' data is arriving: skeleton bands, create buttons disabled. |
| `submitting` | `boolean` | The create request is in flight: the pressed button spins and the form locks. |
| `error` | `string` | Why the request failed, shown in the danger `Alert` with Try again. |
| `created` | `CreateTicketCreated` | The ticket the request created: the success toast names it and the form clears for the next. |
| `labels` | `CreateTicketLabels` | Copy that replaces the English defaults, key by key. |
| `accountName` | `string` | The signed-in agent, drawn as the account avatar. Empty, a neutral avatar. |
| `homeHref` | `string` | Where the brand in the header links, the console home. |
| `ticketsHref` | `string` | Where the breadcrumb's Tickets crumb links, the ticket inbox. |

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event, { ticket, addAnother })` | Save (`addAnother` false) or Save and add another (true) on a valid form, and Try again. |
| `cancel` | `(event)` | Cancel, Back or Escape, once a changed form is confirmed. |
| `open` | `(event, id)` | Open ticket in the success toast. |
| `account` | `(event)` | The account button in the header. |

`ticket.requester` with an empty `id` is a new contact to save with the ticket. To go live, render the block from the page that owns the request:

```vue
<script setup lang="ts">
  import { leaveWithoutAsking } from '@aziontech/ui/use-leave-guard'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { useCreateTicket, useTicketDirectory } from '@/api'
  import CreateTicket, { type CreateTicketCreated, type CreateTicketPayload } from './create-ticket.vue'

  const router = useRouter()
  const { contacts, groups, agents, tags, pending: loading } = useTicketDirectory()
  const { mutate, pending, error } = useCreateTicket()
  const created = ref<CreateTicketCreated>()

  const create = async (_event: Event, { ticket, addAnother }: CreateTicketPayload) => {
    const saved = await mutate(ticket)
    if (addAnother) created.value = { id: saved.id, subject: saved.subject }
    else await leaveWithoutAsking(() => router.replace(`/tickets/${saved.id}`))
  }
</script>

<template>
  <CreateTicket
    :contacts="contacts"
    :groups="groups"
    :agents="agents"
    :tag-options="tags"
    :loading="loading"
    :submitting="pending"
    :error="error ? 'The ticket service didn\'t answer. Your entries are kept: try again.' : ''"
    :created="created"
    @create="create"
    @cancel="router.push('/tickets')"
    @open="(_event, id) => router.push(`/tickets/${id}`)"
  />
</template>
```

Then delete `sample.ts` and every import of it. A large contact list moves to server search: pass `:filter="false"` to the requester `Combobox`, fetch on its `search` event and pass the results as `contacts`.

## Do

- Keep only Requester, Subject and Description required; the rest is triage the team can do later.
- Validate on create only, and move focus to the first field in error.
- Keep every value after a failed request, and show the failure where the commit happens.
- Offer Save and add another for agents logging several calls in a row, and put focus back on Requester.

## Don't

- Don't preselect a channel, type, priority, group or assignee: a blank form starts empty.
- Don't show an error summary or an `Alert` for field errors; each field says what it needs.
- Don't accept a typed name as a group or an assignee.
- Don't send the agent away to create a missing contact: Add new contact stays on the page.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/ticket-copy.ts`; pass `labels` with any key (`{ saveAndAddAnother: 'Salvar e adicionar outro' }`) to replace it.
- **Title:** `Create ticket`; description `Log a request on behalf of a customer. They get an email with the ticket number.`
- **Bands:** `Requester`, `Request`, `Assignment`, each with a one-sentence Hint. **Rows:** a noun title and one sentence of guidance (`The customer who asked. Search by name or email address.`).
- **Requester:** placeholder `Search contacts`, no match `No contact matches. Add a new contact instead.`, actions `Add new contact` and `Search contacts`.
- **Placeholders:** `Select a channel`, `Select a type`, `Select a priority`, `Search groups`, `Search agents`; Assignee no match `No agent in this group matches.`
- **Errors:** `Select the customer who asked, or add a new contact.`, `Enter the contact’s name.`, `Enter the contact’s email address.`, `Enter an email address such as name@example.com.`, `<entry> is not an email address. Fix it or remove it.`, `Enter a subject.`, `Describe what the customer needs.`
- **Attachments:** `Attach files`; the list is named `Attachments`.
- **Failure:** title `The ticket wasn't created.`, the page's message, `Try again`.
- **Success:** `Ticket #4840 was created.`, the subject, `Open ticket`.
- **Commit:** `Cancel`, `Save and add another`, `Save`. The discard dialog uses the built-in `useLeaveGuard` labels.
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- Landmarks: the creation header, then `main` holding a `form` named by the `Create ticket` h1; the bands are h2s (Requester, Request, Assignment).
- Focus: on load the Requester search (not on a touch screen, where it would open the on-screen keyboard), with its list closed until the agent types or presses Arrow Down (the first invalid field instead when the form opens with messages); Tab runs header, then the fields in band order, then Cancel, Save and add another, Save. A create press with gaps moves focus to the first invalid field; after Save and add another, focus returns to Requester. Add new contact focuses Contact name; Search contacts focuses the search.
- Each control takes its row title as `aria-label`, its error through `aria-describedby`, and `aria-invalid` once a create press finds a problem; the required rows carry the required mark and `aria-required`.
- Keyboard: ⌘ Enter (Ctrl Enter) creates from anywhere in the form, Escape cancels; the editor's own shortcuts are Ctrl/⌘ B, I and K.
- Announcements: the failure `Alert` is re-mounted after each attempt; the success toast is announced by the app's toast region; presence is spoken in the avatar's name, never the dot alone.
- Names and addresses keep their own direction (`dir="auto"`) on a right-to-left page; the rows stack below the row's container width, so the form reflows at 320 px.

## States

- Default: every field empty, the contacts, groups, agents and tags you pass in the pickers, focus on Requester. With none of them the form still works: Add new contact names the requester, and Group and Assignee stay empty.
- ValidationErrors: `defaultSubmitted` with only a Subject and a CC entry that is not an address; Requester, Description and CC show their messages.
- ContactError: `defaultSubmitted` on a new contact whose email has no domain ending; Contact email, Subject and Description show their messages.
- Submitting: `submitting` on a filled ticket; Save spins and the form locks.
- SubmitError: `error` on a filled ticket; the danger Alert with Try again, every value kept.
- Success: `created` after Save and add another; the success toast with Open ticket and an empty form.
- Loading: `loading`; skeleton bands and disabled create buttons.

## Related

- `create/create-page`: the house create page this one follows.
- `view/view-ticket-inbox`: the queue whose Create ticket opens this page.
- `state/state-form-validation`: every submit outcome of a create form.
- `create/create-drawer`: a create inside a resource, kept beside its list.

## Variants

- `Default` — primary (the files below)
- `ValidationErrors` — Use after Save is pressed with gaps: each field says what it needs and the first one takes focus.
- `ContactError` — Use when the customer is new and the typed email address is not valid.
- `Submitting` — Use while the create request is in flight: pass `submitting`.
- `SubmitError` — Use when the request failed: pass `error`; every value stays and Try again sends it again.
- `Success` — Use after Save and add another: pass `created` and the form clears for the next ticket.
- `Loading` — Use while the contacts, groups and agents load: pass `loading`.

Each variant is the same screen in another state: `get_block("create/create-ticket", { variant })`, or the file under `blocks/create/create-ticket/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add create/create-ticket`, or read every file on [create-ticket/code.md](create-ticket/code.md).

- `blocks/create/create-ticket/create-ticket.vue` (`Default`)
- `blocks/create/create-ticket/sample.ts`
- `blocks/create/create-ticket/lib/ticket-form.ts`
- `blocks/create/create-ticket/lib/ticket-copy.ts`
- `blocks/create/create-ticket/parts/ticket-creation-header.vue`
- `blocks/create/create-ticket/parts/ticket-requester-band.vue`
- `blocks/create/create-ticket/parts/ticket-requester-field.vue`
- `blocks/create/create-ticket/parts/ticket-person-option.vue`
- `blocks/create/create-ticket/parts/ticket-request-band.vue`
- `blocks/create/create-ticket/parts/ticket-description-field.vue`
- `blocks/create/create-ticket/parts/ticket-assignment-band.vue`
- `blocks/create/create-ticket/parts/ticket-loading-bands.vue`
- `blocks/create/create-ticket/parts/ticket-save-actions.vue`
- `blocks/create/create-ticket/parts/ticket-discard-dialog.vue`
