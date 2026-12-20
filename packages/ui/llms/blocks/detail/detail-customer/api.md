# DetailCustomer API (`detail/detail-customer`)

> The sections of [DetailCustomer](../detail-customer.md) this page holds in full: Data.

## Data

The block takes the customer and their history through props, owns the open tab and the note draft as models, and emits its actions; it fetches nothing. `DetailCustomerCustomer`, `DetailCustomerSatisfaction`, `DetailCustomerTicket`, `DetailCustomerEvent`, `DetailCustomerNote` and `DetailCustomerProps` are exported from `detail-customer.vue`, and `sample.ts` holds the sample customer the block renders when they are left out.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `customer` | `DetailCustomerCustomer` | Name, email, phone, time zone, language, organization and its link, tags, customer since, photo. |
| `satisfaction` | `DetailCustomerSatisfaction` | The average score and how many surveys were answered. |
| `tickets` | `DetailCustomerTicket[]` | The customer's tickets, open ones first; `[]` shows the empty state. |
| `activity` | `DetailCustomerEvent[]` | Account events, newest first; grouped by day on screen. |
| `notes` | `DetailCustomerNote[]` | Internal notes, oldest first. |
| `now` | `string \| number \| Date` | A fixed reference time; leave it out in an app so the countdowns read the real clock. |
| `loading` | `boolean` | Skeletons in place of the data; the sample never shows. |
| `error` | `string` | Why the load failed, shown in the Alert with Try again. |
| `saving` | `boolean` | A note is being saved; Add note shows its loading state. |
| `editDisabledReason` | `string` | Why editing the customer is unavailable; set, Edit stays focusable, disabled, with this text as its reason. |
| `mergeDisabledReason` | `string` | Why merging is unavailable; set, Merge in More actions is disabled with this text as its reason. |
| `deleteDisabledReason` | `string` | Why deleting is unavailable; set, Delete in More actions is disabled with this text as its reason. |
| `v-model:tab` | `'tickets' \| 'activity' \| 'notes'` | The open tab, Tickets by default; bind it to the route to deep-link a tab. |
| `v-model:draft` | `string` | The note being written; clear it after the note is saved. |

| Event | Payload | When |
| --- | --- | --- |
| `open-ticket` | `(event, ticket)` | A ticket subject is activated; prevent the default and route to the ticket in a single-page app. |
| `new-ticket` | `(event)` | New ticket, in the heading or the empty state; open the create flow for this customer. |
| `edit` | `(event)` | Edit; open the customer's edit page. |
| `customer-action` | `(event, value)` | A More actions item: `merge`, `export` or `delete`. Confirm `delete` with an `AlertDialog`. |
| `add-note` | `(event, text)` | Add note (or `⌘ Enter` in the field) with a non-empty field; save it, append it to `notes` and clear the draft. |
| `retry` | `(event)` | Try again in the error state; load the customer again. |

To go live, render the block from a page that owns the requests and the route:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

  import DetailCustomer, { type DetailCustomerTicket } from './detail-customer.vue'

  const route = useRoute()
  const router = useRouter()
  const { customer, satisfaction, tickets, activity, notes, loading, error, reload } = useCustomer(
    route.params.customerId
  )
  const draft = ref('')
  const saving = ref(false)
  const openTicket = (event: MouseEvent, ticket: DetailCustomerTicket) => {
    event.preventDefault()
    router.push(`/tickets/${ticket.id}`)
  }
  const addNote = async (_event: MouseEvent, text: string) => {
    saving.value = true
    await saveNote(route.params.customerId, text)
    saving.value = false
    draft.value = ''
  }
</script>

<template>
  <DetailCustomer
    v-model:draft="draft"
    :customer="customer"
    :satisfaction="satisfaction"
    :tickets="tickets"
    :activity="activity"
    :notes="notes"
    :loading="loading"
    :error="error"
    :saving="saving"
    @open-ticket="openTicket"
    @add-note="addNote"
    @retry="reload"
  />
</template>
```

Then delete `sample.ts`, its import, and `parts/customer-clock.vue` if the app never passes `now`.
