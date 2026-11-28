<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import PaymentBrand from '@aziontech/ui/payment-brand'

  import type { PaymentMethodCardCard } from '../account-payment-method-card.vue'

  export interface CardOnFileProps {
    /** The card on file. */
    card: PaymentMethodCardCard
    /** Disables Change. */
    disabled?: boolean
  }

  withDefaults(defineProps<CardOnFileProps>(), {
    disabled: false
  })

  const emit = defineEmits<{
    change: [event: MouseEvent]
  }>()
</script>

<template>
  <div
    class="flex min-h-14 flex-wrap items-center gap-(--spacing-md) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface) px-(--spacing-sm) py-(--spacing-xs)"
  >
    <PaymentBrand :brand="card.brand" />
    <p class="min-w-0 flex-1 text-label-md text-(--text-default)">Ending in {{ card.last4 }}</p>
    <Button
      id="card-change"
      label="Change"
      variant="outline"
      size="small"
      :disabled="disabled"
      disabled-reason="You can change the card once the current request finishes."
      @click="(event: MouseEvent) => emit('change', event)"
    />
  </div>
</template>
