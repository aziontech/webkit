# AccountOnboardingForm API (`account/account-onboarding-form`)

> The sections of [AccountOnboardingForm](../account-onboarding-form.md) this page holds in full: Data.

## Data

The block takes the signed-in account, the plans and the create request's state through props and emits the answers; it fetches nothing and fakes no request. `OnboardingFormValues`, `OnboardingFormPlan`, `OnboardingFormAccount` and `OnboardingFormProps` are exported from `account-onboarding-form.vue`, and `sample.ts` holds the account and plans the preview passes. The page never imports it: with no `plans` the plan step says so, and with no `account` the upgrade asks for a card and an address. The form keeps its own draft across the three steps.

| Prop | Type | What it does |
| --- | --- | --- |
| `account` | `OnboardingFormAccount` | The signed-in account: its email in the wireframe, the address the upgrade drawer reuses and the card on file (`cardLast4`, and `cardBrand` when it is not a Visa). With `cardLast4` empty the upgrade says No card on file and opens the card form before it confirms. |
| `plans` | `OnboardingFormPlan[]` | The plan rows. A plan with `charge` opens the upgrade drawer (its `features` and charge per period); one without selects directly. Left out, the step shows No plans to choose from. |
| `defaultValues` | `OnboardingFormDraft` | Answers the form opens with (a draft restored from storage). |
| `step` | `number` | The open step, `0` to `2` (`v-model:step` to own it, for a route per step). |
| `loading` | `boolean` | The create request is in flight: the last step locks and Create organization spins. When it turns off with no `error`, `Organization created.` shows. |
| `error` | `string` | Why the organization was not created, shown in the danger `Alert` with Try again; the answers are kept. |
| `autofocus` | `boolean` | Focus the open step's first field when the screen mounts; turn off when the form is embedded in a longer page. |
| `labels` | `OnboardingFormLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Create organization (or Try again in the alert) with every step answered; a missing answer opens its step instead. `values` is every answer: `billingPeriod`, `billingAddress` and `card` come from the last confirmed upgrade, and `card` is the new card typed there or `null` for the card on file. |
| `update:step` | `(step)` | The open step changed. |
| `cancel` | `(event)` | Cancel setup in the bar; the answers are cleared and the form is back on step 1. |

To go live, render the block from a route that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { createOrganization, useAccount, usePlans } from '@/api'
  import AccountOnboardingForm, { type OnboardingFormValues } from './account-onboarding-form.vue'

  const { data: account } = useAccount()
  const { data: plans } = usePlans()
  const creating = ref(false)
  const createError = ref('')

  const create = async (_event: Event, values: OnboardingFormValues) => {
    creating.value = true
    createError.value = ''
    try {
      await createOrganization(values)
    } catch {
      createError.value =
        "The organization wasn't created. Check your connection, then retry. Your answers are kept."
    } finally {
      creating.value = false
    }
  }
</script>

<template>
  <AccountOnboardingForm
    v-if="account && plans"
    :account="account"
    :plans="plans"
    :loading="creating"
    :error="createError"
    @submit="create"
  />
</template>
```

Then delete `sample.ts`; the page never imports it.
