import type { PaymentCardFormValue } from '@aziontech/ui/payment-card-form'
import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
import { type MaybeRefOrGetter, nextTick, reactive, type Ref, toValue, useId, watch } from 'vue'

import type { PaymentMethodCardValues } from './account-payment-method-card.vue'

/** What the card form part exposes to the card. */
export interface PaymentMethodFormHandle {
  /** Checks every field, shows each message and focuses the first invalid field. */
  validate: () => boolean
  /** Clears the messages of every field. */
  reset: () => void
  /** Moves focus to the card number. */
  focus: () => void
}

/** The id of the Change button, unique per card. */
export type PaymentMethodCardIds = Record<'change', string>

const blankCard = (): PaymentMethodCardValues => ({
  number: '',
  expiry: '',
  code: '',
  holder: '',
  country: ''
})

export interface UseAccountPaymentMethodCardReturn {
  /** The new card as the person types it. */
  form: PaymentMethodCardValues
  /** The id of the Change button. */
  ids: Readonly<PaymentMethodCardIds>
  /** Opens a blank form and focuses the card number. */
  startEditing: () => void
  /** Closes the form without saving. */
  cancelEditing: () => void
  /** Checks the form; returns the card, or null and focuses the first invalid field. */
  submitValues: () => PaymentMethodCardValues | null
}

export function useAccountPaymentMethodCard(
  editing: Ref<boolean>,
  locked: () => boolean,
  formEl: MaybeRefOrGetter<PaymentMethodFormHandle | null | undefined>
): UseAccountPaymentMethodCardReturn {
  const form = reactive<PaymentCardFormValue>(blankCard())

  const ids = { change: `${useId()}-card-change` }
  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const startEditing = () => {
    Object.assign(form, blankCard())
    editing.value = true
    void nextTick(() => toValue(formEl)?.focus())
  }

  const cancelEditing = () => {
    editing.value = false
  }

  useEscapeToCancel(cancelEditing, { enabled: () => editing.value && !locked() })

  watch(editing, (next, previous) => {
    if (!next && previous) focusById(ids.change)
  })

  const submitValues = () =>
    toValue(formEl)?.validate() ? { ...form, holder: form.holder.trim() } : null

  return { form, ids, startEditing, cancelEditing, submitValues }
}
