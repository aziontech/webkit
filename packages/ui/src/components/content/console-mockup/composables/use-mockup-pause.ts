import { computed, type ComputedRef, ref } from 'vue'

import { useTranslate } from '../../../../composables/use-translate'
import * as en from '../../../../locales/en'
import { useMockupMotion } from './use-mockup-motion'

export interface UseMockupPauseReturn {
  paused: ComputedRef<boolean>
  label: ComputedRef<string>
  toggle: () => void
}

export function useMockupPause(): UseMockupPauseReturn {
  const { still } = useMockupMotion()
  const { t } = useTranslate({ common: en.common })
  const chosen = ref<boolean | null>(null)

  const paused = computed(() => chosen.value ?? still.value)
  const label = computed(() =>
    paused.value ? t('common.playAnimation') : t('common.pauseAnimation')
  )

  const toggle = () => {
    chosen.value = !paused.value
  }

  return { paused, label, toggle }
}
