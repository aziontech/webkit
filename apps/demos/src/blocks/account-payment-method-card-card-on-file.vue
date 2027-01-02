<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import { computed } from 'vue'

  import { PAYMENT_METHOD_CARD_COPY, type PaymentMethodCardCopy } from './account-payment-method-card.payment-method-card-copy'
  import type { PaymentMethodCardCard } from './account-payment-method-card.vue'

  export interface CardOnFileProps {
    /** The id of Change, where focus returns when the form closes. */
    changeId?: string
    /** The card on file; left out, the row says there is none. */
    card?: PaymentMethodCardCard
    /** Disables Change or Add card. */
    disabled?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PaymentMethodCardCopy>
  }

  const props = withDefaults(defineProps<CardOnFileProps>(), {
    changeId: '',
    card: undefined,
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
  <div class="flex bar-lg flex-wrap items-center gap-(--spacing-md)">
    <PaymentBrand
      v-if="card"
      :brand="card.brand"
    />
    <p class="min-w-0 flex-1 text-label-md text-(--text-default)">
      {{ card ? copy.endingIn(card.last4) : copy.noCard }}
    </p>
    <Button
      :id="changeId || undefined"
      :label="card ? copy.change : copy.addCard"
      variant="outline"
      size="small"
      :disabled="disabled"
      :disabled-reason="copy.changeDisabledReason"
      @click="(event: MouseEvent) => emit('change', event)"
    />
  </div>
</template>
