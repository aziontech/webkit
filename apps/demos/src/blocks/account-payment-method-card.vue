<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed, watch } from 'vue'

  import { sampleCard } from './account-payment-method-card.sample'
  import { blankPaymentCard, useAccountPaymentMethodCard } from './account-payment-method-card.use-account-payment-method-card'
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
  const values = defineModel<PaymentMethodCardValues>({ default: () => blankPaymentCard() })
  const dirtyModel = defineModel<boolean>('dirty', { default: false })

  const cardOnFile = computed<PaymentMethodCardCard>(() => props.card ?? sampleCard)

  const {
    form: cardForm,
    errors: cardErrors,
    startEditing,
    cancelEditing,
    submitValues,
    dirty,
    leaveGuard
  } = useAccountPaymentMethodCard(editingCard, values, () => props.disabled || props.loading)

  watch(dirty, (next) => (dirtyModel.value = next), { immediate: true })

  const updateCard = (event: Event) => {
    const values = submitValues()
    if (values) emit('submit', event, values)
  }
</script>

<template>
  <Card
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
  <ConfirmDialog
    v-bind="leaveGuard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="leaveGuard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="leaveGuard.keepEditing"
      />
      <Button
        :label="leaveGuard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="leaveGuard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
