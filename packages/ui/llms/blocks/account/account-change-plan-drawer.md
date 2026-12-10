# AccountChangePlanDrawer (`account/account-change-plan-drawer`)

> The Change plan drawer the Billing page opens from its Subscription Plan card: a Monthly or Yearly switch over the Free, Pro and Enterprise plan `Card`s, each headed by its plan name with the price in tabular figures, its feature list and one action (none on the current plan, which carries the Current plan tag), on an account that is on Free. Continue with Pro opens the Upgrade to Pro drawer on top of it, with what is included as a `PlanFeatureList`, and Contact sales closes it. In the upgrade drawer a declined card lands in an `Alert` in the Payment method card with the number invalid, and a payment-service failure raises an error toast with Retry. Built from `Drawer`, `PanelHeader`, `PanelBody`, `ToggleGroup`, `Card`, `Tag`, `PlanFeatureList` and `Button`.

- Surface: app
- Source: `blocks/account/account-change-plan-drawer/account-change-plan-drawer.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-change-plan-drawer")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [Field](../../components/field.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PaymentBrand](../../components/payment-brand.md), [PlanFeatureList](../../components/plan-feature-list.md), [Select](../../components/select.md), [Separator](../../components/separator.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), `use-shortcuts`
- Skills: `azion-ui-navigation`, `azion-ui-microcopy`, `azion-ui-ux-heuristics`, `azion-ui-form`, `azion-ui-errors`

## Asked as

change plan; plan selection; pricing plans drawer; choose plan; switch plan; monthly or yearly plans; compare plans; mudar plano; trocar plano; escolher plano; upgrade to pro; upgrade plan; plan upgrade; checkout; checkout drawer; upgrade drawer; purchase plan; fazer upgrade; assinar plano; finalizar compra; upgrade checkout; accept terms; checkout de upgrade; change my plan; upgrade plan drawer

The drawer the Billing page opens from its Subscription Plan card. The user wants to compare tiers and move the account to one without leaving Billing: a Monthly or Yearly switch over the Free, Pro and Enterprise plan cards, each with its features and one action (the current plan has none). Continue with Pro stacks the Upgrade to Pro drawer on top (what is included, the charge, the payment method and the billing address, then Upgrade); Contact sales closes the drawer.

## When to use

- Use account-change-plan-drawer to change a signed-in account's plan.
- Changing the subscription plan from Billing or from an upgrade prompt anywhere in the console.

## When not to use

- Choosing a plan during sign-up: use `account/account-onboarding-form` (its Plan step).
- Editing only the card on file: use `account/account-payment-method-card`.
- A public pricing page: use the marketing pricing sections in `shell/shell-site`.

## Building blocks

### A. Trigger and actions — `Button` (required)

`Change plan` (outlined) opens the drawer. In each plan card one large action in the card footer: the upgrade is `primary`, the rest `outline`. The current plan shows no button, because its `Current plan` tag already says so (OD-1129-8). In the upgrade drawer: Change, Cancel and Update on the payment method, and the footer's Cancel and Upgrade (`type="submit"`, `:loading` while submitting).

### B. Drawer — `Drawer` (required)

Two drawers, both `side="end"`, `size="large"`. The upgrade drawer opens on top of the plan drawer and, on success, closes both. Each reset to Yearly and to the account's address when reopened.

### C. Drawer panel — `DrawerContent` (required)

The panel that holds header, body and footer, with an accessible name taken from its title. It mounts each drawer at the document root, so the upgrade drawer stacks over the plan drawer, and dims the page behind it with its own overlay.

### D. Drawer header — `PanelHeader` (required)

Holds the title at the top of each drawer, and the drawer adds its close button at the end, so the drawer can be left without scrolling to the footer.

### E. Title — `DrawerTitle` (required)

Names the task: `Change plan`, `Upgrade to Pro`. It labels the drawer for assistive technology.

### F. Body — `PanelBody` (required)

The scrolling body of each drawer, between header and footer. Its layout follows the drawer's own width (`@container` on the body, `@md` / `@3xl` / `@4xl` variants), never the viewport: a large drawer is about 550px wide on a 1280px screen, so the plan cards sit two to a row from the `@md` container width (Free beside Pro, the tiers people compare most) and three to a row at `@4xl`, the upgrade body opens on the charge (plan, period and total) and lists What's included after the form, so what you pay is on the first screen, and the two-field form rows start at `@md`. A wider surface gets What's included as a side column at the end at `@3xl`; below `@md` the cards stack.

### G. Description — `DrawerDescription` (plan drawer)

Says why the user is here before the cards: `Compare what each tier includes before moving the account onto it.`

### H. Billing period — `ToggleGroup` (required)

`Monthly` or `Yearly`, `aria-label="Billing period"`, defaulting to Yearly. In the plan drawer it reprices the cards; in the upgrade drawer it sits in the Summary card's header and switches the charge rows.

### I. Plan — `Card` (required)

One per tier, and every tier has the same head (OD-1129-8): the plan name as the card title (`text-title-sm`, sentence case, never a spaced uppercase eyebrow), the `Current plan` `Tag` beside it on the current tier, then the price in the body font with tabular numbers (`text-heading-md tabular-nums`) and its period in muted body text, the details line, and a `PlanFeatureList` headed by what it builds on (`All Free features, plus:`). The marketing `PricingCard`, with its eyebrow, stays on the public pricing bands.

### J. Divider — `Separator` (required)

Above the pricing links and above the Total row.

### K. Pricing links — `Link` (required)

`Learn more about pricing` and `Compare plans`, small, opening in a new tab.

### L. Sections — `Card` (required)

Flush cards for Summary (Due today at checkout, the rows, then Total), Payment method and Address information.

### M. Field — `Field` (required)

Each control of the card form (cardholder, country, number, expiry, security code) and of the address (country, postal code, state, city, line 2) sits in a `Field` with its `Field.Label`.

### N. Text value — `Input` (required)

Cardholder, number, expiry, security code and the address lines, with `cc-*` autocomplete, `postal-code`, `address-line1` and `address-line2` on the address, and `inputmode="numeric"` on the card numbers.

### O. Choice — `Select` (required)

Country and state.

### P. Notices — `Alert` (required)

`severity="info"`, `size="small"`, under the card fields: the data goes to a PCI-compliant partner. A declined card adds a `danger` `Alert` at the top of the Payment method card, and the number field takes the invalid state and focus.

### Q. Same address — `Checkbox` (required)

`Use the same information as my account`, checked by default; unchecking clears the address fields for a different billing address.

### R. Footer — `PanelFooter` (required)

Cancel and Upgrade, side by side from `md`, full width below.

### S. Card brand — `PaymentBrand` (required)

The plate before the card on file in the Payment method section, named after the brand.

### T. Included features — `PlanFeatureList` (required)

What's included in the upgrade drawer, under its visible heading: one check per feature, with the usage allowance as the label and the overage price as its description. Do not hand-write the list with your own check icons. The plan cards use the same `PlanFeatureList`, so every feature list in the flow reads the same.

### U. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ Enter to submit, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### Toasts — through `toast`

A failure no section owns (the payment service did not answer) is `toast.error` with Retry, and the drawer stays open with the entries kept; a successful upgrade closes both drawers and toasts `The account was upgraded to Pro.` This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its plans and prices through props and emits the upgrade; it fetches nothing and charges nothing. `ChangePlanDrawerProps`, `ChangePlanDrawerPlan`, `ChangePlanDrawerCharges`, `ChangePlanDrawerAddress` and `ChangePlanDrawerUpgrade` are exported from `account-change-plan-drawer.vue`, and `sample.ts` holds the sample tiers, the Pro allowance, the charges, the account address and the card on file the block renders when a prop is left out.

| Prop              | Type                                                      | What it does                                                                                                                      |
| ----------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `plans`           | `ChangePlanDrawerPlan[]`                                  | The tiers in the plan drawer, each with its price per billing period, its features and what its button does.                      |
| `upgradeFeatures` | `ChangePlanDrawerFeature[]`                               | What's included in the upgrade drawer.                                                                                            |
| `charges`         | `Record<ChangePlanDrawerPeriod, ChangePlanDrawerCharges>` | The Summary rows, the Total and Due today per billing period.                                                                     |
| `accountAddress`  | `ChangePlanDrawerAddress`                                 | The account address the billing address starts from.                                                                              |
| `cardLast4`       | `string`                                                  | The last four digits of the card on file.                                                                                         |
| `open`            | `boolean` (`v-model:open`)                                | The plan drawer.                                                                                                                  |
| `upgradeOpen`     | `boolean` (`v-model:upgrade-open`)                        | The upgrade drawer.                                                                                                               |
| `terms`           | `boolean`                                                 | The checkout step: the charge card adds Due today and Upgrade requires the terms checkbox.                                        |
| `loading`         | `boolean`                                                 | The upgrade request is in flight; when it ends with no `error` and no `declined`, both drawers close and the success toast shows. |
| `declined`        | `boolean`                                                 | The issuer declined the card: the danger alert, and the number field invalid and focused.                                         |
| `error`           | `string`                                                  | Why the upgrade failed, in an error toast with Retry; the drawer stays open with the entries kept.                                |

| Event         | Payload           | When                                                                                                                                    |
| ------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `plan-select` | `(event, plan)`   | A plan card's action; Continue with Pro also opens the upgrade drawer.                                                                  |
| `upgrade`     | `(event, values)` | Upgrade passed validation: `{ period, card, address }`, `card` is `null` for the card on file. Retry in the error toast sends it again. |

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
    :loading="pending"
    :declined="declined"
    :error="error ? 'The payment service did not answer. Your entries are kept.' : ''"
    @upgrade="upgrade"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Disable every field and secondary action while the upgrade submits, and release the lock when it ends, on success and on failure.
- Show the total and the period it is billed for before the Upgrade button.
- Close both drawers once the upgrade succeeds.

## Don't

- Don't give the current plan an action or repeat `Current plan` on a disabled button; its tag already says it.
- Don't ask for the card number again when one is on file; offer Change.
- Don't toast a declined card; it is scoped to the Payment method section.

## Copy

- **Translate or reword through `labels`:** every string lives in `change-plan-drawer-copy.ts`; pass `labels` with any key (`{ changePlan: 'Alterar plano' }`) to replace it.
- **Plan actions:** a verb and the destination: `Continue with Pro`, `Contact sales`, `Current plan`.
- **Feature list title:** what the tier adds: `All Pro features, plus:`.
- **Field labels:** 1 to 3 words, sentence case, no parentheses; put formats in the description: `Expiration date` with `Month and year, as MM/YY.`, `Security code` with `3 or 4 digits on the back.`, `Address line 2` with `Optional. Apartment, suite or floor.`
- **Charge rows:** `Renews on <date>`, `Subtotal`, `Yearly discount`, `Total`.
- **Card on file:** `Ending in 8888`.
- **Declined card:** `The card was declined, so the account is still on Free. Check the number or use another card, then select Upgrade again.`
- **Unscoped failure:** a toast with Retry: `The upgrade failed. The account is still on Free.`, described by `The payment service did not answer. Your entries are kept.`
- **Success:** `The account was upgraded to Pro.`

## Accessibility

- Each drawer is a dialog labelled by its title; focus moves into it on open and returns to the trigger on close, including when the stacked drawer closes. The upgrade drawer puts focus on the top of its body (`data-autofocus`), not on its first field, so it opens at the order summary with the price in view instead of scrolled down to the payment form.
- Each fieldset has a visually hidden legend (`Payment method`, `Address information`).
- After a failed Update or Upgrade, focus moves to the first field in error; after a decline, to the card number.
- The billing period toggle is labelled; a price change is visible text, not color only.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the upgrade drawer from any field, the same as Upgrade, and does nothing while the upgrade runs; Upgrade carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: the Change plan button; it opens the plan drawer on an account that is on Free, Yearly selected. Continue with Pro opens the upgrade drawer, and Upgrade emits `upgrade`; `declined` shows the declined card and `error` the payment service failure.
- Checkout: the Upgrade to Pro drawer open on its own (`upgradeOpen` and `terms`), as the checkout step: the charge card adds Due today and a note that taxes come from the billing address and the plan renews on the upgrade day; under the address a required `Checkbox` accepts the Terms of Service and the Privacy Policy (each a `Link` in a new tab). Upgrade without it shows `Accept the Terms of Service and the Privacy Policy to upgrade.` on the field and focuses the checkbox; the card and service failures come from `declined` and `error` as in the primary.

## Related

- `account/account-payment-method-card` — the Payment method card on its own, with its editing state.
- `account/account-onboarding-form` — the plan choice during sign-up opens the same upgrade drawer.
- `settings/settings-form` (Profile) — the account settings layout Billing shares.

## Variants

- `Default` — primary (the code below)
- `Checkout` — The Upgrade to Pro drawer opened at checkout: the charge with Due today and the renewal and tax note, the payment method, the billing address, and a required terms Checkbox with Terms of Service and Privacy Policy links; Upgrade without it marks the checkbox invalid and focuses it.

Each variant is the same screen in another state: `get_block("account/account-change-plan-drawer", { variant })`, or the file under `blocks/account/account-change-plan-drawer/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { toast } from '@aziontech/ui/toast'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import {
    addressOptionsOf,
    billingPeriodsOf,
    blankAddress,
    blankCard,
    cardErrorsOf,
    cardFieldIds
  } from './change-plan-card'
  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from './change-plan-drawer-copy'
  import ChangePlanCompare from './parts/change-plan-compare.vue'
  import UpgradeAddressCard from './parts/upgrade-address-card.vue'
  import UpgradeChargeCard from './parts/upgrade-charge-card.vue'
  import UpgradeFooter from './parts/upgrade-footer.vue'
  import UpgradeIncluded from './parts/upgrade-included.vue'
  import UpgradePaymentCard from './parts/upgrade-payment-card.vue'
  import UpgradeTermsField from './parts/upgrade-terms-field.vue'
  import {
    sampleAccountAddress,
    sampleCardLast4,
    sampleCharges,
    samplePlans,
    sampleUpgradeFeatures
  } from './sample'

  /** How often the plan bills. */
  export type ChangePlanDrawerPeriod = 'monthly' | 'yearly'

  /** What a plan's button does. */
  export type ChangePlanDrawerPlanAction = 'current' | 'upgrade' | 'contact'

  /** One line of a feature list. */
  export interface ChangePlanDrawerFeature {
    /** What is included. */
    label: string
    /** The overage price or a detail, under the label. */
    description?: string
  }

  /** A plan's price for one billing period. */
  export interface ChangePlanDrawerPrice {
    /** The amount, or a word such as Free or Custom. */
    value: string
    /** Currency symbol before the amount. */
    prefix: string
    /** Unit after the amount. */
    suffix: string
    /** Whether the currency symbol shows. */
    showPrefix: boolean
    /** Whether the unit shows. */
    showSuffix: boolean
    /** One line under the price. */
    details: string
  }

  /** One tier in the plan drawer. */
  export interface ChangePlanDrawerPlan {
    /** Stable key. */
    id: string
    /** Tier name. */
    name: string
    /** Whether the account is on it. */
    current: boolean
    /** What its button does. */
    action: ChangePlanDrawerPlanAction
    /** Its button label. */
    actionLabel: string
    /** The line over its features. */
    featuresTitle: string
    /** What it includes. */
    features: ChangePlanDrawerFeature[]
    /** Its price per billing period. */
    card: Record<ChangePlanDrawerPeriod, ChangePlanDrawerPrice>
  }

  /** One line of the charge card. */
  export interface ChangePlanDrawerChargeRow {
    /** What is charged. */
    label: string
    /** The formatted amount. */
    value: string
    /** Unit after the amount, or empty. */
    suffix: string
  }

  /** The charge card for one billing period. */
  export interface ChangePlanDrawerCharges {
    /** The lines over the total. */
    rows: ChangePlanDrawerChargeRow[]
    /** The total and its unit. */
    total: { value: string; suffix: string }
    /** What the checkout charges today. */
    dueToday: string
  }

  /** A billing address. */
  export interface ChangePlanDrawerAddress {
    /** Country, or none chosen. */
    country: string | undefined
    /** Postal code. */
    postalCode: string
    /** State, or none chosen. */
    state: string | undefined
    /** City, or none chosen. */
    city: string | undefined
    /** Street and number. */
    line1: string
    /** Suite, floor or unit. */
    line2: string
  }

  /** A new card typed in the upgrade drawer. */
  export interface ChangePlanDrawerCard {
    /** Name on the card. */
    holder: string
    /** Country of the card. */
    country: string | undefined
    /** Card number as typed. */
    number: string
    /** Expiration as MM/YY. */
    expiry: string
    /** Security code. */
    code: string
  }

  /** What Upgrade submits. */
  export interface ChangePlanDrawerUpgrade {
    /** The billing period chosen. */
    period: ChangePlanDrawerPeriod
    /** The new card, or null to charge the card on file. */
    card: ChangePlanDrawerCard | null
    /** The billing address. */
    address: ChangePlanDrawerAddress
  }

  /** The drawers' own copy; any key replaces the English default. */
  export type ChangePlanDrawerLabels = Partial<ChangePlanDrawerCopy>

  export interface ChangePlanDrawerProps {
    /** The tiers to compare. Left out, the sample renders. */
    plans?: ChangePlanDrawerPlan[]
    /** What the Pro upgrade includes. Left out, the sample renders. */
    upgradeFeatures?: ChangePlanDrawerFeature[]
    /** The charge card per billing period. Left out, the sample renders. */
    charges?: Record<ChangePlanDrawerPeriod, ChangePlanDrawerCharges>
    /** The account address the billing address starts from. Left out, the sample renders. */
    accountAddress?: ChangePlanDrawerAddress
    /** Last four digits of the card on file. Left out, the sample renders. */
    cardLast4?: string
    /** Checkout step: the charge card adds Due today and Upgrade requires the terms. */
    terms?: boolean
    /** The upgrade request is in flight; when it ends with no error or decline, both drawers close. */
    loading?: boolean
    /** The card was declined; the card fields open with the number invalid. */
    declined?: boolean
    /** Why the upgrade failed; shown in an error toast with Retry. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ChangePlanDrawerLabels
  }

  const props = withDefaults(defineProps<ChangePlanDrawerProps>(), {
    plans: undefined,
    upgradeFeatures: undefined,
    charges: undefined,
    accountAddress: undefined,
    cardLast4: undefined,
    terms: false,
    loading: false,
    declined: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    'plan-select': [event: MouseEvent, plan: ChangePlanDrawerPlan]
    upgrade: [event: Event, values: ChangePlanDrawerUpgrade]
  }>()

  const changePlanOpen = defineModel<boolean>('open', { default: false })
  const upgradeOpen = defineModel<boolean>('upgradeOpen', { default: false })

  const upgradeFormEl = ref<HTMLFormElement | null>(null)

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))

  const planCards = computed(() => props.plans ?? samplePlans)
  const includedFeatures = computed(() => props.upgradeFeatures ?? sampleUpgradeFeatures)
  const chargeCards = computed(() => props.charges ?? sampleCharges)
  const startAddress = computed(() => props.accountAddress ?? sampleAccountAddress)
  const submitting = computed(() => props.loading)

  const changePlanPeriod = ref<ChangePlanDrawerPeriod>('yearly')
  watch(changePlanOpen, (isOpen) => {
    if (isOpen) changePlanPeriod.value = 'yearly'
  })
  const choosePlan = (event: MouseEvent, plan: ChangePlanDrawerPlan) => {
    emit('plan-select', event, plan)
    if (plan.action === 'upgrade') upgradeOpen.value = true
    else if (plan.action === 'contact') changePlanOpen.value = false
  }

  const upgradePeriod = ref<ChangePlanDrawerPeriod>('yearly')
  const termsAccepted = ref(false)
  const termsError = ref('')
  const billingPeriods = computed(() => billingPeriodsOf(copy.value))
  const addressOptions = computed(() => addressOptionsOf(copy.value))

  const editingCard = ref(false)
  const cardOnFile = ref(sampleCardLast4)
  watch(
    () => props.cardLast4,
    (next) => {
      cardOnFile.value = next ?? sampleCardLast4
    },
    { immediate: true }
  )
  const cardForm = reactive(blankCard())
  const cardErrors = reactive({ holder: '', number: '', expiry: '', code: '' })
  const cardDeclined = ref(false)

  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const clearCardErrors = () => {
    Object.assign(cardErrors, { holder: '', number: '', expiry: '', code: '' })
    cardDeclined.value = false
  }

  const validateCard = () => {
    Object.assign(cardErrors, cardErrorsOf(cardForm, copy.value))
    const first = (Object.keys(cardFieldIds) as (keyof typeof cardFieldIds)[]).find(
      (field) => cardErrors[field]
    )
    if (first) focusById(cardFieldIds[first])
    return !first
  }

  const startEditingCard = () => {
    Object.assign(cardForm, blankCard())
    clearCardErrors()
    editingCard.value = true
    focusById(cardFieldIds.holder)
  }

  const cancelEditingCard = () => {
    clearCardErrors()
    editingCard.value = false
    focusById('card-change')
  }

  const declineCard = () => {
    cardDeclined.value = true
    cardErrors.number = copy.value.cardDeclined
    focusById(cardFieldIds.number)
  }

  const updateCard = () => {
    cardDeclined.value = false
    if (!validateCard()) return
    const digits = cardForm.number.replace(/\D/g, '')
    cardOnFile.value = digits.slice(-4)
    editingCard.value = false
    focusById('card-change')
  }

  const address = reactive({ useAccountInformation: true, ...startAddress.value })
  watch(
    () => address.useAccountInformation,
    (useAccount) => Object.assign(address, useAccount ? startAddress.value : blankAddress())
  )
  watch(upgradeOpen, (isOpen) => {
    if (!isOpen) return
    upgradePeriod.value = 'yearly'
    address.useAccountInformation = true
    Object.assign(address, startAddress.value)
    termsAccepted.value = false
    termsError.value = ''
    editingCard.value = false
    clearCardErrors()
  })

  const UPGRADE_TOAST = 'upgrade-result'

  const submitUpgrade = (event: Event) => {
    if (submitting.value) return
    cardDeclined.value = false
    if (editingCard.value && !validateCard()) return
    if (props.terms && !termsAccepted.value) {
      termsError.value = copy.value.termsRequired
      nextTick(() => document.getElementById('checkout-terms')?.focus())
      return
    }
    toast.dismiss(UPGRADE_TOAST)
    emit('upgrade', event, {
      period: upgradePeriod.value,
      card: editingCard.value ? { ...cardForm } : null,
      address: {
        country: address.country,
        postalCode: address.postalCode,
        state: address.state,
        city: address.city,
        line1: address.line1,
        line2: address.line2
      }
    })
  }

  watch(
    () => props.declined,
    (declined) => {
      if (!declined) return
      if (!editingCard.value) {
        Object.assign(cardForm, blankCard())
        editingCard.value = true
      }
      declineCard()
    }
  )

  watch(
    () => props.error,
    (message) => {
      if (!message) return
      toast.error(copy.value.upgradeFailed, {
        id: UPGRADE_TOAST,
        description: message,
        action: {
          label: copy.value.retry,
          onClick: (event: MouseEvent) => submitUpgrade(event)
        }
      })
    }
  )

  watch(
    () => props.loading,
    (now, before) => {
      if (now || !before || props.error || props.declined) return
      if (editingCard.value) {
        cardOnFile.value = cardForm.number.replace(/\D/g, '').slice(-4)
        editingCard.value = false
      }
      upgradeOpen.value = false
      changePlanOpen.value = false
      toast.success(copy.value.upgraded, { id: UPGRADE_TOAST })
    }
  )

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.upgrade,
    group: copy.value.shortcutGroup,
    element: upgradeFormEl,
    when: () => upgradeOpen.value && !submitting.value,
    handler: () => upgradeFormEl.value?.requestSubmit()
  })
</script>

<template>
  <Button
    :label="copy.changePlan"
    variant="outline"
    size="medium"
    @click="changePlanOpen = true"
  />

  <ChangePlanCompare
    v-model:open="changePlanOpen"
    v-model:period="changePlanPeriod"
    :plans="planCards"
    :periods="billingPeriods"
    :labels="labels"
    @choose="choosePlan"
  />

  <Drawer
    v-model:open="upgradeOpen"
    size="large"
    side="end"
  >
    <DrawerContent>
      <form
        ref="upgradeFormEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.upgradeTitle"
        novalidate
        @submit.prevent="submitUpgrade"
      >
        <PanelHeader class="w-full">
          <DrawerTitle>{{ copy.upgradeTitle }}</DrawerTitle>
        </PanelHeader>
        <PanelBody>
          <div
            class="@container w-full scroll-mt-(--spacing-lg) outline-none"
            tabindex="-1"
            data-autofocus
          >
            <div
              class="grid grid-cols-1 gap-(--spacing-lg) @3xl:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] @3xl:gap-(--spacing-xl)"
            >
              <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
                <UpgradeChargeCard
                  v-model:period="upgradePeriod"
                  :charge-cards="chargeCards"
                  :billing-periods="billingPeriods"
                  :terms="terms"
                  :labels="labels"
                />
                <UpgradePaymentCard
                  :country-options="addressOptions.countries"
                  :labels="labels"
                  :form="cardForm"
                  :errors="cardErrors"
                  :editing="editingCard"
                  :card-on-file="cardOnFile"
                  :declined="cardDeclined"
                  :submitting="submitting"
                  @start="startEditingCard"
                  @cancel="cancelEditingCard"
                  @update="updateCard"
                />
                <UpgradeAddressCard
                  :country-options="addressOptions.countries"
                  :state-options="addressOptions.states"
                  :city-options="addressOptions.cities"
                  :labels="labels"
                  :address="address"
                  :submitting="submitting"
                />
                <UpgradeTermsField
                  v-if="terms"
                  v-model:accepted="termsAccepted"
                  v-model:error="termsError"
                  :submitting="submitting"
                  :labels="labels"
                />
              </div>
              <UpgradeIncluded
                :included-features="includedFeatures"
                :labels="labels"
              />
            </div>
          </div>
        </PanelBody>
        <UpgradeFooter
          :submitting="submitting"
          :labels="labels"
          @cancel="upgradeOpen = false"
        />
      </form>
    </DrawerContent>
  </Drawer>
</template>
```

## `sample.ts`

```ts
import type {
  ChangePlanDrawerAddress,
  ChangePlanDrawerCharges,
  ChangePlanDrawerFeature,
  ChangePlanDrawerPeriod,
  ChangePlanDrawerPlan
} from './account-change-plan-drawer.vue'

export const samplePlans: ChangePlanDrawerPlan[] = [
  {
    id: 'free',
    name: 'Free',
    current: true,
    action: 'current',
    actionLabel: 'Current plan',
    featuresTitle: 'All features included',
    features: [
      { label: 'Global infrastructure' },
      { label: 'Serverless compute' },
      { label: 'Storage and database' },
      { label: 'Image optimization' },
      { label: 'DDoS mitigation and firewall' }
    ],
    card: {
      monthly: {
        value: 'Free',
        prefix: '$',
        suffix: '',
        showPrefix: false,
        showSuffix: false,
        details: 'Start free for personal projects and experimentation'
      },
      yearly: {
        value: 'Free',
        prefix: '$',
        suffix: '',
        showPrefix: false,
        showSuffix: false,
        details: 'Start free for personal projects and experimentation'
      }
    }
  },
  {
    id: 'pro',
    name: 'Pro',
    current: false,
    action: 'upgrade',
    actionLabel: 'Continue with Pro',
    featuresTitle: 'All Free features, plus:',
    features: [
      { label: 'Additional resources' },
      { label: 'Higher request limits' },
      { label: 'More storage capacity' },
      { label: 'Broader security coverage' },
      { label: 'Configurable spend limit' }
    ],
    card: {
      monthly: {
        value: '25',
        prefix: '$',
        suffix: '/ month',
        showPrefix: true,
        showSuffix: true,
        details: 'Billed monthly, cancel anytime'
      },
      yearly: {
        value: '20',
        prefix: '$',
        suffix: '/ month',
        showPrefix: true,
        showSuffix: true,
        details: 'Billed annually, save 20%'
      }
    }
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    current: false,
    action: 'contact',
    actionLabel: 'Contact sales',
    featuresTitle: 'All Pro features, plus:',
    features: [
      { label: 'On-demand pricing' },
      { label: 'Cut costs with commitments' },
      { label: 'Capacity Reservation available' },
      { label: 'Savings Plan available' },
      { label: 'Advanced support available' }
    ],
    card: {
      monthly: {
        value: 'Custom',
        prefix: '$',
        suffix: '',
        showPrefix: false,
        showSuffix: false,
        details: 'Tailored to your usage requirements and payment terms'
      },
      yearly: {
        value: 'Custom',
        prefix: '$',
        suffix: '',
        showPrefix: false,
        showSuffix: false,
        details: 'Tailored to your usage requirements and payment terms'
      }
    }
  }
]

export const sampleUpgradeFeatures: ChangePlanDrawerFeature[] = [
  { label: '100 resources', description: 'then $0.10 per resource per month' },
  { label: '10M requests', description: 'then as low as $0.90 per 1M' },
  { label: '50 hours of compute time', description: 'then $0.18 per hour' },
  { label: '10 GB of event log storage', description: 'then $0.10 per GB-month' },
  { label: '100 GB of file storage', description: 'then as low as $0.021 per GB-month' },
  { label: '1 GB of database storage', description: 'then $0.75 per GB-month' },
  { label: '100M security rule evaluations', description: 'then as low as $0.30 per 1M' },
  { label: 'DDoS protection included' },
  { label: 'PCI DSS 4.0.1 Level 1' },
  { label: 'SOC 2 Type 2 / SOC 3' },
  { label: 'Data migration assistance' }
]

export const sampleCharges: Record<ChangePlanDrawerPeriod, ChangePlanDrawerCharges> = {
  monthly: {
    rows: [
      { label: 'Renews on Dec 16, 2026', value: '$25', suffix: '' },
      { label: 'Subtotal', value: '$25', suffix: 'per month' }
    ],
    total: { value: '$25', suffix: 'per month' },
    dueToday: '$25'
  },
  yearly: {
    rows: [
      { label: 'Renews on Nov 16, 2027', value: '$240', suffix: '' },
      { label: 'Subtotal', value: '$300', suffix: 'per year' },
      { label: 'Yearly discount', value: '−$60', suffix: 'per year' }
    ],
    total: { value: '$240', suffix: 'per year' },
    dueToday: '$240'
  }
}

export const sampleAccountAddress: ChangePlanDrawerAddress = {
  country: 'United States',
  postalCode: '94105',
  state: 'California',
  city: 'San Francisco',
  line1: '100 Market Street',
  line2: 'Suite 400'
}

export const sampleCardLast4 = '8888'
```

## `change-plan-card.ts`

```ts
import type {
  ChangePlanDrawerAddress,
  ChangePlanDrawerCard
} from './account-change-plan-drawer.vue'
import type { ChangePlanDrawerCopy } from './change-plan-drawer-copy'

/** A field of the card form. */
export type CardField = 'holder' | 'number' | 'expiry' | 'code'

export const cardFieldIds: Record<CardField, string> = {
  holder: 'card-holder',
  number: 'card-number',
  expiry: 'card-expiry',
  code: 'card-code'
}

export const blankCard = (): ChangePlanDrawerCard => ({
  holder: '',
  country: undefined,
  number: '',
  expiry: '',
  code: ''
})

export const blankAddress = (): ChangePlanDrawerAddress => ({
  country: undefined,
  postalCode: '',
  state: undefined,
  city: undefined,
  line1: '',
  line2: ''
})

const numberError = (number: string, copy: ChangePlanDrawerCopy): string => {
  const digits = number.replace(/\D/g, '')
  if (!digits) return copy.required
  return digits.length >= 12 && digits.length <= 19 ? '' : copy.numberInvalid
}

const expiryError = (expiry: string, copy: ChangePlanDrawerCopy): string => {
  if (!expiry.trim()) return copy.required
  return /^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(expiry.trim()) ? '' : copy.expiryInvalid
}

const codeError = (value: string, copy: ChangePlanDrawerCopy): string => {
  const code = value.trim()
  if (!code) return copy.required
  return /^\d{3,4}$/.test(code) ? '' : copy.codeInvalid
}

export const cardErrorsOf = (
  card: ChangePlanDrawerCard,
  copy: ChangePlanDrawerCopy
): Record<CardField, string> => ({
  holder: card.holder.trim() ? '' : copy.required,
  number: numberError(card.number, copy),
  expiry: expiryError(card.expiry, copy),
  code: codeError(card.code, copy)
})

export const billingPeriodsOf = (copy: ChangePlanDrawerCopy) => [
  { value: 'monthly' as const, label: copy.monthly },
  { value: 'yearly' as const, label: copy.yearly }
]

export const addressOptionsOf = (copy: ChangePlanDrawerCopy) => ({
  countries: [
    { value: 'Brazil', label: copy.countryBrazil },
    { value: 'Canada', label: copy.countryCanada },
    { value: 'Germany', label: copy.countryGermany },
    { value: 'Japan', label: copy.countryJapan },
    { value: 'United Kingdom', label: copy.countryUnitedKingdom },
    { value: 'United States', label: copy.countryUnitedStates }
  ],
  states: [
    { value: 'California', label: copy.stateCalifornia },
    { value: 'New York', label: copy.stateNewYork },
    { value: 'Texas', label: copy.stateTexas },
    { value: 'Washington', label: copy.stateWashington }
  ],
  cities: [
    { value: 'Los Angeles', label: copy.cityLosAngeles },
    { value: 'San Diego', label: copy.citySanDiego },
    { value: 'San Francisco', label: copy.citySanFrancisco }
  ]
})
```

## `change-plan-drawer-copy.ts`

```ts
export const CHANGE_PLAN_DRAWER_COPY = {
  changePlan: 'Change plan',
  compareDescription: 'Compare what each tier includes before moving the account onto it.',
  billingPeriod: 'Billing period',
  monthly: 'Monthly',
  yearly: 'Yearly',
  currentPlan: 'Current plan',

  upgradeTitle: 'Upgrade to Pro',
  upgrade: 'Upgrade',
  cancel: 'Cancel',
  shortcutGroup: 'Drawer',
  termsRequired: 'Accept the Terms of Service and the Privacy Policy to upgrade.',
  upgradeFailed: 'The upgrade failed. The account is still on Free.',
  retry: 'Retry',
  upgraded: 'The account was upgraded to Pro.',

  summary: 'Summary',
  dueToday: 'Due today',
  renewalNote: (yearly: boolean) =>
    `Taxes are calculated from the address below and shown on the invoice. The plan renews ${yearly ? 'every year' : 'every month'} on the day you upgrade; cancel any time from Billing.`,
  total: 'Total',

  paymentMethod: 'Payment method',
  endingIn: (last4: string) => `Ending in ${last4}`,
  change: 'Change',
  declinedAlert:
    'The card was declined, so the account is still on Free. Check the number or use another card, then select Upgrade again.',
  holder: 'Cardholder name',
  holderPlaceholder: 'Jane A. Doe',
  cardCountry: 'Country or region',
  selectPlaceholder: 'Select an option',
  number: 'Card number',
  expiry: 'Expiration date',
  expiryPlaceholder: 'MM / YY',
  expiryHint: 'Month and year, as MM/YY.',
  code: 'Security code',
  codeHint: '3 or 4 digits on the back.',
  pciNotice: 'Sensitive data is handled by a PCI-compliant payment partner.',
  update: 'Update',
  required: 'This field is required.',
  numberInvalid: 'Enter the 12 to 19 digits on the front of the card.',
  expiryInvalid: 'Enter the month and year as MM/YY.',
  codeInvalid: 'Enter the 3 or 4 digits on the back of the card.',
  cardDeclined: 'The issuer declined this card.',

  addressTitle: 'Address information',
  useAccountInformation: 'Use the same information as my account',
  useAccountInformationHint: 'Uncheck to bill this organization at a different address.',
  country: 'Country',
  postalCode: 'Postal code',
  state: 'State or region',
  city: 'City',
  line1: 'Address',
  line2: 'Address line 2',
  line2Hint: 'Optional. Apartment, suite or floor.',
  countryBrazil: 'Brazil',
  countryCanada: 'Canada',
  countryGermany: 'Germany',
  countryJapan: 'Japan',
  countryUnitedKingdom: 'United Kingdom',
  countryUnitedStates: 'United States',
  stateCalifornia: 'California',
  stateNewYork: 'New York',
  stateTexas: 'Texas',
  stateWashington: 'Washington',
  cityLosAngeles: 'Los Angeles',
  citySanDiego: 'San Diego',
  citySanFrancisco: 'San Francisco',

  termsAccept: 'I accept the',
  termsOfService: 'Terms of Service',
  termsAnd: 'and the',
  privacyPolicy: 'Privacy Policy',

  included: "What's included",
  learnPricing: 'Learn more about pricing',
  comparePlans: 'Compare plans'
}

export type ChangePlanDrawerCopy = typeof CHANGE_PLAN_DRAWER_COPY
```

## `parts/change-plan-compare.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import PlanFeatureList from '@aziontech/ui/plan-feature-list'
  import Tag from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import type {
    ChangePlanDrawerPeriod,
    ChangePlanDrawerPlan
  } from '../account-change-plan-drawer.vue'
  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from '../change-plan-drawer-copy'

  export interface ChangePlanCompareProps {
    /** The tiers to compare. */
    plans: ChangePlanDrawerPlan[]
    /** The billing periods of the switch. */
    periods: { value: ChangePlanDrawerPeriod; label: string }[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<ChangePlanCompareProps>(), {
    labels: () => ({})
  })

  const changePlanOpen = defineModel<boolean>('open', { required: true })
  const changePlanPeriod = defineModel<ChangePlanDrawerPeriod>('period', { required: true })

  const emit = defineEmits<{
    choose: [event: MouseEvent, plan: ChangePlanDrawerPlan]
  }>()

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))

  const billingPeriods = computed(() => props.periods)
  const pricedPlans = computed(() =>
    props.plans.map((plan) => ({ ...plan, ...plan.card[changePlanPeriod.value] }))
  )
</script>

<template>
  <Drawer
    v-model:open="changePlanOpen"
    side="end"
    size="large"
  >
    <DrawerContent :aria-label="copy.changePlan">
      <PanelHeader class="w-full">
        <DrawerTitle>{{ copy.changePlan }}</DrawerTitle>
      </PanelHeader>
      <PanelBody>
        <div class="@container flex w-full flex-col items-center gap-(--spacing-md)">
          <DrawerDescription class="w-full">
            {{ copy.compareDescription }}
          </DrawerDescription>
          <ToggleGroup
            v-model="changePlanPeriod"
            :options="billingPeriods"
            :aria-label="copy.billingPeriod"
          />
          <div
            data-slot="plan-grid"
            class="grid w-full min-w-0 grid-cols-1 items-stretch gap-(--spacing-md) @md:grid-cols-2 @4xl:grid-cols-3"
          >
            <div
              v-for="plan in pricedPlans"
              :key="plan.id"
              class="flex min-w-0"
            >
              <Card
                class="w-full"
                data-slot="plan-card"
              >
                <template #header>
                  <div class="flex w-full min-w-0 items-center gap-(--spacing-xs)">
                    <h3 class="min-w-0 text-title-sm text-(--text-default) [word-break:break-word]">
                      {{ plan.name }}
                    </h3>
                    <Tag
                      v-if="plan.current"
                      :label="copy.currentPlan"
                      severity="neutral"
                      size="small"
                    />
                  </div>
                </template>
                <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
                  <div class="flex w-full min-w-0 flex-col gap-(--spacing-2xs)">
                    <p
                      data-slot="plan-price"
                      class="m-0 flex flex-wrap items-baseline gap-x-(--spacing-2xs)"
                    >
                      <span class="text-heading-md text-(--text-default) tabular-nums">{{
                        plan.showPrefix ? `${plan.prefix}${plan.value}` : plan.value
                      }}</span>
                      <span
                        v-if="plan.showSuffix && plan.suffix"
                        class="text-body-sm text-(--text-muted)"
                        >{{ plan.suffix }}</span
                      >
                    </p>
                    <p
                      v-if="plan.details"
                      class="m-0 text-body-sm text-(--text-muted) @md:min-h-[2lh]"
                    >
                      {{ plan.details }}
                    </p>
                  </div>
                  <div class="flex w-full flex-col gap-(--spacing-md)">
                    <p
                      v-if="plan.featuresTitle"
                      class="m-0 text-body-sm text-(--text-muted)"
                    >
                      {{ plan.featuresTitle }}
                    </p>
                    <PlanFeatureList :items="plan.features" />
                  </div>
                </div>
                <template
                  v-if="!plan.current"
                  #footer
                >
                  <Button
                    :label="plan.actionLabel"
                    :variant="plan.action === 'upgrade' ? 'primary' : 'outline'"
                    size="large"
                    class="w-full"
                    @click="(event: MouseEvent) => emit('choose', event, plan)"
                  />
                </template>
              </Card>
            </div>
          </div>
        </div>
      </PanelBody>
    </DrawerContent>
  </Drawer>
</template>
```

## `parts/upgrade-address-card.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import { computed } from 'vue'

  import type { ChangePlanDrawerAddress } from '../account-change-plan-drawer.vue'
  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from '../change-plan-drawer-copy'

  export interface UpgradeAddressCardProps {
    /** The country choices. */
    countryOptions: SelectOptionItem[]
    /** The state choices. */
    stateOptions: SelectOptionItem[]
    /** The city choices. */
    cityOptions: SelectOptionItem[]
    /** The upgrade request is in flight. */
    submitting: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradeAddressCardProps>(), {
    labels: () => ({})
  })

  const address = defineModel<ChangePlanDrawerAddress & { useAccountInformation: boolean }>(
    'address',
    { required: true }
  )

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))
</script>

<template>
  <Card
    :title="copy.addressTitle"
    :padded="false"
  >
    <template #default>
      <fieldset
        class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 px-(--spacing-lg) py-(--spacing-lg)"
        :disabled="submitting"
      >
        <legend class="sr-only">{{ copy.addressTitle }}</legend>
        <Field orientation="horizontal">
          <Checkbox
            v-model="address.useAccountInformation"
            name="useAccountInformation"
          />
          <Field.Content>
            <Field.Label>{{ copy.useAccountInformation }}</Field.Label>
            <Field.Description>{{ copy.useAccountInformationHint }}</Field.Description>
          </Field.Content>
        </Field>
        <div class="grid grid-cols-1 gap-(--spacing-lg) @md:grid-cols-2">
          <Field>
            <Field.Label>{{ copy.country }}</Field.Label>
            <Select
              :options="countryOptions"
              v-model="address.country"
              :placeholder="copy.selectPlaceholder"
              size="large"
            >
              <Select.Trigger />
              <Select.Content />
            </Select>
          </Field>
          <Field>
            <Field.Label>{{ copy.postalCode }}</Field.Label>
            <Input
              v-model="address.postalCode"
              name="postalCode"
              size="large"
              autocomplete="postal-code"
            />
          </Field>
          <Field>
            <Field.Label>{{ copy.state }}</Field.Label>
            <Select
              :options="stateOptions"
              v-model="address.state"
              :placeholder="copy.selectPlaceholder"
              size="large"
            >
              <Select.Trigger />
              <Select.Content />
            </Select>
          </Field>
          <Field>
            <Field.Label>{{ copy.city }}</Field.Label>
            <Select
              :options="cityOptions"
              v-model="address.city"
              :placeholder="copy.selectPlaceholder"
              size="large"
            >
              <Select.Trigger />
              <Select.Content />
            </Select>
          </Field>
        </div>
        <Field>
          <Field.Label>{{ copy.line1 }}</Field.Label>
          <Input
            v-model="address.line1"
            name="addressLine1"
            size="large"
            autocomplete="address-line1"
          />
        </Field>
        <Field>
          <Field.Label>{{ copy.line2 }}</Field.Label>
          <Input
            v-model="address.line2"
            name="addressLine2"
            size="large"
            autocomplete="address-line2"
          />
          <Field.Description>{{ copy.line2Hint }}</Field.Description>
        </Field>
      </fieldset>
    </template>
  </Card>
</template>
```

## `parts/upgrade-charge-card.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Separator from '@aziontech/ui/separator'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import type {
    ChangePlanDrawerCharges,
    ChangePlanDrawerPeriod
  } from '../account-change-plan-drawer.vue'
  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from '../change-plan-drawer-copy'

  export interface UpgradeChargeCardProps {
    /** The charge card per billing period. */
    chargeCards: Record<ChangePlanDrawerPeriod, ChangePlanDrawerCharges>
    /** The billing periods of the switch. */
    billingPeriods: { value: ChangePlanDrawerPeriod; label: string }[]
    /** Checkout step: the card adds Due today. */
    terms: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradeChargeCardProps>(), {
    labels: () => ({})
  })

  const upgradePeriod = defineModel<ChangePlanDrawerPeriod>('period', { required: true })

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))
</script>

<template>
  <Card :padded="false">
    <template #header>
      <p class="text-label-lg text-(--text-default)">{{ copy.summary }}</p>
      <ToggleGroup
        v-model="upgradePeriod"
        :options="billingPeriods"
        :aria-label="copy.billingPeriod"
      />
    </template>
    <template #default>
      <div class="flex flex-col">
        <template v-if="terms">
          <div class="flex flex-col gap-(--spacing-2xs) px-(--spacing-lg) py-(--spacing-md)">
            <div class="flex flex-wrap items-baseline justify-between gap-(--spacing-sm)">
              <span class="text-label-md text-(--text-default)">{{ copy.dueToday }}</span>
              <span class="text-label-md text-(--text-default)">{{
                chargeCards[upgradePeriod].dueToday
              }}</span>
            </div>
            <p class="text-body-xs text-(--text-muted)">
              {{ copy.renewalNote(upgradePeriod === 'yearly') }}
            </p>
          </div>
          <Separator />
        </template>
        <div class="flex flex-col gap-(--spacing-md) px-(--spacing-lg) py-(--spacing-lg)">
          <div
            v-for="row in chargeCards[upgradePeriod].rows"
            :key="row.label"
            class="flex flex-wrap items-baseline justify-between gap-(--spacing-sm)"
          >
            <span class="text-body-sm text-(--text-muted)">{{ row.label }}</span>
            <span class="flex items-baseline gap-(--spacing-xs)">
              <span class="text-label-md text-(--text-default)">{{ row.value }}</span>
              <span
                v-if="row.suffix"
                class="text-body-sm text-(--text-muted)"
                >{{ row.suffix }}</span
              >
            </span>
          </div>
        </div>
        <Separator />
        <div
          class="flex flex-wrap items-baseline justify-between gap-(--spacing-sm) px-(--spacing-lg) py-(--spacing-lg)"
        >
          <span class="text-title-sm text-(--text-default)">{{ copy.total }}</span>
          <span class="flex items-baseline gap-(--spacing-xs)">
            <span class="text-heading-xs text-(--text-default)">{{
              chargeCards[upgradePeriod].total.value
            }}</span>
            <span class="text-body-sm text-(--text-muted)">{{
              chargeCards[upgradePeriod].total.suffix
            }}</span>
          </span>
        </div>
      </div>
    </template>
  </Card>
</template>
```

## `parts/upgrade-footer.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from '../change-plan-drawer-copy'

  export interface UpgradeFooterProps {
    /** The upgrade request is in flight. */
    submitting: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradeFooterProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    cancel: [event: MouseEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))
</script>

<template>
  <PanelFooter>
    <div class="flex w-full flex-col gap-(--spacing-sm) md:flex-row md:items-center md:justify-end">
      <div class="w-full md:w-fit">
        <Button
          class="w-full"
          type="button"
          :label="copy.cancel"
          variant="outline"
          size="medium"
          :disabled="submitting"
          @click="(event: MouseEvent) => emit('cancel', event)"
        />
      </div>
      <div class="w-full md:w-fit">
        <Button
          class="w-full"
          variant="primary"
          size="medium"
          :loading="submitting"
          type="submit"
          :aria-keyshortcuts="shortcutsEnabled ? 'Meta+Enter Control+Enter' : undefined"
        >
          {{ copy.upgrade }}
          <Kbd
            meta
            key-name="enter"
            size="small"
            aria-hidden="true"
          />
        </Button>
      </div>
    </div>
  </PanelFooter>
</template>
```

## `parts/upgrade-included.vue`

```ts
<script setup lang="ts">
  import Link from '@aziontech/ui/link'
  import PlanFeatureList from '@aziontech/ui/plan-feature-list'
  import Separator from '@aziontech/ui/separator'
  import { computed } from 'vue'

  import type { ChangePlanDrawerFeature } from '../account-change-plan-drawer.vue'
  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from '../change-plan-drawer-copy'

  export interface UpgradeIncludedProps {
    /** What the upgrade includes. */
    includedFeatures: ChangePlanDrawerFeature[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradeIncludedProps>(), {
    labels: () => ({})
  })

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))

  const pricingLinks = computed(() => [
    { label: copy.value.learnPricing, href: 'https://example.com/pricing' },
    { label: copy.value.comparePlans, href: 'https://example.com/pricing#comparison' }
  ])
</script>

<template>
  <aside class="flex flex-col gap-(--spacing-md)">
    <div class="flex flex-col gap-(--spacing-xs)">
      <h3
        class="flex shrink-0 items-center px-(--spacing-xs) text-label-lg text-(--text-default) @3xl:py-(--spacing-sm)"
      >
        {{ copy.included }}
      </h3>
      <div class="px-(--spacing-xs)">
        <PlanFeatureList :items="includedFeatures" />
      </div>
    </div>
    <div class="flex flex-col gap-(--spacing-xs)">
      <Separator />
      <div
        v-for="link in pricingLinks"
        :key="link.href"
        class="ms-(--spacing-xs) w-fit"
      >
        <Link
          :label="link.label"
          :href="link.href"
          target="_blank"
          size="small"
          class="w-full"
        />
      </div>
    </div>
  </aside>
</template>
```

## `parts/upgrade-payment-card.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import { computed } from 'vue'

  import type { ChangePlanDrawerCard } from '../account-change-plan-drawer.vue'
  import { type CardField, cardFieldIds } from '../change-plan-card'
  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from '../change-plan-drawer-copy'

  export interface UpgradePaymentCardProps {
    /** The country choices. */
    countryOptions: SelectOptionItem[]
    /** A new card is being typed. */
    editing: boolean
    /** Last four digits of the card on file. */
    cardOnFile: string
    /** The card was declined. */
    declined: boolean
    /** The upgrade request is in flight. */
    submitting: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradePaymentCardProps>(), {
    labels: () => ({})
  })

  const cardForm = defineModel<ChangePlanDrawerCard>('form', { required: true })
  const cardErrors = defineModel<Record<CardField, string>>('errors', { required: true })

  const emit = defineEmits<{
    start: []
    cancel: []
    update: []
  }>()

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))

  const fieldState = (field: CardField) => ({
    required: true,
    invalid: !!cardErrors.value[field]
  })
</script>

<template>
  <Card
    :title="copy.paymentMethod"
    :padded="false"
  >
    <template #default>
      <div class="flex flex-col gap-(--spacing-lg) px-(--spacing-lg) py-(--spacing-lg)">
        <div
          v-if="!editing"
          class="flex min-h-14 flex-wrap items-center gap-(--spacing-md) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface) px-(--spacing-sm) py-(--spacing-xs)"
        >
          <PaymentBrand brand="visa" />
          <p class="min-w-0 flex-1 text-label-md text-(--text-default)">
            {{ copy.endingIn(cardOnFile) }}
          </p>
          <Button
            id="card-change"
            :label="copy.change"
            variant="outline"
            size="small"
            :disabled="submitting"
            @click="emit('start')"
          />
        </div>
        <template v-else>
          <Alert
            v-if="declined"
            severity="danger"
            size="small"
            :label="copy.declinedAlert"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ copy.paymentMethod }}</legend>
            <Field v-bind="fieldState('holder')">
              <Field.Label :for="cardFieldIds.holder">{{ copy.holder }}</Field.Label>
              <Input
                :id="cardFieldIds.holder"
                v-model="cardForm.holder"
                name="cardholderName"
                size="large"
                :placeholder="copy.holderPlaceholder"
                autocomplete="cc-name"
                @update:model-value="cardErrors.holder = ''"
              />
              <Field.Description v-if="cardErrors.holder">{{
                cardErrors.holder
              }}</Field.Description>
            </Field>
            <Field>
              <Field.Label for="card-country">{{ copy.cardCountry }}</Field.Label>
              <Select
                :options="countryOptions"
                v-model="cardForm.country"
                :placeholder="copy.selectPlaceholder"
                size="large"
              >
                <Select.Trigger id="card-country" />
                <Select.Content />
              </Select>
            </Field>
            <Field v-bind="fieldState('number')">
              <Field.Label :for="cardFieldIds.number">{{ copy.number }}</Field.Label>
              <Input
                :id="cardFieldIds.number"
                v-model="cardForm.number"
                name="cardNumber"
                size="large"
                placeholder="1234 5678 9012 3456"
                autocomplete="cc-number"
                inputmode="numeric"
                @update:model-value="cardErrors.number = ''"
              />
              <Field.Description v-if="cardErrors.number">{{
                cardErrors.number
              }}</Field.Description>
            </Field>
            <div class="grid grid-cols-1 gap-(--spacing-lg) @md:grid-cols-2">
              <Field v-bind="fieldState('expiry')">
                <Field.Label :for="cardFieldIds.expiry">{{ copy.expiry }}</Field.Label>
                <Input
                  :id="cardFieldIds.expiry"
                  v-model="cardForm.expiry"
                  name="cardExpiry"
                  size="large"
                  :placeholder="copy.expiryPlaceholder"
                  autocomplete="cc-exp"
                  inputmode="numeric"
                  @update:model-value="cardErrors.expiry = ''"
                />
                <Field.Description>{{ cardErrors.expiry || copy.expiryHint }}</Field.Description>
              </Field>
              <Field v-bind="fieldState('code')">
                <Field.Label :for="cardFieldIds.code">{{ copy.code }}</Field.Label>
                <Input
                  :id="cardFieldIds.code"
                  v-model="cardForm.code"
                  name="cardSecurityCode"
                  size="large"
                  placeholder="123"
                  autocomplete="cc-csc"
                  inputmode="numeric"
                  @update:model-value="cardErrors.code = ''"
                />
                <Field.Description>{{ cardErrors.code || copy.codeHint }}</Field.Description>
              </Field>
            </div>
            <Alert
              severity="info"
              size="small"
              :label="copy.pciNotice"
            />
          </fieldset>
          <div class="flex flex-col gap-(--spacing-sm) @md:flex-row @md:justify-end">
            <div class="w-full @md:w-fit">
              <Button
                class="w-full"
                type="button"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                :disabled="submitting"
                @click="emit('cancel')"
              />
            </div>
            <div class="w-full @md:w-fit">
              <Button
                class="w-full"
                type="button"
                :label="copy.update"
                variant="primary"
                size="medium"
                :disabled="submitting"
                @click="emit('update')"
              />
            </div>
          </div>
        </template>
      </div>
    </template>
  </Card>
</template>
```

## `parts/upgrade-terms-field.vue`

```ts
<script setup lang="ts">
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from '../change-plan-drawer-copy'

  export interface UpgradeTermsFieldProps {
    /** The upgrade request is in flight. */
    submitting: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradeTermsFieldProps>(), {
    labels: () => ({})
  })

  const termsAccepted = defineModel<boolean>('accepted', { required: true })
  const termsError = defineModel<string>('error', { required: true })

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))
</script>

<template>
  <Field
    orientation="horizontal"
    :invalid="!!termsError"
  >
    <Checkbox
      v-model="termsAccepted"
      id="checkout-terms"
      name="terms"
      :disabled="submitting"
      @update:model-value="termsError = ''"
    />
    <Field.Content>
      <Field.Label for="checkout-terms">
        {{ copy.termsAccept }}
        <Link
          href="https://example.com/terms"
          target="_blank"
          inline
          >{{ copy.termsOfService }}</Link
        >
        {{ copy.termsAnd }}
        <Link
          href="https://example.com/privacy"
          target="_blank"
          inline
          >{{ copy.privacyPolicy }}</Link
        >
      </Field.Label>
      <Field.Description v-if="termsError">{{ termsError }}</Field.Description>
    </Field.Content>
  </Field>
</template>
```
