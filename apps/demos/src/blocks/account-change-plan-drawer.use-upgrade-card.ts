import type { PaymentBrandId } from '@aziontech/ui/payment-brand'
import type { PaymentCardFormSummary } from '@aziontech/ui/payment-card-form'
import { nextTick, type Ref } from 'vue'

import { blankCard } from './account-change-plan-drawer.change-plan-card'
import type { ChangePlanDrawerCard } from './account-change-plan-drawer.vue'

/** What the payment card part exposes to the drawer. */
export interface UpgradeCardHandle {
  /** Checks every field and focuses the first invalid one. */
  validate: () => boolean
  /** Clears the messages of every field. */
  reset: () => void
  /** Moves focus to the card number. */
  focus: () => void
}

/** The card state the drawer owns and the composable drives. */
export interface UpgradeCardState {
  /** The card form is open. */
  editing: Ref<boolean>
  /** The last four digits of the card on file. */
  onFile: Ref<string>
  /** The brand of the card on file. */
  brand: Ref<PaymentBrandId>
  /** The new card as the person types it. */
  form: Ref<ChangePlanDrawerCard>
  /** What the card form read from the number, once it is valid. */
  summary: Ref<PaymentCardFormSummary | null>
  /** The issuer declined the card. */
  declined: Ref<boolean>
}

export interface UseUpgradeCardReturn {
  /** Checks the open card form. */
  validateCard: () => boolean
  /** Moves focus to the card number. */
  focusCard: () => Promise<void>
  /** Takes the typed card as the card on file and closes the form. */
  keepNewCard: () => void
  /** Opens a blank card form. */
  startEditingCard: () => void
  /** Closes the card form without saving. */
  cancelEditingCard: () => void
  /** Checks the card form and keeps the card when it is valid. */
  updateCard: () => void
}

export function useUpgradeCard(
  state: UpgradeCardState,
  card: () => UpgradeCardHandle | null | undefined,
  changeId: string
): UseUpgradeCardReturn {
  const focusChange = () => nextTick(() => document.getElementById(changeId)?.focus())
  const focusCard = () => nextTick(() => card()?.focus())
  const validateCard = () => card()?.validate() ?? false

  const keepNewCard = () => {
    state.onFile.value = state.form.value.number.slice(-4)
    if (state.summary.value) state.brand.value = state.summary.value.brand
    state.editing.value = false
  }

  const startEditingCard = () => {
    state.form.value = blankCard()
    state.declined.value = false
    state.editing.value = true
    void focusCard()
  }

  const cancelEditingCard = () => {
    state.form.value = blankCard()
    card()?.reset()
    state.declined.value = false
    state.editing.value = false
    void focusChange()
  }

  const updateCard = () => {
    state.declined.value = false
    if (!validateCard()) return
    keepNewCard()
    void focusChange()
  }

  return { validateCard, focusCard, keepNewCard, startEditingCard, cancelEditingCard, updateCard }
}
