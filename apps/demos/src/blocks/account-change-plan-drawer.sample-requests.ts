import { onScopeDispose, reactive } from 'vue'

import {
  sampleAccountAddress,
  sampleCardLast4,
  sampleCharges,
  samplePlans,
  sampleUpgradeFeatures
} from './account-change-plan-drawer.sample'

export function useSampleUpgrade() {
  const page = reactive({
    plans: samplePlans,
    upgradeFeatures: sampleUpgradeFeatures,
    charges: sampleCharges,
    accountAddress: sampleAccountAddress,
    cardLast4: sampleCardLast4,
    loading: false,
    declined: false
  })
  let timer: ReturnType<typeof setTimeout> | undefined
  onScopeDispose(() => clearTimeout(timer))

  const upgrade = () => {
    page.declined = false
    page.loading = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      page.loading = false
    }, 700)
  }

  return { page, upgrade }
}
