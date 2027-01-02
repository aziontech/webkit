<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { PaymentCardFormValue } from '@aziontech/ui/payment-card-form'
  import { computed, useTemplateRef, watch } from 'vue'

  import { PAYMENT_METHOD_CARD_COPY, type PaymentMethodCardCopy } from './account-payment-method-card.payment-method-card-copy'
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

  /** What Update sends: number and code in digits, expiry as MM/YY, country as an ISO code or empty. */
  export type PaymentMethodCardValues = PaymentCardFormValue

  /** The card's own copy; any key replaces the English default. */
  export type PaymentMethodCardLabels = Partial<PaymentMethodCardCopy>

  export interface PaymentMethodCardProps {
    /** The card on file. Left out, the row says there is none and offers Add card. */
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
  const values = defineModel<PaymentMethodCardValues>({ default: () => blankPaymentCard() })
  const dirtyModel = defineModel<boolean>('dirty', { default: false })

  const copy = computed<PaymentMethodCardCopy>(() => ({
    ...PAYMENT_METHOD_CARD_COPY,
    ...props.labels
  }))

  const formLabels = computed<PaymentMethodCardLabels>(() =>
    props.card
      ? props.labels
      : { ...props.labels, formLabel: copy.value.addFormLabel, update: copy.value.addCard }
  )

  const formEl = useTemplateRef<InstanceType<typeof PaymentMethodForm>>('formEl')

  const {
    form: cardForm,
    ids,
    startEditing,
    cancelEditing,
    submitValues,
    shownError,
    dirty,
    leaveGuard
  } = useAccountPaymentMethodCard(
    editingCard,
    values,
    () => props.disabled || props.loading,
    () => props.error,
    formEl
  )

  watch(dirty, (next) => (dirtyModel.value = next), { immediate: true })

  const updateCard = (event: Event) => {
    const next = submitValues()
    if (next) emit('submit', event, next)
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
      <div class="flex flex-col gap-(--spacing-lg) px-(--spacing-md) py-(--spacing-lg)">
        <CardOnFile
          v-if="!editingCard"
          :change-id="ids.change"
          :card="card"
          :disabled="disabled"
          :labels="labels"
          @change="startEditing"
        />
        <PaymentMethodForm
          v-else
          ref="formEl"
          :form="cardForm"
          :disabled="disabled"
          :loading="loading"
          :error="shownError"
          :labels="formLabels"
          @submit="updateCard"
          @cancel="cancelEditing"
        />
      </div>
    </template>
  </Card>
  <ConfirmDialog
    v-bind="leaveGuard.dialogProps.value"
    data-block="account/account-payment-method-card"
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
