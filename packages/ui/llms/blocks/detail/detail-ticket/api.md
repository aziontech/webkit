# DetailTicket API (`detail/detail-ticket`)

> The sections of [DetailTicket](../detail-ticket.md) this page holds in full: Data.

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
