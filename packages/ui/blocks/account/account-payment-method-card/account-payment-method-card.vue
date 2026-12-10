<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import { computed } from 'vue'

  import CardOnFile from './parts/card-on-file.vue'
  import PaymentMethodForm from './parts/payment-method-form.vue'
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

  export interface PaymentMethodCardProps {
    /** The card on file. Left out, the sample renders. */
    card?: PaymentMethodCardCard
    /** Disables Change and the form, for example while the hosting drawer submits. */
    disabled?: boolean
    /** The new card is being saved: Update spins and the form is locked. */
    loading?: boolean
    /** Why the card was not changed (a decline), shown in a danger alert at the top of the form. */
    error?: string
  }

  const props = withDefaults(defineProps<PaymentMethodCardProps>(), {
    card: undefined,
    disabled: false,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, values: PaymentMethodCardValues]
  }>()

  const editingCard = defineModel<boolean>('editing', { default: false })

  const cardOnFile = computed<PaymentMethodCardCard>(() => props.card ?? sampleCard)

  const {
    form: cardForm,
    errors: cardErrors,
    startEditing,
    cancelEditing,
    submitValues
  } = useAccountPaymentMethodCard(editingCard, () => props.disabled || props.loading)

  const updateCard = (event: Event) => {
    const values = submitValues()
    if (values) emit('submit', event, values)
  }
</script>

<template>
  <Card
    data-block="account/account-payment-method-card"
    title="Payment method"
    :padded="false"
    class="w-full max-w-(--layout-measure-form)"
  >
    <template #default>
      <div class="flex flex-col gap-(--spacing-lg) px-(--spacing-lg) py-(--spacing-lg)">
        <CardOnFile
          v-if="!editingCard"
          :card="cardOnFile"
          :disabled="disabled"
          @change="startEditing"
        />
        <PaymentMethodForm
          v-else
          :form="cardForm"
          :errors="cardErrors"
          :disabled="disabled"
          :loading="loading"
          :error="error"
          @submit="updateCard"
          @cancel="cancelEditing"
        />
      </div>
    </template>
  </Card>
</template>
