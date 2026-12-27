# AccountBilling API (`account/account-billing`)

> The sections of [AccountBilling](../account-billing.md) this page holds in full: Data.

## Data

The block takes its records through props and emits every action; it fetches nothing. `BillingProps`, `BillingInvoice`, `BillingPaymentMethod`, `BillingSubscription` and `BillingPaymentInformation` are exported from `account-billing.vue`, and `sample.ts` holds the plan, invoices, cards and payment information the preview passes. The page never imports it: left out, `subscription` shows Choose a plan, `invoices` the empty card, `paymentMethods` the empty table, and `updatedAt` no Updated time. `sample-requests.ts` answers the events in the preview the way your app does.

| Prop | Type | What it does |
| --- | --- | --- |
| `invoices` | `BillingInvoice[]` | The invoices; the filter, the sort and the pages run on them in the browser. `[]` shows No invoices. |
| `paymentMethods` | `BillingPaymentMethod[]` | The cards on file; the one with `default` is charged and named in the plan card. |
| `subscription` | `BillingSubscription \| null` | The plan name, its start date and the next charge's date and amount; `null` shows Choose a plan. |
| `paymentInformation` | `BillingPaymentInformation` | Billing email, auto-renewal, billing address and Tax ID. |
| `updatedAt` | `Date` | When the data was fetched, shown beside Refresh. |
| `defaultQuery` | `PropertyFilterQuery` | The filter the invoices open with. |
| `tab` | `BillingTab` (`v-model:tab`) | The active tab, `plan`, `invoices` or `payment-methods`. |
| `loading` | `boolean` | A request is in flight: skeletons in the plan card and the tables' loading rows. |
| `error` | `ResourceErrorInput` | Why the billing data failed to load, shown in the danger `Alert` with Try again that replaces the tab. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `pending` | `boolean` | A set-default or remove request is in flight; the toast waits for it to finish. |
| `actionError` | `string` | Why the last set-default or remove failed; shown in the error toast with Try again. |
| `saving` | `boolean` | A drawer's save is in flight: its fields lock and its submit spins; the drawer closes when it ends with no `saveError`. |
| `saveError` | `string` | Why the save failed, in a danger `Alert` in the drawer that sent it, which stays open with the entries kept; gone when a drawer opens again. |
| `labels` | `BillingLabels` | Copy that replaces the English defaults, key by key (`billing-copy.ts`). |
| `usage` | `BillingUsageMetric[]` | The counters the plan bills this cycle; empty or left out hides the usage strip. |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh, in the heading or the invoices controls. |
| `retry` | `(event)` | Try again in the error alert. |
| `set-default` | `(event, method)` | Set as default in a card's menu; the app updates `paymentMethods`. |
| `remove` | `(event, method)` | The remove dialog was confirmed; the app drops the card. |
| `change-plan` | `(event)` | Change plan, or Choose a plan with no subscription; open the plan drawer. |
| `view-usage` | `(event)` | View usage on the usage strip; route to the Usage page. |
| `add-payment-method` | `(event, card)` | Add payment method in its drawer, with a valid `BillingCardValues`; save the card. |
| `update-payment-information` | `(event, values)` | Save changes in Update payment information, with the `BillingPaymentInformation`. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useBilling, useBillingWrites, useCardActions } from '@/api'
  import AccountBilling from './account-billing.vue'
  import AccountChangePlanDrawer from './account-change-plan-drawer.vue'

  const router = useRouter()
  const planOpen = ref(false)

  const { data, pending, error, refresh } = useBilling()
  const { saving, saveError, addCard, savePaymentInformation } = useBillingWrites()
  const { changing, changeError, setDefaultCard, removeCard } = useCardActions()
  const loadError =
    'Your billing data could not be loaded. Nothing was charged or changed; try again.'
</script>

<template>
  <AccountBilling
    :invoices="data?.invoices ?? []"
    :payment-methods="data?.paymentMethods ?? []"
    :subscription="data?.subscription"
    :payment-information="data?.paymentInformation"
    :updated-at="data?.fetchedAt"
    :loading="pending"
    :pending="changing"
    :action-error="changeError"
    :error="error ? loadError : ''"
    :saving="saving"
    :save-error="saveError"
    @refresh="refresh"
    @retry="refresh"
    @set-default="(_event, method) => setDefaultCard(method.id)"
    @remove="(_event, method) => removeCard(method.id)"
    @change-plan="planOpen = true"
    @view-usage="router.push('/account/usage')"
    @add-payment-method="(_event, card) => addCard(card)"
    @update-payment-information="(_event, values) => savePaymentInformation(values)"
  />
  <AccountChangePlanDrawer
    v-model:open="planOpen"
    :show-trigger="false"
  />
</template>
```

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither.
