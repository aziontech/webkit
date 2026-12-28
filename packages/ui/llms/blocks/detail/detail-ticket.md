# DetailTicket (`detail/detail-ticket`)

> The page where a support agent works one ticket: read the conversation, answer or leave a note, set its status, priority and assignee, and see who asked. Use it for any case where a person and a team trade messages; for the queue that opens it use `view/view-ticket-inbox`.

- Surface: app
- Source: `blocks/detail/detail-ticket/detail-ticket.vue` in `@aziontech/ui`
- MCP: `get_block("detail/detail-ticket")`
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- Components: [Alert](../../components/alert.md), `janeDoeAvatar`, `johnSmithAvatar`, `alexMorganAvatar`, `priyaPatelAvatar`, `samLeeAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfigProvider](../../components/config-provider.md), [Countdown](../../components/countdown.md), `DropdownMenuGroup`, `DropdownMenuItem`, `DropdownMenuRoot`, `DropdownMenuTrigger`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [FileDropzone](../../components/file-dropzone.md), [FileTokenGroup](../../components/file-token-group.md), [IconButton](../../components/icon-button.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), [MarkdownEditor](../../components/markdown-editor.md), [MessageThread](../../components/message-thread.md), `MessageThreadItem`, [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), [PriorityTag](../../components/priority-tag.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [SplitButton](../../components/split-button.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), [Timeline](../../components/timeline.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-file-picker`, `use-shortcuts`
- Skills: `azion-ui-layout`, `azion-ui-form`, `azion-ui-states`, `azion-ui-microcopy`, `azion-ui-errors`

## Asked as

ticket detail; ticket view; support ticket; help desk ticket; agent workspace; support conversation; reply to customer; internal note; canned responses; saved replies; ticket properties; sla countdown; collision detection; requester card; detalhe do chamado; detalhe do ticket; conversa de suporte; responder ao solicitante; nota interna; respostas prontas; propriedades do chamado; espaço de trabalho do agente

The support agent's view of one ticket. An agent reads the conversation with the customer, answers it or leaves a note for the team, sets the ticket's status, priority, group, assignee and tags, and checks who asked and what happened so far. It follows the Zendesk Agent Workspace, the Freshdesk ticket page and the Help Scout conversation, on the house detail page. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header with the breadcrumb and the `main`.

## When to use

- The page an agent opens from a ticket queue to work one ticket: reply, note, triage and close.
- Any case page where a person and a team trade messages under a deadline (an abuse report, a refund request, a partner escalation).

## When not to use

- The queue of tickets: use `view/view-ticket-inbox`, which opens this page.
- A chat with an AI assistant: use `ai/ai-chat`.
- A resource's overview with tabs and a summary card: use `detail/detail-resource`.
- A log of who did what across the account: use `account/account-activity-history`.

## Building blocks

- A. Page heading — `ConfigProvider`, `PageHeader`, `StatusIndicator`, `PriorityTag`, `Countdown`, `Skeleton` (required)
- B. Header actions — `Avatar`, `Button`, `DropdownMenuRoot`, `DropdownMenuTrigger`, `DropdownMenuGroup`, `DropdownMenuItem`, `IconButton` (required)
- C. Conversation — `Subheader`, `MessageThread`, `MessageThreadItem`, `FileTokenGroup` (required)
- D. Composer — `ToggleGroup`, `Field`, `MultiSelect`, `Alert`, `MarkdownEditor`, `FileDropzone`, `Button` (required)
- E. Composer footer — `FileTokenGroup`, `Tooltip`, `IconButton`, `DropdownMenuRoot`, `DropdownMenuTrigger`, `DropdownMenuItem`, `Button`, `SplitButton` (required)
- F. Properties — `Card`, `Field`, `Select`, `Avatar`, `MultiSelect`, `Skeleton` (required)
- G. Requester — `Card`, `Avatar`, `Button`, `Skeleton` (required)
- H. Activity — `Card`, `Timeline` (required)
- I. Load failure — `Alert` (conditional)
- J. Not found — `EmptyState` (conditional)

What each part takes: [detail-ticket/api.md](detail-ticket/api.md#building-blocks).

## Data

The block takes its records through props and emits every action; it fetches, sends and saves nothing. `DetailTicketTicket`, `DetailTicketMessage`, `DetailTicketRequester`, `DetailTicketActivity`, `DetailTicketAgent`, `DetailTicketResponse`, `DetailTicketDraft`, `DetailTicketSendPayload`, `DetailTicketPropertyChange` and `DetailTicketProps` are exported from `detail-ticket.vue`. `sample.ts` holds the ticket, conversation, requester, activity, agents, viewer, saved replies, groups, tags and clock `variants/preview.vue` passes; the block never reads it. `lib/ticket-fields.ts` holds the statuses, types, status colours and priorities.

| Prop | Type | What it does |
| --- | --- | --- |
| `ticket` | `DetailTicketTicket` | The ticket: subject, status, priority, type, group, assignee, tags, next SLA; left out, Ticket not found. |
| `messages` | `DetailTicketMessage[]` | The conversation, oldest first: replies, notes and events. |
| `requester` | `DetailTicketRequester` | The customer who asked; left out, no Requester card. |
| `activity` | `DetailTicketActivity[]` | The ticket's history, newest first, each with its day label. |
| `agents` | `DetailTicketAgent[]` | The agents to assign, mention and copy, with presence. |
| `viewers` | `DetailTicketAgent[]` | The other agents who have the ticket open now; `[]` hides the indicator. |
| `responses` | `DetailTicketResponse[]` | The saved replies Insert response offers. |
| `groups` | `string[]` | The groups the ticket can move to. |
| `tagOptions` | `string[]` | The tags the Tags field offers. |
| `draft` | `DetailTicketDraft` | The composer's mode, Cc, text and files, two-way with `v-model:draft`. |
| `now` | `Date` | A fixed clock for a test or a server render. Leave it out in the app. |
| `loading` | `boolean` | The ticket is loading. |
| `error` | `string` | Why the ticket did not load, shown in the danger `Alert` with Try again. |
| `sending` | `boolean` | The draft is being sent; the composer is busy. |
| `sendError` | `string` | Why the last send failed, shown in the composer with Try again; the draft is kept. |
| `labels` | `DetailTicketLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `send` | `(event, { mode, cc, body, files, status })` | Send, a Send and set item (`status` Pending or Solved), Add note, or Try again after a failed send. |
| `property-change` | `({ field, value })` | A property changed; `value` is a list for tags and empty for Unassigned. |
| `open-customer` | `(event, requester)` | View customer profile; call `event.preventDefault()` to route it yourself. |
| `merge` | `(event, ticket)` | Merge. |
| `ticket-action` | `(event, action)` | A More menu action: `copy-link`, `print`, `spam` or `delete`. |
| `reopen` | `(event, ticket)` | Reopen on a solved ticket. |
| `retry` | `(event)` | Try again in the load error alert. |
| `update:draft` | `(draft)` | The agent changed the draft. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { useTicket, useTicketReply } from '@/api'
  import DetailTicket from './detail-ticket.vue'

  const {
    ticket,
    messages,
    requester,
    activity,
    agents,
    viewers,
    groups,
    tagOptions,
    responses,
    pending,
    error,
    refresh
  } = useTicket()
  const { draft, sending, sendError, send } = useTicketReply()
  const loadError = 'The ticket could not be loaded. Nothing was changed; try again.'
</script>

<template>
  <DetailTicket
    v-model:draft="draft"
    :ticket="ticket"
    :messages="messages ?? []"
    :requester="requester"
    :activity="activity ?? []"
    :agents="agents ?? []"
    :viewers="viewers ?? []"
    :groups="groups ?? []"
    :tag-options="tagOptions ?? []"
    :responses="responses ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    :sending="sending"
    :send-error="sendError"
    @send="(_event, payload) => send(payload)"
    @retry="refresh"
  />
</template>
```

After a send succeeds, clear the draft, append the message and confirm in a toast; after a failure, keep the draft and set `sendError`. Then delete `sample.ts` and `variants/`; nothing else imports the sample.

## Do

- Keep the draft when a send fails, and say that it is kept.
- Say in words that a note is internal, not only with the warning colour.
- Pause the SLA countdown while the ticket waits on the customer, and hide it once the ticket is solved.
- Save a property change as soon as it is made and confirm a failure in a toast from the app.
- Ask before Delete ticket and Mark as spam: open a danger confirm dialog from the `ticket-action` handler.

## Don't

- Don't send a reply and a note from one button: the mode decides who reads it.
- Don't let the composer accept text on a solved ticket: reopen it first.
- Don't hide the earlier messages of a short thread; collapse only past eight items.
- Don't show presence by colour alone: the assignee's avatar says it in its name, and each assignee option says it in words.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/ticket-copy.ts`; pass `labels` with any key (`{ merge: 'Mesclar' }`) to replace it.
- **Title:** the ticket's subject; `Ticket` while it loads. **Number:** `#4812`.
- **Statuses:** `New`, `Open`, `Pending`, `On hold`, `Solved`. **SLA:** `Next reply`.
- **Viewers:** `Sam Lee is viewing`, `Sam Lee and 1 other are viewing`. **Actions:** `Merge`, `More ticket actions`, `Copy link`, `Print`, `Mark as spam`, `Delete ticket`.
- **Composer:** `Reply`, `Internal note`, `To:`, `Cc`, `Add people to copy`, `Only your team can see internal notes.`, `Write a reply`, `Write a note for your team, @ to mention`, `Attach files`, `Drop files to attach them`, `Insert response`, `Send`, `Send and set Pending`, `Send and set Solved`, `Add note`, `Write the note first.`
- **Send failure:** `The reply was not sent. Your draft is kept; try again.` with `Try again`. **Solved:** `This ticket is solved. Reopen it to reply to the customer or add a note.` with `Reopen`.
- **Side column:** `Properties`, `Status`, `Priority`, `Type`, `Group`, `Assignee`, `Unassigned`, `Tags`, `Add tags`; `Requester`, `4 other tickets`, `View customer profile`; `Activity`.
- **Load failure:** `The ticket could not be loaded. Nothing was changed; try again.` with `Try again`.
- The components own `Show 5 earlier messages`, `Internal note` on a note, `Paused`, `Due in` and `Overdue by`; do not retype them. Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- No `main` or landmark of its own: `ConsoleLayout` owns them. Headings: the subject is the only h1; Conversation, the composer (Reply or Internal note, hidden), Properties, Requester and Activity are h2. The side column is an `aside` named Ticket details.
- Focus order: Merge and More in the header, the thread (Show earlier messages, the quoted-text toggles), the composer (Message type, Cc, the editor and its toolbar, Attach files, Insert response, Send and its menu), then Properties, View customer profile and the activity.
- Keyboard: `⌘ Enter` in the composer is the primary action (Send, or Add note), registered with `useShortcuts` so it is listed under `?` and turns off with the shortcuts switch.
- Announcements: the viewing line is a polite status; Send and Add note announce their busy state; a failed send is the `Alert`; a successful send comes from the app's toast. Switching to Internal note renames the composer and describes the editor with the lock line.
- Presence is part of each avatar's accessible name (`Sam Lee, online`). Priority and status are text, never colour alone.
- Names keep their own direction (`bdi`) and the ticket number and addresses read left to right (`dir="ltr"`) inside a right-to-left page.
- From a tablet width (the page's `@2xl` container) the Properties sit beside the conversation; below it, at 320 px, the side column stacks under the composer, the header actions wrap, the file tokens take their own line and Send stays at the inline end; nothing scrolls sideways.

## States

- Default: ticket #4812, Open and urgent with the Next reply countdown running, Sam Lee viewing, a ten-item thread with five earlier items collapsed, the composer on Reply, the clock fixed by the preview.
- Loading: the ticket is loading (`loading`); skeletons in the header, the thread, the properties, the requester and the activity, and a disabled composer.
- Error: the ticket did not load (`error` is set); a danger Alert with the message and Try again.
- NotFound: no `ticket`, no `loading` and no `error`; the title Ticket with no actions over Ticket not found.
- Sending: a reply is on its way (`sending` with a draft); Send spins and the editor is disabled, so the draft stays in place and cannot change.
- SendError: the reply was not sent (`sendError` with a draft); the Alert with Try again above the kept draft.
- Solved: the ticket is solved (`ticket.status` is Solved); no countdown, and Reopen in place of the composer.
- InternalNote: the composer on Internal note (`draft.mode` is note) with a draft that mentions a teammate; the lock line and Add note.

## Related

- `view/view-ticket-inbox`: the queue that opens this page.
- `detail/detail-resource`: the house detail page for a resource.
- `account/account-activity-history`: the account-wide log of who did what.

## Variants

- `Default` — primary (the files below)
- `Loading` — Use while the ticket loads: pass `loading`. Skeletons hold the page and the composer waits.
- `NotFound` — Use when no ticket has the number: leave `ticket` out, and the page says it was not found.
- `Error` — Use when the ticket could not load: pass the message in `error`, and answer `retry`.
- `Sending` — Use while a reply is on its way: pass `sending`. Send spins and the draft stays in view.
- `SendError` — Use when a send failed: pass the message in `sendError`. The draft stays, with Try again.
- `Solved` — Use for a solved ticket: the countdown is gone and Reopen takes the composer's place.
- `InternalNote` — Use to open the composer on a note for the team: pass a draft whose mode is `note`.

Each variant is the same screen in another state: `get_block("detail/detail-ticket", { variant })`, or the file under `blocks/detail/detail-ticket/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add detail/detail-ticket`, or read every file on [detail-ticket/code.md](detail-ticket/code.md).

- `blocks/detail/detail-ticket/detail-ticket.vue` (`Default`)
- `blocks/detail/detail-ticket/sample.ts`
- `blocks/detail/detail-ticket/lib/ticket-fields.ts`
- `blocks/detail/detail-ticket/parts/ticket-header-actions.vue`
- `blocks/detail/detail-ticket/parts/ticket-conversation.vue`
- `blocks/detail/detail-ticket/parts/ticket-message.vue`
- `blocks/detail/detail-ticket/parts/ticket-composer.vue`
- `blocks/detail/detail-ticket/parts/composer-footer.vue`
- `blocks/detail/detail-ticket/parts/ticket-properties.vue`
- `blocks/detail/detail-ticket/parts/ticket-requester.vue`
- `blocks/detail/detail-ticket/parts/ticket-activity.vue`
- `blocks/detail/detail-ticket/lib/ticket-copy.ts`
