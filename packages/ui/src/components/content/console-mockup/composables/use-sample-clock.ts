import { computed, provide } from 'vue'

import { LocaleInjectionKey, useLocaleContext } from '../../../../composables/use-translate'
import type { Messages } from '../../../../i18n/types'

const NO_MESSAGES = {} as Messages

export function useSampleClock(now: number): void {
  const { context, locale, dir } = useLocaleContext()
  provide(LocaleInjectionKey, {
    ...(context ?? { locale, dir, messages: computed(() => NO_MESSAGES) }),
    now: computed(() => now)
  })
}
