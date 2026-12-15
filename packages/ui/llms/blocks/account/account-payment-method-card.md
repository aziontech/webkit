# AccountPaymentMethodCard (`account/account-payment-method-card`)

> The Payment method card of the Upgrade to Pro drawer: the card on file as one bordered row with the Visa plate, the last four digits and a Change action, which swaps the row for the card form until Cancel or Update. The drawer disables it while the upgrade is submitting. The form's values are a `v-model`, `v-model:dirty` reports a changed form, and while editing `useLeaveGuard` asks before a route change drops it. Built from `Card`, `PaymentCardForm` (number, expiry and security code, name on card, country), `Alert`, `Button`, `ConfirmDialog` and `PaymentBrand` (the monochrome card-brand plate in theme tokens).

- Surface: app
- Source: `blocks/account/account-payment-method-card/account-payment-method-card.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-payment-method-card")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [PaymentBrand](../../components/payment-brand.md), [PaymentCardForm](../../components/payment-card-form.md), `use-escape-to-cancel`, `use-leave-guard`
- Skills: `azion-ui-form`, `azion-ui-errors`

## Asked as

payment method; credit card form; card on file; change card; update payment method; card details; método de pagamento; cartão de crédito; dados do cartão; payment method card; update card; alterar cartão; card entry form; payment card form

The Payment method card of the Upgrade to Pro drawer. The user needs to confirm which card will be charged and, if needed, replace it without leaving the upgrade: the card on file shows as one row (brand plate, last four digits, Change), and Change swaps the row for the card form until Cancel or Update. The drawer disables it while the upgrade submits.

## When to use

- Use account-payment-method-card inside a checkout or billing drawer to replace the card on file; it is a card, not a page.
- Inside a checkout or upgrade drawer where a card on file may need replacing.
- Wherever a card on file is replaced in place. On Billing, Add payment method in the Payment methods tab leads to this form (the Editing state).

## When not to use

- The whole plan change: use `account/account-change-plan-drawer`, which contains this card.
- A first card entry during sign-up with no card on file: render the form directly (the Editing state) without the Change row.

## Building blocks

### A. Section — `Card` (required)

`title="Payment method"`, flush; the row or the form lives in its content.

### B. Actions — `Button` (required)

`Change` (outlined, small) on the row; `Cancel` (outlined) and `Update` (primary) under the form, stacked below `sm`. All disabled while the parent submits.

### C. Card fields — `PaymentCardForm` (required)

The card entry, in the order people read a card: number; expiration date and security code side by side; name on card; country or region. It owns the fields, their masks, the brand plate in the number field, the `cc-*` autocomplete, the checks (card number, expiry in the future, code length for the brand, name present) and their messages. The block binds it with `v-model`, calls its `validate()` on Update and `focus()` when Change opens the form, and never repeats a field or a message of its own.

### D. Notices — `Alert` (required)

The PCI notice, `severity="info"`, `size="small"`, under the fields. A declined card (the `error` prop) adds a `danger` `Alert` at the top of the form with the message.

### E. Card brand — `PaymentBrand` (required)

The plate before `Ending in 8888`, `brand` as the payment API returns it. It is named after the brand (`Visa`) because the row text says only the last four digits.

### F. Unsaved changes — `ConfirmDialog` (required)

The leave guard's dialog, bound with `v-bind="leaveGuard.dialogProps.value"`: a route change while the open form is dirty asks first, with Keep editing (`ghost`, focused) and Discard (`danger`).

## Data

The block takes the card on file through props and emits the new card; it fetches nothing and never sends card data itself. `PaymentMethodCardCard`, `PaymentMethodCardValues` (the `PaymentCardFormValue` of `@aziontech/ui/payment-card-form`: number and code in digits, expiry as MM/YY, country as an ISO code or empty) and `PaymentMethodCardProps` are exported from `account-payment-method-card.vue`, and `sample.ts` holds the sample card the block renders when `card` is left out.

| Prop       | Type                          | What it does                                                                                  |
| ---------- | ----------------------------- | --------------------------------------------------------------------------------------------- |
| `card`     | `PaymentMethodCardCard`       | The card on file: `brand` for `PaymentBrand` and the `last4` digits.                          |
| `editing`  | `boolean` (`v-model:editing`) | The form is open. Change sets it; Cancel clears it; set it to `false` once the card is saved. |
| `disabled` | `boolean`                     | Disables Change and the form, for example while the hosting drawer submits.                   |
| `loading`  | `boolean`                     | The new card is being saved: Update spins and the form is locked.                             |
| `error`    | `string`                      | Why the card was not changed (a decline), in a danger `Alert` at the top of the form.         |

| Model           | Type                      | What it does                                                                                                           |
| --------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `v-model`       | `PaymentMethodCardValues` | The form's values as the person types them; Change resets them to blank. Never persist it: it holds the raw card data. |
| `v-model:dirty` | `boolean`                 | True while the open form differs from the blank card it opened with. The block writes it; the parent only reads it.    |

While the form is open, the block registers `useLeaveGuard` (`@aziontech/ui/use-leave-guard`): a route change with a changed form opens the unsaved-changes `ConfirmDialog` (Keep editing or Discard). It needs `installLeaveGuard(router)` once in the app; Cancel and Escape close the form without asking.

| Event    | Payload                                              | When                                        |
| -------- | ---------------------------------------------------- | ------------------------------------------- |
| `submit` | `(event, { number, expiry, code, holder, country })` | Update, once every field passes validation. |

To go live, hand the values to the payment partner's SDK and pass the result back:

```vue
<script setup lang="ts">
  import AccountPaymentMethodCard, {
    type PaymentMethodCardValues
  } from './account-payment-method-card.vue'

  const editing = ref(false)
  const dirty = ref(false)
  const { card, saving, error, save } = usePaymentMethod()
  const declined =
    'The card was declined, so the payment method was not changed. Check the number or use another card.'

  const onSubmit = async (event: Event, values: PaymentMethodCardValues) => {
    if (await save(values)) editing.value = false
  }
</script>

<template>
  <AccountPaymentMethodCard
    v-model:editing="editing"
    v-model:dirty="dirty"
    :card="card"
    :loading="saving"
    :error="error ? declined : ''"
    @submit="onSubmit"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Show only the last four digits of the card on file.
- Reset the form to blank on every Change; never prefill card data.
- Validate on Update with `PaymentCardForm`'s `validate()`: required fields carry the Required marker from the start; on a failed Update, empty fields and malformed numbers take the red invalid state with a message that says what to enter.

## Don't

- Don't draw the brand plate by hand or as a raster image; `PaymentBrand` draws it in theme tokens.
- Don't toast a card error; a declined or invalid card is an `Alert` in this card plus the field's invalid state.

## Copy

- **Translate or reword through `labels`:** every string lives in `payment-method-card-copy.ts`; pass `labels` with any key (`{ change: 'Alterar' }`) to replace it.
- **Row:** `Ending in 8888`. **Actions:** `Change`, `Cancel`, `Update`.
- **Card fields:** `PaymentCardForm` brings its own labels, hints and messages (`Card number`, `Expiration date`, `Security code`, `Name on card`, `Country or region`; `This field is required.`, `Enter a valid card number.`), translated through the app's locale catalog, not through this block's `labels`.
- **Decline:** `The card was declined, so the payment method was not changed. Check the number or use another card.`
- **Notice:** one sentence: `Sensitive data is handled by a PCI-compliant payment partner.`

## Accessibility

- The brand plate is an image named after the brand, so the row reads `Visa, Ending in 8888`; set `decorative` on it only when the row text already names the brand.
- Autocomplete tokens let password managers and browsers fill the card.
- When Change opens the form, focus moves to the card number; a failed Update focuses the first field in error; on Cancel or Update, focus returns to Change.

## States

- Default: the card on file (`card`) as one row with Change.
- Editing: after Change (`editing`), `PaymentCardForm` over the PCI notice, with Cancel and Update. Update validates every field, focuses the first one in error and emits `submit`; `error` shows the decline. Once a field changes, `dirty` turns true and leaving the route asks first.
- Disabled: while the upgrade submits (`disabled`), the Change action is disabled.

## Related

- `account/account-change-plan-drawer`: the upgrade drawer that hosts this card.
- `state/state-form-validation`: how the card form's client and server errors render.

## Variants

- `Default` — primary (the files below)
- `Editing` — After Change: `PaymentCardForm` (card number, expiry and security code, name on card, country) over the PCI notice, with Cancel and Update stacked below sm.
- `Disabled` — While the upgrade submits, the Change action is disabled.

Each variant is the same screen in another state: `get_block("account/account-payment-method-card", { variant })`, or the file under `blocks/account/account-payment-method-card/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add account/account-payment-method-card`.

- `blocks/account/account-payment-method-card/account-payment-method-card.vue` (`Default`)
- `blocks/account/account-payment-method-card/sample.ts`
- `blocks/account/account-payment-method-card/payment-method-card-copy.ts`
- `blocks/account/account-payment-method-card/use-account-payment-method-card.ts`
- `blocks/account/account-payment-method-card/parts/card-on-file.vue`
- `blocks/account/account-payment-method-card/parts/payment-method-form.vue`
