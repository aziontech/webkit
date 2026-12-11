<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import { computed } from 'vue'

  import { PAYMENT_METHOD_CARD_COPY, type PaymentMethodCardCopy } from './account-payment-method-card.payment-method-card-copy'
  import { sampleCard } from './account-payment-method-card.sample'
  import { useAccountPaymentMethodCard } from './account-payment-method-card.use-account-payment-method-card'
  import CardOnFile from './account-payment-method-card-card-on-file.vue'
  import PaymentMethodForm from './account-payment-method-card-payment-method-form.vue'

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
    ids,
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
    data-block="account/account-payment-method-card"
    :title="copy.title"
    :padded="false"
    class="w-full max-w-(--layout-measure-form)"
  >
    <template #default>
      <div class="flex flex-col gap-(--spacing-lg) px-(--spacing-lg) py-(--spacing-lg)">
        <CardOnFile
          v-if="!editingCard"
          :change-id="ids.change"
          :card="cardOnFile"
          :disabled="disabled"
          :labels="labels"
          @change="startEditing"
        />
        <PaymentMethodForm
          v-else
          :ids="ids"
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
