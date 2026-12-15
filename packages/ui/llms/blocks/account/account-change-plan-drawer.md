# AccountChangePlanDrawer (`account/account-change-plan-drawer`)

> The Change plan drawer the Billing page opens from its Subscription Plan card: a Monthly or Yearly switch over the Free, Pro and Enterprise plan `Card`s stacked one to a row, each headed by its plan name with the price in tabular figures, its feature list and one action (none on the current plan, which carries the Current plan tag), on an account that is on Free. Continue with Pro opens the Upgrade to Pro drawer on top of it (its title and toasts name the plans from `plans`, never a hard-coded tier; the Change plan button is the default `#trigger`, hidden with `showTrigger: false` when the app opens the drawer with `v-model:open`), with what is included as a `PlanFeatureList`, and Contact sales closes it. In the upgrade drawer Change opens a `PaymentCardForm` (card number, expiry and security code, name on card, country), checked before Update and Upgrade; a declined card lands in an `Alert` over it with focus on the number, and a payment-service failure raises an error toast with Retry. Built from `Drawer`, `PanelHeader`, `PanelBody`, `ToggleGroup`, `Card`, `Tag`, `PlanFeatureList`, `PaymentCardForm` and `Button`; a route change or a dismissal with typed entries asks first through `useLeaveGuard`.

- Surface: app
- Source: `blocks/account/account-change-plan-drawer/account-change-plan-drawer.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-change-plan-drawer")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [ConfirmDialog](../../components/confirm-dialog.md), `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [Field](../../components/field.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [Link](../../components/link.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PaymentBrand](../../components/payment-brand.md), [PaymentCardForm](../../components/payment-card-form.md), [PlanFeatureList](../../components/plan-feature-list.md), [Select](../../components/select.md), [Separator](../../components/separator.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), `use-leave-guard`, `use-shortcuts`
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

### A. Trigger and actions — `Button` (required)

`Change plan` (outlined) opens the drawer. A page that already has its own Change plan control (the Billing page's Subscription Plan card) passes `:show-trigger="false"` and opens the drawer through `v-model:open`, so the page shows one Change plan button, never two. In each plan card one large action in the card footer: the upgrade is `primary`, the rest `outline`. The current plan shows no button, because its `Current plan` tag already says so (OD-1129-8). In the upgrade drawer: Change, Cancel and Update on the payment method, and the footer's Cancel and Upgrade (`type="submit"`, `:loading` while submitting).

### B. Drawer — `Drawer` (required)

Two drawers, both `side="end"`, `size="large"`. The upgrade drawer opens on top of the plan drawer and, on success, closes both. Each reset to Yearly and to the account's address when reopened.

### C. Drawer panel — `DrawerContent` (required)

The panel that holds header, body and footer, with an accessible name taken from its title. It mounts each drawer at the document root, so the upgrade drawer stacks over the plan drawer, and dims the page behind it with its own overlay.

### D. Drawer header — `PanelHeader` (required)

Holds the title at the top of each drawer, and the drawer adds its close button at the end, so the drawer can be left without scrolling to the footer.

### E. Title — `DrawerTitle` (required)

Names the task: `Change plan`, `Upgrade to Pro`. It labels the drawer for assistive technology.

### F. Body — `PanelBody` (required)

The scrolling body of each drawer, between header and footer. Its layout follows the drawer's own width (`@container` on the body, `@md` / `@3xl` variants), never the viewport: a large drawer is 40% of the screen, at least 512px, so the plan cards stack one to a row, Free, Pro, Enterprise, each the full width of the body, and from the `@md` container width a card splits into the price and its details at the start and the feature list beside it (a two-to-a-row grid leaves the third tier alone on its row and squeezes every card), the upgrade body opens on the charge (plan, period and total) and lists What's included after the form, so what you pay is on the first screen, and the two-field form rows start at `@md`. A wider surface gets What's included as a side column at the end at `@3xl`; below `@md` each plan card puts the features under the price.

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

Each control of the address (country, postal code, state, city, line 2) sits in a `Field` with its `Field.Label`.

### N. Text value — `Input` (required)

The address lines, with `postal-code`, `address-line1` and `address-line2` autocomplete.

### O. Choice — `Select` (required)

Country and state.

### P. Notices — `Alert` (required)

`severity="info"`, `size="small"`, under the card fields: the data goes to a PCI-compliant partner. A declined card adds a `danger` `Alert` at the top of the Payment method card and focus moves to the card number; the decline is about the whole card, so no field turns invalid.

### Q. Same address — `Checkbox` (required)

`Use the same information as my account`, checked by default; unchecking clears the address fields for a different billing address.

### R. Footer — `PanelFooter` (required)

Cancel and Upgrade, side by side from `md`, full width below.

### S. Card brand — `PaymentBrand` (required)

The plate before the card on file in the Payment method section, named after the brand; after Update it shows the brand `PaymentCardForm` detected.

### T. Included features — `PlanFeatureList` (required)

What's included in the upgrade drawer, under its visible heading: one check per feature, with the usage allowance as the label and the overage price as its description. Do not hand-write the list with your own check icons. The plan cards use the same `PlanFeatureList`, so every feature list in the flow reads the same.

### U. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ Enter to submit, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

### V. New card — `PaymentCardForm` (required)

After Change, the new card in the order people read a card: number; expiration date and security code side by side; name on card; country or region. It owns the fields, the masks, the brand plate in the number field, the `cc-*` autocomplete, the checks and their messages. Update and Upgrade call its `validate()`, Change and a decline call its `focus()`, and the brand it detects becomes the plate of the card on file once Update keeps the card.

### Toasts — through `toast`

A failure no section owns (the payment service did not answer) is `toast.error` with Retry, and the drawer stays open with the entries kept; a successful upgrade closes both drawers and toasts `The account was upgraded to Pro.` This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its plans and prices through props and emits the upgrade; it fetches nothing and charges nothing. `ChangePlanDrawerProps`, `ChangePlanDrawerPlan`, `ChangePlanDrawerCharges`, `ChangePlanDrawerAddress`, `ChangePlanDrawerCard` (the `PaymentCardFormValue` of `@aziontech/ui/payment-card-form`: number and code in digits, expiry as MM/YY, country as an ISO code) and `ChangePlanDrawerUpgrade` are exported from `account-change-plan-drawer.vue`, and `sample.ts` holds the sample tiers, the Pro allowance, the charges, the account address and the card on file the block renders when a prop is left out.

| Prop              | Type                                                      | What it does                                                                                                                                                                                              |
| ----------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plans`           | `ChangePlanDrawerPlan[]`                                  | The tiers in the plan drawer, each with its price per billing period, its features and what its button does.                                                                                              |
| `upgradeFeatures` | `ChangePlanDrawerFeature[]`                               | What's included in the upgrade drawer.                                                                                                                                                                    |
| `charges`         | `Record<ChangePlanDrawerPeriod, ChangePlanDrawerCharges>` | The Summary rows, the Total and Due today per billing period.                                                                                                                                             |
| `accountAddress`  | `ChangePlanDrawerAddress`                                 | The account address the billing address starts from.                                                                                                                                                      |
| `cardLast4`       | `string`                                                  | The last four digits of the card on file.                                                                                                                                                                 |
| `open`            | `boolean` (`v-model:open`)                                | The plan drawer.                                                                                                                                                                                          |
| `upgradeOpen`     | `boolean` (`v-model:upgrade-open`)                        | The upgrade drawer.                                                                                                                                                                                       |
| `terms`           | `boolean`                                                 | The checkout step: the charge card adds Due today and Upgrade requires the terms checkbox.                                                                                                                |
| `loading`         | `boolean`                                                 | The upgrade request is in flight; when it ends with no `error` and no `declined`, both drawers close and the success toast shows.                                                                         |
| `declined`        | `boolean`                                                 | The issuer declined the card: the danger alert over the card form, with focus on the card number.                                                                                                         |
| `showTrigger`     | `boolean`                                                 | Renders the Change plan button (`true` by default); `false` when the app opens the drawer from its own control through `v-model:open`, or pass the `#trigger` slot, whose `open()` opens the plan drawer. |
| `error`           | `string`                                                  | Why the upgrade failed, in an error toast with Retry; the drawer stays open with the entries kept.                                                                                                        |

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
- **Card on file:** `Ending in 8888`.
- **Declined card:** `The card was declined, so the account is still on <current plan>. Check the number or use another card, then select Upgrade again.`
- **Unscoped failure:** a toast with Retry: `The upgrade failed. The account is still on <current plan>.` (the plan with `current: true`; Free in the sample), described by `The payment service did not answer. Your entries are kept.`
- **Success:** `The account was upgraded to <plan>.`, the plan whose Continue opened the upgrade (Pro in the sample). The upgrade drawer's title names it the same way. No plan name is written into the block.

## Accessibility

- Each drawer is a dialog labelled by its title; focus moves into it on open and returns to the trigger on close, including when the stacked drawer closes. The upgrade drawer puts focus on the top of its body (`data-autofocus`), not on its first field, so it opens at the order summary with the price in view instead of scrolled down to the payment form.
- Each fieldset has a visually hidden legend (`Payment method`, `Address information`).
- Change moves focus to the card number. After a failed Update or Upgrade, focus moves to the first field in error; after a decline, to the card number.
- The billing period toggle is labelled; a price change is visible text, not color only.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the upgrade drawer from any field, the same as Upgrade, and does nothing while the upgrade runs; Upgrade carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: the Change plan button; it opens the plan drawer on an account that is on Free, Yearly selected. Continue with Pro opens the upgrade drawer, and Upgrade emits `upgrade`; `declined` shows the declined card and `error` the payment service failure.
- Checkout: the Upgrade to Pro drawer open on its own (`upgradeOpen` and `terms`), as the checkout step: the charge card adds Due today and a note that taxes come from the billing address and the plan renews on the upgrade day; under the address a required `Checkbox` accepts the Terms of Service and the Privacy Policy (each a `Link` in a new tab). Upgrade without it shows `Accept the Terms of Service and the Privacy Policy to upgrade.` on the field and focuses the checkbox; the card and service failures come from `declined` and `error` as in the primary.

## Related

- `account/account-payment-method-card`: the Payment method card on its own, with its editing state.
- `account/account-onboarding-form`: the plan choice during sign-up opens the same upgrade drawer.
- `settings/settings-form` (Profile): the account settings layout Billing shares.

## Variants

- `Default` — primary (the files below)
- `Checkout` — The Upgrade to Pro drawer opened at checkout: the charge with Due today and the renewal and tax note, the payment method, the billing address, and a required terms Checkbox with Terms of Service and Privacy Policy links; Upgrade without it marks the checkbox invalid and focuses it.

Each variant is the same screen in another state: `get_block("account/account-change-plan-drawer", { variant })`, or the file under `blocks/account/account-change-plan-drawer/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add account/account-change-plan-drawer`.

- `blocks/account/account-change-plan-drawer/account-change-plan-drawer.vue` (`Default`)
- `blocks/account/account-change-plan-drawer/sample.ts`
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
