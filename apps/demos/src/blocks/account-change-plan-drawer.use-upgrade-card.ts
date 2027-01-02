import type { PaymentBrandId } from '@aziontech/ui/payment-brand'
import type { PaymentCardFormSummary } from '@aziontech/ui/payment-card-form'
import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
import { computed, type ComputedRef, nextTick, type Ref, ref, watch } from 'vue'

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

/** A card as the Payment method row names it. */
export interface UpgradeCardLabel {
  /** The last four digits. */
  last4: string
  /** The brand. */
  brand: PaymentBrandId
}

/** The card form state the drawer owns and the composable drives. */
export interface UpgradeCardState {
  /** The card form is open. */
  editing: Ref<boolean>
  /** The new card as the person types it. */
  form: Ref<ChangePlanDrawerCard>
  /** What the card form read from the number. */
  summary: Ref<PaymentCardFormSummary | null>
  /** The issuer declined the card. */
  declined: Ref<boolean>
}

export interface UseUpgradeCardOptions {
  /** The last four digits of the card on file. */
  last4: () => string
  /** The brand of the card on file. */
  brand: () => PaymentBrandId
  /** The mounted payment card part. */
  card: () => UpgradeCardHandle | null | undefined
  /** The id of the Change button. */
  changeId: string
}

export interface UseUpgradeCardReturn {
  /** The card the row names: the one kept with Update, or the one on file. */
  shown: ComputedRef<UpgradeCardLabel>
  /** The new card Upgrade sends, typed or kept with Update; null charges the card on file. */
  newCard: ComputedRef<ChangePlanDrawerCard | null>
  /** Checks the open card form. */
  validateCard: () => boolean
  /** Opens a blank card form. */
  startEditingCard: () => void
  /** Closes the card form without saving. */
  cancelEditingCard: () => void
  /** Checks the card form and keeps the card for Upgrade when it is valid. */
  updateCard: () => void
  /** Drops the new card and goes back to the card on file. */
  resetCard: () => void
  /** Drops the declined card and focuses the card number, on a blank form when none was open. */
  declineCard: () => void
  /** Takes the card that was charged as the card on file. */
  commitCard: () => void
}

interface ShownCard {
  shown: ComputedRef<UpgradeCardLabel>
  keptCard: ComputedRef<ChangePlanDrawerCard | null>
  keep: (values: ChangePlanDrawerCard, label: UpgradeCardLabel) => void
  drop: () => void
  putOnFile: (label: UpgradeCardLabel) => void
}

function useShownCard(options: UseUpgradeCardOptions): ShownCard {
  const onFile = ref<UpgradeCardLabel>({ last4: options.last4(), brand: options.brand() })
  const kept = ref<{ values: ChangePlanDrawerCard; label: UpgradeCardLabel } | null>(null)

  watch(options.last4, (last4) => {
    onFile.value = { ...onFile.value, last4 }
  })
  watch(options.brand, (brand) => {
    onFile.value = { ...onFile.value, brand }
  })

  return {
    shown: computed(() => kept.value?.label ?? onFile.value),
    keptCard: computed(() => kept.value?.values ?? null),
    keep: (values, label) => {
      kept.value = { values: { ...values }, label }
    },
    drop: () => {
      kept.value = null
    },
    putOnFile: (label) => {
      onFile.value = { ...label }
    }
  }
}

const labelOf = (
  card: ChangePlanDrawerCard,
  summary: PaymentCardFormSummary | null
): UpgradeCardLabel => ({ last4: card.number.slice(-4), brand: summary?.brand ?? 'unknown' })

const cardFormOf = ({ editing, form, summary, declined }: UpgradeCardState) => ({
  openBlankForm: () => {
    form.value = blankCard()
    summary.value = null
    editing.value = true
  },
  closeForm: () => {
    form.value = blankCard()
    editing.value = false
    declined.value = false
  }
})

export function useUpgradeCard(
  state: UpgradeCardState,
  options: UseUpgradeCardOptions
): UseUpgradeCardReturn {
  const { editing, form, summary, declined } = state
  const { openBlankForm, closeForm } = cardFormOf(state)
  const { shown, keptCard, keep, drop, putOnFile } = useShownCard(options)
  const newCard = computed(() => (editing.value ? form.value : keptCard.value))

  const focusChange = () => nextTick(() => document.getElementById(options.changeId)?.focus())
  const { focusUnlessTouch } = useEntryFocus()
  const focusCard = () => nextTick(() => options.card()?.focus())
  const validateCard = () => options.card()?.validate() ?? false
  const typedLabel = () => labelOf(form.value, summary.value)

  const startEditingCard = () => {
    openBlankForm()
    declined.value = false
    void focusCard()
  }

  const cancelEditingCard = () => {
    options.card()?.reset()
    closeForm()
    void focusChange()
  }

  const updateCard = () => {
    declined.value = false
    if (!validateCard()) return
    keep(form.value, typedLabel())
    editing.value = false
    void focusChange()
  }

  const resetCard = () => {
    drop()
    closeForm()
  }

  const declineCard = () => {
    drop()
    if (!editing.value) openBlankForm()
    declined.value = true
    focusUnlessTouch(() => void focusCard())
  }

  const commitCard = () => {
    putOnFile(editing.value ? typedLabel() : shown.value)
    resetCard()
  }

  return {
    shown,
    newCard,
    validateCard,
    startEditingCard,
    cancelEditingCard,
    updateCard,
    resetCard,
    declineCard,
    commitCard
  }
}
