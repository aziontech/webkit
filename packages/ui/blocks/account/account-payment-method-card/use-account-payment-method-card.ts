import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
import { nextTick, reactive, type Ref, watch } from 'vue'

import type { PaymentMethodCardValues } from './account-payment-method-card.vue'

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

const cardErrorsOf = (form: PaymentMethodCardValues): PaymentMethodCardErrors => {
  const digits = form.number.replace(/\D/g, '')
  const code = form.code.trim()
  return {
    holder: form.holder.trim() ? '' : 'This field is required.',
    number: !digits
      ? 'This field is required.'
      : digits.length >= 12 && digits.length <= 19
        ? ''
        : 'Enter the 12 to 19 digits on the front of the card.',
    expiry: !form.expiry.trim()
      ? 'This field is required.'
      : /^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(form.expiry.trim())
        ? ''
        : 'Enter the month and year as MM/YY.',
    code: !code
      ? 'This field is required.'
      : /^\d{3,4}$/.test(code)
        ? ''
        : 'Enter the 3 or 4 digits on the back of the card.'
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
  locked: () => boolean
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
    Object.assign(errors, cardErrorsOf(form))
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
