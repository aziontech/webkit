import type { PaymentCardFormValue } from '@aziontech/ui/payment-card-form'
import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
import { useLeaveGuard, type UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  nextTick,
  reactive,
  type Ref,
  toValue,
  useId,
  watch
} from 'vue'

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

export const blankPaymentCard = (): PaymentMethodCardValues => ({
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
  /** True while the open form differs from the blank card it opened with. */
  dirty: ComputedRef<boolean>
  /** Asks before a route change leaves an edited form; bind its dialog. */
  leaveGuard: UseLeaveGuardReturn<PaymentMethodCardValues>
}

const sameCard = (a: PaymentMethodCardValues, b: PaymentMethodCardValues) =>
  JSON.stringify(a) === JSON.stringify(b)

function useSyncedCardForm(values: Ref<PaymentMethodCardValues>): PaymentMethodCardValues {
  const form = reactive<PaymentCardFormValue>({ ...blankPaymentCard(), ...values.value })
  watch(
    form,
    (next) => {
      if (!sameCard(next, values.value)) values.value = { ...next }
    },
    { deep: true }
  )
  watch(values, (next) => {
    if (!sameCard(next, form)) Object.assign(form, next)
  })
  return form
}

export function useAccountPaymentMethodCard(
  editing: Ref<boolean>,
  values: Ref<PaymentMethodCardValues>,
  locked: () => boolean,
  formEl: MaybeRefOrGetter<PaymentMethodFormHandle | null | undefined>
): UseAccountPaymentMethodCardReturn {
  const form = useSyncedCardForm(values)

  const leaveGuard = useLeaveGuard(() => form, {
    enabled: () => editing.value && !locked(),
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
  const dirty = computed(() => editing.value && leaveGuard.isDirty.value)

  const ids = { change: `${useId()}-card-change` }
  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const startEditing = () => {
    Object.assign(form, blankPaymentCard())
    leaveGuard.commit()
    editing.value = true
    void nextTick(() => toValue(formEl)?.focus())
  }

  const cancelEditing = () => {
    toValue(formEl)?.reset()
    editing.value = false
  }

  useEscapeToCancel(cancelEditing, { enabled: () => editing.value && !locked() })

  watch(editing, (next, previous) => {
    if (!next && previous) focusById(ids.change)
  })

  const submitValues = () =>
    toValue(formEl)?.validate() ? { ...form, holder: form.holder.trim() } : null

  return { form, ids, startEditing, cancelEditing, submitValues, dirty, leaveGuard }
}
