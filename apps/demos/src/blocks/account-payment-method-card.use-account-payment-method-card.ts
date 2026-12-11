import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
import { type MaybeRefOrGetter, nextTick, reactive, type Ref, toValue, useId, watch } from 'vue'

import type { PaymentMethodCardCopy } from './account-payment-method-card.payment-method-card-copy'
import type { PaymentMethodCardValues } from './account-payment-method-card.vue'

/** A card field that is checked before Update. */
export type PaymentMethodCardField = 'holder' | 'number' | 'expiry' | 'code'

/** The message under each checked field; empty while the field is valid. */
export type PaymentMethodCardErrors = Record<PaymentMethodCardField, string>

/** The ids of the card fields and the Change button, unique per card. */
export type PaymentMethodCardIds = Record<PaymentMethodCardField | 'country' | 'change', string>

const cardFields: PaymentMethodCardField[] = ['holder', 'number', 'expiry', 'code']

const cardIdsOf = (prefix: string): PaymentMethodCardIds => ({
  holder: `${prefix}-card-holder`,
  number: `${prefix}-card-number`,
  expiry: `${prefix}-card-expiry`,
  code: `${prefix}-card-code`,
  country: `${prefix}-card-country`,
  change: `${prefix}-card-change`
})

const blankCard = (): PaymentMethodCardValues => ({
  holder: '',
  country: undefined,
  number: '',
  expiry: '',
  code: ''
})

const cardErrorsOf = (
  form: PaymentMethodCardValues,
  copy: PaymentMethodCardCopy
): PaymentMethodCardErrors => {
  const digits = form.number.replace(/\D/g, '')
  const code = form.code.trim()
  return {
    holder: form.holder.trim() ? '' : copy.required,
    number: !digits
      ? copy.required
      : digits.length >= 12 && digits.length <= 19
        ? ''
        : copy.numberInvalid,
    expiry: !form.expiry.trim()
      ? copy.required
      : /^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(form.expiry.trim())
        ? ''
        : copy.expiryInvalid,
    code: !code ? copy.required : /^\d{3,4}$/.test(code) ? '' : copy.codeInvalid
  }
}

export interface UseAccountPaymentMethodCardReturn {
  /** The new card as the person types it. */
  form: PaymentMethodCardValues
  /** The message under each checked field. */
  errors: PaymentMethodCardErrors
  /** The ids of the fields and the Change button. */
  ids: Readonly<PaymentMethodCardIds>
  /** Opens a blank form and focuses its first field. */
  startEditing: () => void
  /** Closes the form without saving. */
  cancelEditing: () => void
  /** Checks the form; returns the cleaned values, or null and focuses the first invalid field. */
  submitValues: () => PaymentMethodCardValues | null
}

export function useAccountPaymentMethodCard(
  editing: Ref<boolean>,
  locked: () => boolean,
  copy: MaybeRefOrGetter<PaymentMethodCardCopy>
): UseAccountPaymentMethodCardReturn {
  const form = reactive(blankCard())
  const errors = reactive<PaymentMethodCardErrors>({
    holder: '',
    number: '',
    expiry: '',
    code: ''
  })

  const ids = cardIdsOf(useId())
  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const clearErrors = () => {
    Object.assign(errors, { holder: '', number: '', expiry: '', code: '' })
  }

  const validate = () => {
    Object.assign(errors, cardErrorsOf(form, toValue(copy)))
    const first = cardFields.find((field) => errors[field])
    if (first) focusById(ids[first])
    return !first
  }

  const startEditing = () => {
    Object.assign(form, blankCard())
    clearErrors()
    editing.value = true
    focusById(ids.holder)
  }

  const cancelEditing = () => {
    clearErrors()
    editing.value = false
  }

  useEscapeToCancel(cancelEditing, { enabled: () => editing.value && !locked() })

  watch(editing, (next, previous) => {
    if (!next && previous) focusById(ids.change)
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

  return { form, errors, ids, startEditing, cancelEditing, submitValues }
}
