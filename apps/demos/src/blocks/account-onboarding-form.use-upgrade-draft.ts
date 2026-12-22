import type { PaymentCardFormValue } from '@aziontech/ui/payment-card-form'
import { computed, type ComputedRef, type Ref, shallowRef, watch } from 'vue'

import { blankAddress, blankCard } from './account-onboarding-form.onboarding-form-data'
import type {
  OnboardingFormAccount,
  OnboardingFormAddress,
  OnboardingFormBillingPeriod
} from './account-onboarding-form.vue'
import type { OnboardingFormCard } from './account-onboarding-form-upgrade-payment-card.vue'

/** The billing address as the drawer edits it, with the box that reuses the account's. */
export type UpgradeDraftAddress = OnboardingFormAddress & {
  useAccountInformation: boolean
}

/** The billing answers Create organization sends. */
export interface UpgradeAnswers {
  /** The billing period. */
  billingPeriod: OnboardingFormBillingPeriod
  /** The billing address. */
  billingAddress: OnboardingFormAddress
  /** The new card, or null for the card on file. */
  card: PaymentCardFormValue | null
}

/** What the drawer edits: the page owns it and the composable drives it. */
export interface UpgradeDraft {
  /** The billing period in the drawer. */
  period: Ref<OnboardingFormBillingPeriod>
  /** The card in the drawer. */
  card: Ref<OnboardingFormCard>
  /** The card form in the drawer is open. */
  editing: Ref<boolean>
  /** The billing address in the drawer. */
  address: UpgradeDraftAddress
}

export interface UseUpgradeDraftReturn {
  /** What the last confirmed upgrade chose, or the account's defaults. */
  answers: ComputedRef<UpgradeAnswers>
  /** Starts a new draft for the drawer; a card confirmed before is kept. */
  start: () => void
  /** Takes the draft as the answers. */
  confirm: () => void
  /** Forgets the confirmed answers. */
  clear: () => void
}

export const cardOnFileOf = (account: OnboardingFormAccount): OnboardingFormCard => ({
  last4: account.cardLast4,
  brand: account.cardBrand ?? 'visa',
  value: blankCard(),
  kept: null
})

export function useUpgradeDraft(
  account: () => OnboardingFormAccount,
  draft: UpgradeDraft
): UseUpgradeDraftReturn {
  const { period, card, editing, address } = draft
  const confirmed = shallowRef<{ answers: UpgradeAnswers; card: OnboardingFormCard } | null>(null)

  watch(
    () => address.useAccountInformation,
    (useAccount) => Object.assign(address, useAccount ? account().address : blankAddress)
  )

  const answers = computed<UpgradeAnswers>(
    () =>
      confirmed.value?.answers ?? {
        billingPeriod: 'yearly',
        billingAddress: { ...account().address },
        card: null
      }
  )

  const start = () => {
    period.value = 'yearly'
    editing.value = false
    card.value = confirmed.value?.card.kept
      ? { ...confirmed.value.card, value: blankCard() }
      : cardOnFileOf(account())
    Object.assign(address, { useAccountInformation: true, ...account().address })
  }

  const confirm = () => {
    const { useAccountInformation: _reuse, ...billingAddress } = address
    const kept = card.value.kept ? { ...card.value.kept } : null
    confirmed.value = {
      answers: { billingPeriod: period.value, billingAddress, card: kept },
      card: { ...card.value, value: blankCard() }
    }
  }

  const clear = () => {
    confirmed.value = null
  }

  return { answers, start, confirm, clear }
}
