# AccountChangePlanDrawer (`account/account-change-plan-drawer`)

> The drawer that changes a signed-in account's plan without leaving Billing: it compares the plans, monthly or yearly, then opens the upgrade on top with the charge, the card and the billing address. Use it from Billing or an upgrade prompt; for the plan choice at sign-up use `account/account-onboarding-form`.

- Surface: app
- Source: `blocks/account/account-change-plan-drawer/account-change-plan-drawer.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-change-plan-drawer")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [ConfirmDialog](../../components/confirm-dialog.md), `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PaymentBrand](../../components/payment-brand.md), [PaymentCardForm](../../components/payment-card-form.md), [PlanFeatureList](../../components/plan-feature-list.md), [Select](../../components/select.md), [Separator](../../components/separator.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), `use-entry-focus`, `use-leave-guard`, `use-shortcuts`
- Skills: `azion-ui-navigation`, `azion-ui-microcopy`, `azion-ui-ux-heuristics`, `azion-ui-form`, `azion-ui-errors`

## Asked as

change plan; plan selection; pricing plans drawer; choose plan; switch plan; monthly or yearly plans; compare plans; mudar plano; trocar plano; escolher plano; upgrade to pro; upgrade plan; plan upgrade; checkout; checkout drawer; upgrade drawer; purchase plan; fazer upgrade; assinar plano; finalizar compra; upgrade checkout; accept terms; checkout de upgrade; change my plan; upgrade plan drawer; change card at checkout; payment card form

The drawer the Billing page opens from its Subscription Plan card. The user wants to compare tiers and move the account to one without leaving Billing: a Monthly or Yearly switch over the Free, Pro and Enterprise plan cards, each with its features and one action (the current plan has none). Continue with Pro stacks the Upgrade to Pro drawer on top (what is included, the charge, the payment method and the billing address, then Upgrade); Contact sales closes the drawer.

## When to use

- Use account-change-plan-drawer to change a signed-in account's plan.
- Changing the subscription plan from Billing or from an upgrade prompt anywhere in the console.

## When not to use

- Choosing a plan during sign-up: use `account/account-onboarding-form` (its Plan step).
- Editing only the card on file: use `account/account-payment-method-card`.
- A public pricing page: use the marketing pricing sections in `shell/shell-site`.

## Building blocks

- A. Trigger and actions — `Button` (required)
- B. Drawer — `Drawer` (required)
- C. Drawer panel — `DrawerContent` (required)
- D. Drawer header — `PanelHeader` (required)
- E. Title — `DrawerTitle` (required)
- F. Body — `PanelBody` (required)
- G. Description — `DrawerDescription` (plan drawer)
- H. Billing period — `ToggleGroup` (required)
- I. Plan — `Card` (required)
- J. Divider — `Separator` (required)
- K. Pricing links — `Link` (required)
- L. Sections — `Card` (required)
- M. Field — `Field` (required)
- N. Text value — `Input` (required)
- O. Choice — `Select` (required)
- P. Notices — `Alert` (required)
- Q. Same address — `Checkbox` (required)
- R. Footer — `PanelFooter` (required)
- S. Card brand — `PaymentBrand` (required)
- T. Included features — `PlanFeatureList` (required)
- U. Shortcut keycap — `Kbd` (optional)
- V. New card — `PaymentCardForm` (required)
- Outcomes — through `toast`

What each part takes: [account-change-plan-drawer/api.md](account-change-plan-drawer/api.md#building-blocks).

## Data

The block takes its plans and prices through props and emits the upgrade; it fetches nothing and charges nothing. `ChangePlanDrawerProps`, `ChangePlanDrawerPlan`, `ChangePlanDrawerCharges`, `ChangePlanDrawerAddress`, `ChangePlanDrawerCard` (the `PaymentCardFormValue` of `@aziontech/ui/payment-card-form`: number and code in digits, expiry as MM/YY, country as an ISO code) and `ChangePlanDrawerUpgrade` are exported from `account-change-plan-drawer.vue`, and `sample.ts` holds the tiers, the Pro allowance, the charges, the account address and the card on file the preview passes. The page never imports it. `sample-requests.ts` answers Upgrade in the preview the way your app does.

| Prop | Type | What it does |
| --- | --- | --- |
| `plans` | `ChangePlanDrawerPlan[]` | The tiers in the plan drawer, each with its price per billing period, its features and what its button does. Left out, the plan drawer shows No plans to compare. |
| `upgradeFeatures` | `ChangePlanDrawerFeature[]` | What's included in the upgrade drawer; left out, the list is hidden. |
| `charges` | `Record<ChangePlanDrawerPeriod, ChangePlanDrawerCharges>` | The Summary rows, the Total and Due today per billing period. Left out, the card says that the price is not available yet. |
| `accountAddress` | `ChangePlanDrawerAddress` | The account address the billing address starts from. Left out, the fields start blank and the same-address checkbox is hidden. |
| `cardLast4` | `string` | The last four digits of the card on file. Left out or empty, the row says No card on file with Add card, and Upgrade opens the card form first. |
| `cardBrand` | `PaymentBrandId` | The brand of the card on file (`visa` by default), as the plate before its digits. |
| `open` | `boolean` (`v-model:open`) | The plan drawer. |
| `upgradeOpen` | `boolean` (`v-model:upgrade-open`) | The upgrade drawer. |
| `terms` | `boolean` | The checkout step: the charge card adds Due today and Upgrade requires the terms checkbox. |
| `loading` | `boolean` | The upgrade request is in flight; when it ends with no `error` and no `declined`, both drawers close and the success toast shows. |
| `declined` | `boolean` | The issuer declined the card: the danger alert over the card form, with focus on the card number. |
| `showTrigger` | `boolean` | Renders the Change plan button (`true` by default); `false` when the app opens the drawer from its own control through `v-model:open`, or pass the `#trigger` slot, whose `open()` opens the plan drawer. |
| `error` | `string` | Why the upgrade failed, in an error toast with Try again; the drawer stays open with the entries kept. |
| `labels` | `ChangePlanDrawerLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `plan-select` | `(event, plan)` | A plan card's action; Continue with Pro also opens the upgrade drawer. |
| `upgrade` | `(event, values)` | Upgrade passed validation: `{ period, card, address }`, `card` is the new card, typed or kept with Update, and `null` for the card on file. Try again in the error toast sends it again. |

| Slot | Props | What it does |
| --- | --- | --- |
| `trigger` | `{ open: () => void }` | Replaces the Change plan button; `open` opens the plan drawer. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { usePlans, useUpgrade } from '@/api'
  import AccountChangePlanDrawer, {
    type ChangePlanDrawerUpgrade
  } from './account-change-plan-drawer.vue'

  const { data } = usePlans()
  const { pending, declined, error, execute } = useUpgrade()
  const upgrade = (_event: Event, values: ChangePlanDrawerUpgrade) => execute(values)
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

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither.

## Do

- Guard unsaved entries: while the upgrade checkout drawer is open and differs from how it opened, it registers with `useLeaveGuard` from `@aziontech/ui/use-leave-guard`, so Cancel, Escape, the overlay and a route change ask before discarding (the unsaved-changes `ConfirmDialog`, as `edit/edit-rule-builder` does). A submit that the page answers by closing the drawer never asks.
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
- **Field labels:** 1 to 3 words, sentence case, no parentheses; put formats in the description: `Address line 2` with `Optional. Apartment, suite or floor.` The card fields' labels, hints and messages come from `PaymentCardForm` and the app's locale catalog.
- **Charge rows:** `Renews on <date>`, `Subtotal`, `Yearly discount`, `Total`.
- **Card on file:** `Ending in 8888`; with none, `No card on file` and `Add card`.
- **Declined card:** `The card was declined, so the account is still on <current plan>. Check the number or use another card, then select Upgrade again.`
- **Unscoped failure:** a toast with Try again: `The upgrade failed. The account is still on <current plan>.` (the plan with `current: true`; Free in the sample), described by `The payment service did not answer. Your entries are kept.`
- **Success:** `The account was upgraded to <plan>.`, the plan whose Continue opened the upgrade (Pro in the sample). The upgrade drawer's title names it the same way. No plan name is written into the block.

## Accessibility

- Each drawer is a dialog labelled by its title; focus moves into it on open and returns to the trigger on close, including when the stacked drawer closes. The upgrade drawer puts focus on the top of its body (`data-autofocus`), not on its first field, so it opens at the order summary with the price in view instead of scrolled down to the payment form.
- Each fieldset has a visually hidden legend (`Payment method`, `Address information`).
- Change moves focus to the card number. After a failed Update or Upgrade, focus moves to the first field in error; after a decline, to the card number, except on a touch screen, where the keyboard would cover the reason.
- The billing period toggle is labelled; a price change is visible text, not color only.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the upgrade drawer from any field, the same as Upgrade, and does nothing while the upgrade runs; Upgrade carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: the Change plan button; it opens the plan drawer on an account that is on Free, Yearly selected. Continue with Pro opens the upgrade drawer, and Upgrade emits `upgrade`; `declined` shows the declined card and `error` the payment service failure.
- Plans: the plan drawer open from the app's own control (`v-model:open`), Yearly selected and the current plan tagged.
- NoCard: no card on file (`cardLast4` empty); the payment row says so with Add card, and Upgrade opens the card form and focuses the number.
- Declined: the issuer declined the card (`declined`); a danger `Alert` over a blank card form, with focus on the number.
- Submitting: the upgrade request runs (`loading`); the fields and secondary buttons lock and Upgrade spins.
- Checkout: the Upgrade to Pro drawer open on its own (`upgradeOpen` and `terms`), as the checkout step: the charge card adds Due today and a note that taxes come from the billing address and the plan renews on the upgrade day; under the address a required `Checkbox` accepts the Terms of Service and the Privacy Policy (each a `Link` in a new tab). Upgrade without it shows `Accept the Terms of Service and the Privacy Policy to upgrade.` on the field and focuses the checkbox; the card and service failures come from `declined` and `error` as in the primary.

## Related

- `account/account-payment-method-card`: the Payment method card on its own, with its editing state.
- `account/account-onboarding-form`: the plan choice during sign-up opens the same upgrade drawer.
- `settings/settings-form` (Profile): the account settings layout Billing shares.

## Variants

- `Default` — primary (the files below)
- `Plans` — Use when the page opens the drawer from its own control: the plan drawer open on Yearly, with the current plan tagged.
- `Checkout` — Use for a checkout that needs the terms: the upgrade drawer adds Due today, the renewal note and a required terms checkbox.
- `NoCard` — Use for an account with no card on file: the payment row offers Add card, and Upgrade opens the card form first.
- `Declined` — Use when the issuer declined the card: a danger alert over a blank card form, with focus on the number.
- `Submitting` — Use while the upgrade request runs: every field and secondary button locks and Upgrade spins.

Each variant is the same screen in another state: `get_block("account/account-change-plan-drawer", { variant })`, or the file under `blocks/account/account-change-plan-drawer/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-change-plan-drawer`, or read every file on [account-change-plan-drawer/code.md](account-change-plan-drawer/code.md).

- `blocks/account/account-change-plan-drawer/account-change-plan-drawer.vue` (`Default`)
- `blocks/account/account-change-plan-drawer/sample.ts`
- `blocks/account/account-change-plan-drawer/sample-requests.ts`
- `blocks/account/account-change-plan-drawer/change-plan-card.ts`
- `blocks/account/account-change-plan-drawer/change-plan-drawer-copy.ts`
- `blocks/account/account-change-plan-drawer/parts/change-plan-compare.vue`
- `blocks/account/account-change-plan-drawer/parts/upgrade-address-card.vue`
- `blocks/account/account-change-plan-drawer/parts/upgrade-charge-card.vue`
- `blocks/account/account-change-plan-drawer/parts/upgrade-footer.vue`
- `blocks/account/account-change-plan-drawer/parts/upgrade-included.vue`
- `blocks/account/account-change-plan-drawer/parts/upgrade-payment-card.vue`
- `blocks/account/account-change-plan-drawer/parts/upgrade-terms-field.vue`
- `blocks/account/account-change-plan-drawer/parts/upgrade-leave-dialog.vue`
- `blocks/account/account-change-plan-drawer/composables/use-upgrade-card.ts`
