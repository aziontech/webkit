import { reactive } from 'vue'

import { accents } from '../blocks/onboarding-form.onboarding-form-data'

export const CURRENT_ORGANIZATION_ID = 'org-1001'

export const organizationAccents = reactive<Record<string, string>>({
  [CURRENT_ORGANIZATION_ID]: 'orange',
  'org-1002': 'blue'
})

const settingsAccentColors: Record<string, string[]> = {
  lime: ['var(--chart-series-7)', 'var(--chart-series-7)', 'var(--chart-series-2)'],
  teal: ['var(--chart-series-2)', 'var(--chart-series-2)', 'var(--chart-series-1)'],
  fuchsia: ['var(--chart-series-8)', 'var(--chart-series-8)', 'var(--chart-series-3)']
}

export const organizationColors = (id: string) => {
  const accent = organizationAccents[id]
  return (
    accents.find((entry) => entry.value === accent)?.colors ??
    settingsAccentColors[accent] ??
    accents[0].colors
  )
}
