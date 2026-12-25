# AccountChangePlanDrawer API (`account/account-change-plan-drawer`)

> The sections of [AccountChangePlanDrawer](../account-change-plan-drawer.md) this page holds in full: Data.

## Data

The block takes its plans and prices through props and emits the upgrade; it fetches nothing and charges nothing. `ChangePlanDrawerProps`, `ChangePlanDrawerPlan`, `ChangePlanDrawerCharges`, `ChangePlanDrawerAddress`, `ChangePlanDrawerCard` (the `PaymentCardFormValue` of `@aziontech/ui/payment-card-form`: number and code in digits, expiry as MM/YY, country as an ISO code) and `ChangePlanDrawerUpgrade` are exported from `account-change-plan-drawer.vue`, and `sample.ts` holds the sample tiers, the Pro allowance, the charges, the account address and the card on file the block renders when a prop is left out.

| Prop | Type | What it does |
| --- | --- | --- |
| `plans` | `ChangePlanDrawerPlan[]` | The tiers in the plan drawer, each with its price per billing period, its features and what its button does. |
| `upgradeFeatures` | `ChangePlanDrawerFeature[]` | What's included in the upgrade drawer. |
| `charges` | `Record<ChangePlanDrawerPeriod, ChangePlanDrawerCharges>` | The Summary rows, the Total and Due today per billing period. |
| `accountAddress` | `ChangePlanDrawerAddress` | The account address the billing address starts from. |
| `cardLast4` | `string` | The last four digits of the card on file. |
| `cardBrand` | `PaymentBrandId` | The brand of the card on file (`visa` by default), as the plate before its digits. |
| `open` | `boolean` (`v-model:open`) | The plan drawer. |
| `upgradeOpen` | `boolean` (`v-model:upgrade-open`) | The upgrade drawer. |
| `terms` | `boolean` | The checkout step: the charge card adds Due today and Upgrade requires the terms checkbox. |
| `loading` | `boolean` | The upgrade request is in flight; when it ends with no `error` and no `declined`, both drawers close and the success toast shows. |
| `declined` | `boolean` | The issuer declined the card: the danger alert over the card form, with focus on the card number. |
| `showTrigger` | `boolean` | Renders the Change plan button (`true` by default); `false` when the app opens the drawer from its own control through `v-model:open`, or pass the `#trigger` slot, whose `open()` opens the plan drawer. |
| `error` | `string` | Why the upgrade failed, in an error toast with Try again; the drawer stays open with the entries kept. |

| Event | Payload | When |
| --- | --- | --- |
| `plan-select` | `(event, plan)` | A plan card's action; Continue with Pro also opens the upgrade drawer. |
| `upgrade` | `(event, values)` | Upgrade passed validation: `{ period, card, address }`, `card` is the new card, typed or kept with Update, and `null` for the card on file. Try again in the error toast sends it again. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import AccountChangePlanDrawer, {
    type ChangePlanDrawerUpgrade
  } from './account-change-plan-drawer.vue'

  const { data } = usePlans()
  const { pending, declined, error, execute } = useUpgrade()
  const upgrade = (event: Event, values: ChangePlanDrawerUpgrade) => execute(values)
</script>

<template>
  <AccountChangePlanDrawer
    :plans="data?.plans"
    :upgrade-features="data?.proFeatures"
    :charges="data?.charges"
    :account-address="data?.address"
    :card-last4="data?.cardLast4"
    :card-brand="data?.cardBrand"
    :loading="pending"
    :declined="declined"
    :error="error ? 'The payment service did not answer. Your entries are kept.' : ''"
    @upgrade="upgrade"
  />
</template>
```

Then delete `sample.ts` and its import.
