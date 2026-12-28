# AccountOnboardingForm (`account/account-onboarding-form`)

> The full-page screen where a new account creates its organization, in three steps: names and mark, plan, and how the platform will be used, beside a wireframe of the app it opens. Use it once, right after sign-up; to change the plan of an existing account use `account/account-change-plan-drawer`.

- Surface: app
- Source: `blocks/account/account-onboarding-form/account-onboarding-form.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-onboarding-form")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `janeDoeAvatar`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [ColorSwatchPicker](../../components/color-swatch-picker.md), `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PaymentBrand](../../components/payment-brand.md), [PaymentCardForm](../../components/payment-card-form.md), [PlanFeatureList](../../components/plan-feature-list.md), [Progress](../../components/progress.md), [RadioGroup](../../components/radio-group.md), [Select](../../components/select.md), [Separator](../../components/separator.md), [Switch](../../components/switch.md), [Tag](../../components/tag.md), [ToggleGroup](../../components/toggle-group.md), `use-content-height`, `use-enter-from`, `use-entry-focus`, `use-shortcuts`, `utils/focus-invalid`
- Skills: `azion-ui-form`, `azion-ui-errors`, `azion-ui-microcopy`

## Asked as

onboarding; onboarding form; signup onboarding; create organization; organization setup; choose plan step; multi-step onboarding; onboarding wizard; welcome flow; first access setup; cadastro da organização; criar organização; onboarding da conta; onboarding stepper; card entry at sign-up; onboarding progress bar

The `/signup/onboarding` screen, frame included. A new user has an account but no organization yet, and needs to create one with as few questions as possible: one step at a time in a card (organization, plan, profile), with a live wireframe beside it from `lg` showing the app the organization will open into, named and colored by what they type. It is a full page with its own focused header: the app routes it outside `ConsoleLayout`, never into the layout's default slot.

## When to use

- The first run after sign-up, before the user has an organization.
- Any short, linear setup of two to four steps that must finish before the product is usable.

## When not to use

- Signing in or creating the account itself: use `auth/auth-sign-in`.
- Creating a resource inside the console: use `create/create-wizard`.
- Changing an existing plan: use `account/account-change-plan-drawer`.

## Building blocks

- A. Bar — `AppHeader` (required)
- B. Brand — `Brand` (required)
- C. Actions — `Button` (required)
- D. Step card — `Card` (required)
- E. Progress — `Progress` (required)
- F. Fields — `Field` (required)
- G. Text inputs — `Input` (required)
- H. Group label — `Field.Legend` (required)
- I. Mark picker — `ColorSwatchPicker` (required)
- J. Mark — `Avatar` (required)
- K. Picker hint — `FieldDescription`, `FieldError` (required)
- L. Plan step — `Tag`, `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter`, `PlanFeatureList`, `ToggleGroup`, `Select`, `Checkbox`, `PaymentBrand`, `PaymentCardForm`, `Separator`, `Link` (required)
- M. Work step — `Switch`, `Alert` (required)

What each part takes: [account-onboarding-form/api.md](account-onboarding-form/api.md#building-blocks).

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

## Do

- Validate on Continue, not on every keystroke; required fields show the Required marker from the start and turn `invalid` only after a failed Continue.
- Explain the step under its heading before the fields (what an organization is, that it is created once).
- Keep every value when the user goes Back; the three steps share one component state.
- Hide the wireframe below `lg`; it is decoration (`aria-hidden`).

## Don't

- Don't toast on this screen; a server failure creating the organization lands in one `Alert` in the card, as on the auth screens.
- Don't ask for anything the console can ask later.
- Don't swap the bar for a stepper rail: three short steps read as one task, and the bar with `Step 1 of 3` says how far along it is.

## Copy

- **Translate or reword through `labels`:** every string lives in `onboarding-form-copy.ts`; pass `labels` with any key (`{ createOrganization: 'Criar organização' }`) to replace it.
- **Step line:** `Step 1 of 3`. **Heading:** the task: `Create your organization`.
- **Field descriptions:** why it is asked: `How the app will greet you.`, `Usually your company. Everyone you invite will see it.`
- **Required:** `This field is required.`
- **Final action:** names what is created: `Create organization`.

## Accessibility

- The step heading is the page `h1`; it labels the `form` and takes focus on every step change, so the new step is read out.
- The `Progress` bar is named `Step 1 of 3` and its value follows the step.
- Enter in a field submits the form, the same as Continue.
- A Continue or Create organization that cannot advance (a required field empty, no plan picked, a question unanswered) moves focus to the first invalid field and scrolls it into view; when the missing answer is on another step, that step opens first.
- The fields sit in a `fieldset` with a hidden legend.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the upgrade drawer from any field, the same as Upgrade; Upgrade carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Organization: step 1 of 3 (`step` is `0`, the default), name fields and the organization mark.
- Plan: step 2 of 3 (`step` is `1`), the plans as rows; Free selects directly, Pro or Enterprise opens the upgrade drawer and selects only once Upgrade is pressed. The drawer is the Checkout of `account/account-change-plan-drawer` (What's included as a `PlanFeatureList`, the charge, the payment method and the billing address); keep its fields and copy identical to that block rather than diverging.
- Profile: step 3 of 3 (`step` is `2`), the usage and role questions, the onboarding-session switch and Create organization, which emits `submit` and locks the step while `loading` is set, then answers in one `Alert` in the card: `Organization created.` when `loading` turns off with no `error`, or the `error` message (`The organization wasn't created. Check your connection, then retry. Your answers are kept.`) with Try again.
- Creating: the create request runs (`loading`) on step 3; the questions, Back and Cancel setup lock and Create organization spins.
- Error: the create request failed (`error`) on step 3; the danger `Alert` with the reason and Try again, with the answers kept.

## Related

- `top-bar/top-bar-auth`: the bar this screen renders.
- `auth/auth-sign-in`: the screen before it.
- `account/account-change-plan-drawer`: the upgrade drawer the Plan step opens.
- `dashboard/dashboard-home`: the screen after Create organization: Home, whose first-access screen carries the coding agent setup card (`AgentSetupCard`).
- `state/state-first-use`: what the new organization lands on.

## Steps

- organization
- plan
- profile

## Variants

- `Organization` — primary (the files below)
- `Plan` — Use to open on step 2 of 3: the plans as rows. A free plan selects at once; a paid one opens the upgrade drawer and selects only after Upgrade.
- `Profile` — Use to open on step 3 of 3: the usage and role questions, the onboarding session switch and Create organization.
- `Creating` — Use while the create request runs: the last step and Cancel setup lock and Create organization spins.
- `Error` — Use when the organization was not created: a danger alert with the reason and Try again over the last step, with every answer kept.

Each variant is the same screen in another state: `get_block("account/account-onboarding-form", { variant })`, or the file under `blocks/account/account-onboarding-form/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-onboarding-form`, or read every file on [account-onboarding-form/code.md](account-onboarding-form/code.md).

- `blocks/account/account-onboarding-form/account-onboarding-form.vue` (`Organization`)
- `blocks/account/account-onboarding-form/sample.ts`
- `blocks/account/account-onboarding-form/onboarding-form-copy.ts`
- `blocks/account/account-onboarding-form/address-options-copy.ts`
- `blocks/account/account-onboarding-form/onboarding-form-data.ts`
- `blocks/account/account-onboarding-form/parts/onboarding-header.vue`
- `blocks/account/account-onboarding-form/parts/organization-preview.vue`
- `blocks/account/account-onboarding-form/parts/organization-step.vue`
- `blocks/account/account-onboarding-form/parts/plan-step.vue`
- `blocks/account/account-onboarding-form/parts/profile-step.vue`
- `blocks/account/account-onboarding-form/parts/upgrade-address-card.vue`
- `blocks/account/account-onboarding-form/parts/upgrade-charge-card.vue`
- `blocks/account/account-onboarding-form/parts/upgrade-drawer.vue`
- `blocks/account/account-onboarding-form/parts/upgrade-payment-card.vue`
- `blocks/account/account-onboarding-form/composables/use-create-outcome.ts`
- `blocks/account/account-onboarding-form/composables/use-upgrade-draft.ts`
