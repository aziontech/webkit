<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import PaymentCardForm from '@aziontech/ui/payment-card-form'
  import { computed, useTemplateRef } from 'vue'

  import { PAYMENT_METHOD_CARD_COPY, type PaymentMethodCardCopy } from './account-payment-method-card.payment-method-card-copy'
  import type { PaymentMethodFormHandle } from './account-payment-method-card.use-account-payment-method-card'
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

  const copy = computed<PaymentMethodCardCopy>(() => ({
    ...PAYMENT_METHOD_CARD_COPY,
    ...props.labels
  }))

  const locked = computed(() => props.disabled || props.loading)

  const cardFormEl = useTemplateRef<InstanceType<typeof PaymentCardForm>>('cardFormEl')

  const handle: PaymentMethodFormHandle = {
    validate: () => cardFormEl.value?.validate() ?? false,
    reset: () => cardFormEl.value?.reset(),
    focus: () => cardFormEl.value?.focus()
  }

  defineExpose(handle)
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
    <PaymentCardForm
      ref="cardFormEl"
      :model-value="form"
      @update:model-value="(next: PaymentMethodCardValues) => Object.assign(form, next)"
      :legend="copy.legend"
      :disabled="locked"
      size="large"
    />
    <Alert
      severity="info"
      size="small"
      :label="copy.pciNotice"
    />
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
