# CreateTicket API (`create/create-ticket`)

> The sections of [CreateTicket](../create-ticket.md) this page holds in full: Data.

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
