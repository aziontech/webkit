import { playwright } from '@vitest/browser-playwright'

import base from './vitest.config'

const ZONES = ['America/Los_Angeles', 'Asia/Kolkata', 'Pacific/Kiritimati']

base.test!.include = [
  'src/components/input/date-*/**/*.test.ts',
  'src/components/content/timestamp/**/*.test.ts',
  'src/components/chart/contribution-graph/**/*.test.ts',
  'src/components/data/filter-menu/**/*.test.ts',
  'src/components/data/table/table-cell-time/**/*.test.ts',
  'src/components/ai/conversation-history/**/*.test.ts',
  'src/composables/use-locale/**/*.test.ts',
  'src/composables/use-time-range/**/*.test.ts'
]
base.test!.browser!.instances = ZONES.map((timezoneId) => ({
  browser: 'chromium' as const,
  name: timezoneId,
  provider: playwright({ contextOptions: { locale: 'en-US', timezoneId } })
}))
export default base
