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

### A. Bar — `AppHeader` (required)

The signed-out bar (`top-bar/top-bar-auth`): at the start an `outline` `small` `IconButton` with `az-chevron-left`, named `Cancel setup`, then the brand; Documentation at the end. Cancel setup clears the answers, returns to step 1 and emits `cancel`, so the app routes away (locked while the create request is in flight).

### B. Brand — `Brand` (required)

In the bar, inside `AppHeader.Brand` linked home through its `href` with `aria-label="Azion home"`.

### C. Actions — `Button` (required)

Documentation in the bar. The step's actions sit at the bottom of the card: Back (`outline`) from step 2 on, and Continue (`primary`, filling the rest of the row, the form's submit button), which becomes `Create organization` on the last step.

### D. Step card — `Card` (required)

Flush card capped at `--container-xl`. Its height eases to the next step's height when the step changes (`useContentHeight` from `@aziontech/ui/use-content-height`, the same as `auth/auth-sign-in`; instant under reduced motion), and the step's content slides in from the end edge on Continue and from the start edge on Back (`content-enter-from-end` / `content-enter-from-start` picked by `useEnterFrom`, flipped in right-to-left; still on first paint).

### E. Progress — `Progress` (required)

A `small` flat bar across the top edge of the card, `value` the open step (1 to 3) on `max` 3, named `Step 1 of 3`. Under it, inside a `form` labelled by the heading: the `Step 1 of 3` line (`text-label-sm`, muted), the step heading (`h1`, `text-heading-sm`) and its description (`text-body-sm`, muted), then the step's fields and the footer. The steps are Create your organization, Select your plan, Tell us about your work (`onboardingSteps` in `onboarding-form-data.ts`). Continue is gated on the open step: while a required answer is missing it shows why and moves focus to the first invalid field.

### F. Fields — `Field` (required)

Full name and organization name, each with `Field.Label` and `Field.Description`. Each `Field` is `required` from the start, so the label shows the Required marker; on submit, an empty value sets `invalid` and the description becomes `This field is required.`

### G. Text inputs — `Input` (required)

Large; full name with `autocomplete="name"`.

### H. Group label — `Field.Legend` (required)

`Organization mark`, the `type="label"` legend of the `fieldset` that holds the mark and its swatches.

### I. Mark picker — `ColorSwatchPicker` (required)

Seven color swatches, `aria-label="Organization mark"`, the same picker as the Accent color of `settings/settings-general`. Each color in `accents` carries its swatch `color` (a `-mark` or chart token, bright on both themes) and the three marble `colors`.

### J. Mark — `Avatar` (required)

Square avatars: `pattern="marble"` seeded by the organization name in the selected color's `colors`, `large`, beside the swatches from `sm` up (decorative, `aria-hidden`; below `sm` the row holds only the swatches, so all seven fit on one line), the same marble in the selected colors for the organization in the wireframe, and initials for the workspace. Never hand-build the SVG or pass it as `src`.

### K. Picker hint — `FieldDescription`, `FieldError` (required)

Under the picker: `Generated from the organization's name. Select its color.`

### L. Plan step — `Tag`, `Drawer`, `DrawerContent`, `DrawerTitle`, `PanelHeader`, `PanelBody`, `PanelFooter`, `PlanFeatureList`, `ToggleGroup`, `Select`, `Checkbox`, `PaymentBrand`, `PaymentCardForm`, `Separator`, `Link` (required)

The plans are full-width `RadioGroup` cards (`parts/plan-step.vue`), one per row: what the person is working on and the plan's description at the start, its name `Tag` over its price at the end. Free selects directly; Pro or Enterprise opens the upgrade `Drawer`, the Checkout of `account/account-change-plan-drawer` (What's included as a `PlanFeatureList`, the billing period `ToggleGroup`, the payment method with its `PaymentBrand` and, after Change, a `PaymentCardForm` (card number; expiry and security code; name on card; country) that Update and Upgrade check with its `validate()`, the billing address `Select`s and the `Checkbox` that reuses the account's address, the pricing `Link`s), and selects only once Upgrade is pressed, which also moves on to the last step. Cancel drops what was changed in the drawer and keeps the plan, period, address and card confirmed before.

### M. Work step — `Switch`, `Alert` (required)

The usage and role questions as `RadioGroup` cards, a `Field.Label` choice card around a `Switch` for the onboarding session, and one `Alert` in the card for the create outcome.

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
