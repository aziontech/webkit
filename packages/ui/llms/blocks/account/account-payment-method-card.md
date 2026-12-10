# AccountPaymentMethodCard (`account/account-payment-method-card`)

> The Payment method card of the Upgrade to Pro drawer: the card on file as one bordered row with the Visa plate, the last four digits and a Change action, which swaps the row for the card form until Cancel or Update. The drawer disables it while the upgrade is submitting. Built from `Card`, `Field` with `Input` and `Select`, `Alert`, `Button` and `PaymentBrand` (the monochrome card-brand plate in theme tokens).

- Surface: app
- Source: `blocks/account/account-payment-method-card/account-payment-method-card.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-payment-method-card")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [Field](../../components/field.md), [Input](../../components/input.md), [PaymentBrand](../../components/payment-brand.md), [Select](../../components/select.md), `use-escape-to-cancel`
- Skills: `azion-ui-form`, `azion-ui-errors`

## Asked as

payment method; credit card form; card on file; change card; update payment method; card details; método de pagamento; cartão de crédito; dados do cartão; payment method card; update card; alterar cartão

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

### C. Fields — `Field` (required)

One per value, each with its `Field.Label` linked by `for` to the control, inside a `fieldset` with a hidden legend. `Field.Description` carries the format guidance (`Month and year, as MM/YY.`, `3 or 4 digits on the back.`) and swaps it for the error after Update.

### D. Text inputs — `Input` (required)

Cardholder (`cc-name`), number (`cc-number`), expiry (`cc-exp`) and security code (`cc-csc`), the last three with `inputmode="numeric"`.

### E. Country — `Select` (required)

Country or region. It starts empty on a blank card (selects start empty); the person selects it.

### F. Notices — `Alert` (required)

The PCI notice, `severity="info"`, `size="small"`, under the fields. A declined card (the `error` prop) adds a `danger` `Alert` at the top of the form with the message.

### G. Card brand — `PaymentBrand` (required)

The plate before `Ending in 8888`, `brand` as the payment API returns it. It is named after the brand (`Visa`) because the row text says only the last four digits.

## Data

The block takes the card on file through props and emits the new card; it fetches nothing and never sends card data itself. `PaymentMethodCardCard`, `PaymentMethodCardValues` and `PaymentMethodCardProps` are exported from `account-payment-method-card.vue`, and `sample.ts` holds the sample card the block renders when `card` is left out.

| Prop       | Type                          | What it does                                                                                  |
| ---------- | ----------------------------- | --------------------------------------------------------------------------------------------- |
| `card`     | `PaymentMethodCardCard`       | The card on file: `brand` for `PaymentBrand` and the `last4` digits.                          |
| `editing`  | `boolean` (`v-model:editing`) | The form is open. Change sets it; Cancel clears it; set it to `false` once the card is saved. |
| `disabled` | `boolean`                     | Disables Change and the form, for example while the hosting drawer submits.                   |
| `loading`  | `boolean`                     | The new card is being saved: Update spins and the form is locked.                             |
| `error`    | `string`                      | Why the card was not changed (a decline), in a danger `Alert` at the top of the form.         |

| Event    | Payload                                              | When                                        |
| -------- | ---------------------------------------------------- | ------------------------------------------- |
| `submit` | `(event, { holder, country, number, expiry, code })` | Update, once every field passes validation. |

To go live, hand the values to the payment partner's SDK and pass the result back:

```vue
<script setup lang="ts">
  import AccountPaymentMethodCard, {
    type PaymentMethodCardValues
  } from './account-payment-method-card.vue'

  const editing = ref(false)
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
- Validate on Update: required fields carry the Required marker from the start; on a failed Update, empty fields and malformed numbers take the red invalid state with a message that says what to enter.

## Don't

- Don't draw the brand plate by hand or as a raster image; `PaymentBrand` draws it in theme tokens.
- Don't toast a card error; a declined or invalid card is an `Alert` in this card plus the field's invalid state.

## Copy

- **Translate or reword through `labels`:** every string lives in `payment-method-card-copy.ts`; pass `labels` with any key (`{ change: 'Alterar' }`) to replace it.
- **Row:** `Ending in 8888`. **Actions:** `Change`, `Cancel`, `Update`.
- **Labels:** 1 to 3 words, sentence case, no parentheses: `Cardholder name`, `Country or region`, `Card number`, `Expiration date`, `Security code`. The format goes in the description: `Month and year, as MM/YY.`, `3 or 4 digits on the back.`
- **Field errors:** what is wrong and what to do: `This field is required.`, `Enter the month and year as MM/YY.`, `Enter the 3 or 4 digits on the back of the card.`
- **Decline:** `The card was declined, so the payment method was not changed. Check the number or use another card.`
- **Notice:** one sentence: `Sensitive data is handled by a PCI-compliant payment partner.`

## Accessibility

- The brand plate is an image named after the brand, so the row reads `Visa, Ending in 8888`; set `decorative` on it only when the row text already names the brand.
- Autocomplete tokens let password managers and browsers fill the card.
- When Change opens the form, move focus to the first field; on Cancel or Update, back to Change.

## States

- Default: the card on file (`card`) as one row with Change.
- Editing: after Change (`editing`), the card form over the PCI notice, with Cancel and Update. Update validates every field, focuses the first one in error and emits `submit`; `error` shows the decline.
- Disabled: while the upgrade submits (`disabled`), the Change action is disabled.

## Related

- `account/account-change-plan-drawer` — the upgrade drawer that hosts this card.
- `state/state-form-validation` — how the card form's client and server errors render.

## Variants

- `Default` — primary (the code below)
- `Editing` — After Change: cardholder, country, number, expiry and security code over the PCI notice, with Cancel and Update stacked below sm.
- `Disabled` — While the upgrade submits, the Change action is disabled.

Each variant is the same screen in another state: `get_block("account/account-payment-method-card", { variant })`, or the file under `blocks/account/account-payment-method-card/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import { computed } from 'vue'

  import CardOnFile from './parts/card-on-file.vue'
  import PaymentMethodForm from './parts/payment-method-form.vue'
  import { PAYMENT_METHOD_CARD_COPY, type PaymentMethodCardCopy } from './payment-method-card-copy'
  import { sampleCard } from './sample'
  import { useAccountPaymentMethodCard } from './use-account-payment-method-card'

  /** The card on file, as the payment API returns it. */
  export interface PaymentMethodCardCard {
    /** Card brand id, drawn by PaymentBrand (visa, mastercard, amex...). */
    brand: string
    /** The last four digits of the card number. */
    last4: string
  }

  /** What Update sends: the new card as the person typed it. */
  export interface PaymentMethodCardValues {
    /** Cardholder name. */
    holder: string
    /** Country or region; undefined until the person picks one. */
    country: string | undefined
    /** Card number, digits only. */
    number: string
    /** Expiration date as MM/YY. */
    expiry: string
    /** Security code. */
    code: string
  }

  /** The card's own copy; any key replaces the English default. */
  export type PaymentMethodCardLabels = Partial<PaymentMethodCardCopy>

  export interface PaymentMethodCardProps {
    /** The card on file. Left out, the sample renders. */
    card?: PaymentMethodCardCard
    /** Disables Change and the form, for example while the hosting drawer submits. */
    disabled?: boolean
    /** The new card is being saved: Update spins and the form is locked. */
    loading?: boolean
    /** Why the card was not changed (a decline), shown in a danger alert at the top of the form. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: PaymentMethodCardLabels
  }

  const props = withDefaults(defineProps<PaymentMethodCardProps>(), {
    card: undefined,
    disabled: false,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: PaymentMethodCardValues]
  }>()

  const editingCard = defineModel<boolean>('editing', { default: false })

  const copy = computed<PaymentMethodCardCopy>(() => ({
    ...PAYMENT_METHOD_CARD_COPY,
    ...props.labels
  }))

  const cardOnFile = computed<PaymentMethodCardCard>(() => props.card ?? sampleCard)

  const {
    form: cardForm,
    errors: cardErrors,
    startEditing,
    cancelEditing,
    submitValues
  } = useAccountPaymentMethodCard(editingCard, () => props.disabled || props.loading, copy)

  const updateCard = (event: Event) => {
    const values = submitValues()
    if (values) emit('submit', event, values)
  }
</script>

<template>
  <Card
    :title="copy.title"
    :padded="false"
    class="w-full max-w-(--layout-measure-form)"
  >
    <template #default>
      <div class="flex flex-col gap-(--spacing-lg) px-(--spacing-lg) py-(--spacing-lg)">
        <CardOnFile
          v-if="!editingCard"
          :card="cardOnFile"
          :disabled="disabled"
          :labels="labels"
          @change="startEditing"
        />
        <PaymentMethodForm
          v-else
          :form="cardForm"
          :errors="cardErrors"
          :disabled="disabled"
          :loading="loading"
          :error="error"
          :labels="labels"
          @submit="updateCard"
          @cancel="cancelEditing"
        />
      </div>
    </template>
  </Card>
</template>
```

## `sample.ts`

```ts
import type { PaymentMethodCardCard } from './account-payment-method-card.vue'

export const sampleCard: PaymentMethodCardCard = { brand: 'visa', last4: '8888' }
```

## `payment-method-card-copy.ts`

```ts
export const PAYMENT_METHOD_CARD_COPY = {
  title: 'Payment method',
  endingIn: (last4: string) => `Ending in ${last4}`,
  change: 'Change',
  changeDisabledReason: 'You can change the card once the current request finishes.',

  formLabel: 'Change payment method',
  legend: 'Payment method',
  holder: 'Cardholder name',
  holderPlaceholder: 'Jane A. Doe',
  country: 'Country or region',
  countryPlaceholder: 'Select an option',
  countryBrazil: 'Brazil',
  countryCanada: 'Canada',
  countryGermany: 'Germany',
  countryJapan: 'Japan',
  countryUnitedKingdom: 'United Kingdom',
  countryUnitedStates: 'United States',
  number: 'Card number',
  expiry: 'Expiration date',
  expiryPlaceholder: 'MM / YY',
  expiryHint: 'Month and year, as MM/YY.',
  code: 'Security code',
  codeHint: '3 or 4 digits on the back.',
  pciNotice: 'Sensitive data is handled by a PCI-compliant payment partner.',
  cancel: 'Cancel',
  update: 'Update',

  required: 'This field is required.',
  numberInvalid: 'Enter the 12 to 19 digits on the front of the card.',
  expiryInvalid: 'Enter the month and year as MM/YY.',
  codeInvalid: 'Enter the 3 or 4 digits on the back of the card.'
}

export type PaymentMethodCardCopy = typeof PAYMENT_METHOD_CARD_COPY
```

## `use-account-payment-method-card.ts`

```ts
import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
import { type MaybeRefOrGetter, nextTick, reactive, type Ref, toValue, watch } from 'vue'

import type { PaymentMethodCardValues } from './account-payment-method-card.vue'
import type { PaymentMethodCardCopy } from './payment-method-card-copy'

/** A card field that is checked before Update. */
export type PaymentMethodCardField = 'holder' | 'number' | 'expiry' | 'code'

/** The message under each checked field; empty while the field is valid. */
export type PaymentMethodCardErrors = Record<PaymentMethodCardField, string>

export const paymentCardFieldIds: Record<PaymentMethodCardField, string> = {
  holder: 'card-holder',
  number: 'card-number',
  expiry: 'card-expiry',
  code: 'card-code'
}

const blankCard = (): PaymentMethodCardValues => ({
  holder: '',
  country: undefined,
  number: '',
  expiry: '',
  code: ''
})

const cardErrorsOf = (
  form: PaymentMethodCardValues,
  copy: PaymentMethodCardCopy
): PaymentMethodCardErrors => {
  const digits = form.number.replace(/\D/g, '')
  const code = form.code.trim()
  return {
    holder: form.holder.trim() ? '' : copy.required,
    number: !digits
      ? copy.required
      : digits.length >= 12 && digits.length <= 19
        ? ''
        : copy.numberInvalid,
    expiry: !form.expiry.trim()
      ? copy.required
      : /^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(form.expiry.trim())
        ? ''
        : copy.expiryInvalid,
    code: !code ? copy.required : /^\d{3,4}$/.test(code) ? '' : copy.codeInvalid
  }
}

export interface UseAccountPaymentMethodCardReturn {
  /** The new card as the person types it. */
  form: PaymentMethodCardValues
  /** The message under each checked field. */
  errors: PaymentMethodCardErrors
  /** Opens a blank form and focuses its first field. */
  startEditing: () => void
  /** Closes the form without saving. */
  cancelEditing: () => void
  /** Checks the form; returns the cleaned values, or null and focuses the first invalid field. */
  submitValues: () => PaymentMethodCardValues | null
}

export function useAccountPaymentMethodCard(
  editing: Ref<boolean>,
  locked: () => boolean,
  copy: MaybeRefOrGetter<PaymentMethodCardCopy>
): UseAccountPaymentMethodCardReturn {
  const form = reactive(blankCard())
  const errors = reactive<PaymentMethodCardErrors>({
    holder: '',
    number: '',
    expiry: '',
    code: ''
  })

  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const clearErrors = () => {
    Object.assign(errors, { holder: '', number: '', expiry: '', code: '' })
  }

  const validate = () => {
    Object.assign(errors, cardErrorsOf(form, toValue(copy)))
    const first = (Object.keys(paymentCardFieldIds) as PaymentMethodCardField[]).find(
      (field) => errors[field]
    )
    if (first) focusById(paymentCardFieldIds[first])
    return !first
  }

  const startEditing = () => {
    Object.assign(form, blankCard())
    clearErrors()
    editing.value = true
    focusById(paymentCardFieldIds.holder)
  }

  const cancelEditing = () => {
    clearErrors()
    editing.value = false
  }

  useEscapeToCancel(cancelEditing, { enabled: () => editing.value && !locked() })

  watch(editing, (next, previous) => {
    if (!next && previous) focusById('card-change')
  })

  const submitValues = () => {
    if (!validate()) return null
    return {
      holder: form.holder.trim(),
      country: form.country,
      number: form.number.replace(/\D/g, ''),
      expiry: form.expiry.trim(),
      code: form.code.trim()
    }
  }

  return { form, errors, startEditing, cancelEditing, submitValues }
}
```

## `parts/card-on-file.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import { computed } from 'vue'

  import type { PaymentMethodCardCard } from '../account-payment-method-card.vue'
  import { PAYMENT_METHOD_CARD_COPY, type PaymentMethodCardCopy } from '../payment-method-card-copy'

  export interface CardOnFileProps {
    /** The card on file. */
    card: PaymentMethodCardCard
    /** Disables Change. */
    disabled?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PaymentMethodCardCopy>
  }

  const props = withDefaults(defineProps<CardOnFileProps>(), {
    disabled: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    change: [event: MouseEvent]
  }>()

  const copy = computed<PaymentMethodCardCopy>(() => ({
    ...PAYMENT_METHOD_CARD_COPY,
    ...props.labels
  }))
</script>

<template>
  <div class="flex min-h-14 flex-wrap items-center gap-(--spacing-md)">
    <PaymentBrand :brand="card.brand" />
    <p class="min-w-0 flex-1 text-label-md text-(--text-default)">
      {{ copy.endingIn(card.last4) }}
    </p>
    <Button
      id="card-change"
      :label="copy.change"
      variant="outline"
      size="small"
      :disabled="disabled"
      :disabled-reason="copy.changeDisabledReason"
      @click="(event: MouseEvent) => emit('change', event)"
    />
  </div>
</template>
```

## `parts/payment-method-form.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import { computed } from 'vue'

  import type { PaymentMethodCardValues } from '../account-payment-method-card.vue'
  import { PAYMENT_METHOD_CARD_COPY, type PaymentMethodCardCopy } from '../payment-method-card-copy'
  import {
    paymentCardFieldIds,
    type PaymentMethodCardErrors,
    type PaymentMethodCardField
  } from '../use-account-payment-method-card'

  export interface PaymentMethodFormProps {
    /** Disables the form and Update. */
    disabled?: boolean
    /** The new card is being saved: Update spins and the form is locked. */
    loading?: boolean
    /** Why the card was not changed, shown in a danger alert at the top of the form. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PaymentMethodCardCopy>
  }

  const props = withDefaults(defineProps<PaymentMethodFormProps>(), {
    disabled: false,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event]
    cancel: [event: MouseEvent]
  }>()

  const form = defineModel<PaymentMethodCardValues>('form', { required: true })
  const errors = defineModel<PaymentMethodCardErrors>('errors', { required: true })

  const copy = computed<PaymentMethodCardCopy>(() => ({
    ...PAYMENT_METHOD_CARD_COPY,
    ...props.labels
  }))

  const countryOptions = computed<SelectOptionItem[]>(() => [
    { value: 'Brazil', label: copy.value.countryBrazil },
    { value: 'Canada', label: copy.value.countryCanada },
    { value: 'Germany', label: copy.value.countryGermany },
    { value: 'Japan', label: copy.value.countryJapan },
    { value: 'United Kingdom', label: copy.value.countryUnitedKingdom },
    { value: 'United States', label: copy.value.countryUnitedStates }
  ])

  const locked = computed(() => props.disabled || props.loading)

  const fieldState = (field: PaymentMethodCardField) => ({
    required: true,
    invalid: !!errors.value[field]
  })
</script>

<template>
  <form
    class="flex flex-col gap-(--spacing-lg)"
    :aria-label="copy.formLabel"
    novalidate
    @submit.prevent="(event: Event) => emit('submit', event)"
  >
    <Alert
      v-if="error"
      severity="danger"
      size="small"
      :label="error"
    />
    <fieldset
      class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
      :disabled="locked"
    >
      <legend class="sr-only">{{ copy.legend }}</legend>
      <Field v-bind="fieldState('holder')">
        <Field.Label :for="paymentCardFieldIds.holder">{{ copy.holder }}</Field.Label>
        <Input
          :id="paymentCardFieldIds.holder"
          v-model="form.holder"
          name="cardholderName"
          size="large"
          :placeholder="copy.holderPlaceholder"
          autocomplete="cc-name"
          @update:model-value="errors.holder = ''"
        />
        <Field.Description v-if="errors.holder">{{ errors.holder }}</Field.Description>
      </Field>
      <Field>
        <Field.Label for="card-country">{{ copy.country }}</Field.Label>
        <Select
          :options="countryOptions"
          v-model="form.country"
          :placeholder="copy.countryPlaceholder"
          size="large"
        >
          <Select.Trigger id="card-country" />
          <Select.Content />
        </Select>
      </Field>
      <Field v-bind="fieldState('number')">
        <Field.Label :for="paymentCardFieldIds.number">{{ copy.number }}</Field.Label>
        <Input
          :id="paymentCardFieldIds.number"
          v-model="form.number"
          name="cardNumber"
          size="large"
          placeholder="1234 5678 9012 3456"
          autocomplete="cc-number"
          inputmode="numeric"
          @update:model-value="errors.number = ''"
        />
        <Field.Description v-if="errors.number">{{ errors.number }}</Field.Description>
      </Field>
      <div class="grid grid-cols-1 gap-(--spacing-lg) sm:grid-cols-2">
        <Field v-bind="fieldState('expiry')">
          <Field.Label :for="paymentCardFieldIds.expiry">{{ copy.expiry }}</Field.Label>
          <Input
            :id="paymentCardFieldIds.expiry"
            v-model="form.expiry"
            name="cardExpiry"
            size="large"
            :placeholder="copy.expiryPlaceholder"
            autocomplete="cc-exp"
            inputmode="numeric"
            @update:model-value="errors.expiry = ''"
          />
          <Field.Description>{{ errors.expiry || copy.expiryHint }}</Field.Description>
        </Field>
        <Field v-bind="fieldState('code')">
          <Field.Label :for="paymentCardFieldIds.code">{{ copy.code }}</Field.Label>
          <Input
            :id="paymentCardFieldIds.code"
            v-model="form.code"
            name="cardSecurityCode"
            size="large"
            placeholder="123"
            autocomplete="cc-csc"
            inputmode="numeric"
            @update:model-value="errors.code = ''"
          />
          <Field.Description>{{ errors.code || copy.codeHint }}</Field.Description>
        </Field>
      </div>
      <Alert
        severity="info"
        size="small"
        :label="copy.pciNotice"
      />
    </fieldset>
    <div class="flex flex-col gap-(--spacing-sm) sm:flex-row sm:justify-end">
      <div class="w-full sm:w-fit">
        <Button
          class="w-full"
          type="button"
          :label="copy.cancel"
          variant="outline"
          size="medium"
          :disabled="locked"
          @click="(event: MouseEvent) => emit('cancel', event)"
        />
      </div>
      <div class="w-full sm:w-fit">
        <Button
          class="w-full"
          type="submit"
          :label="copy.update"
          variant="primary"
          size="medium"
          :disabled="disabled"
          :loading="loading"
        />
      </div>
    </div>
  </form>
</template>
```
