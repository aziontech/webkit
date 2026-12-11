<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import { computed } from 'vue'

  import { PAYMENT_METHOD_CARD_COPY, type PaymentMethodCardCopy } from './account-payment-method-card.payment-method-card-copy'
  import {
    paymentCardFieldIds,
    type PaymentMethodCardErrors,
    type PaymentMethodCardField
  } from './account-payment-method-card.use-account-payment-method-card'
  import type { PaymentMethodCardValues } from './account-payment-method-card.vue'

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
