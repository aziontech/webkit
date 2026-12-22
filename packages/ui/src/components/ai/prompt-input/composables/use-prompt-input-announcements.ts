import { computed, type ComputedRef, type Ref, watch } from 'vue'

import { useAnnouncer } from '../../../../composables/use-announcer/use-announcer'
import { useTranslate } from '../../../../composables/use-translate'
import * as en from '../../../../locales/en'
import type { PromptInputMenuOption } from '../types'
import type { PromptInputQuery } from './use-prompt-input-menu'

export interface UsePromptInputAnnouncementsOptions {
  query: Ref<PromptInputQuery | null>
  matches: ComputedRef<PromptInputMenuOption[]>
  rejection: Ref<string>
  overBy: ComputedRef<number>
}

export function usePromptInputAnnouncements(options: UsePromptInputAnnouncementsOptions): void {
  const { query, matches, rejection, overBy } = options
  const { t } = useTranslate({ promptInput: en.promptInput })
  const { announce } = useAnnouncer()
  const announcement = computed<string>(() => {
    if (!query.value) return ''
    return matches.value.length
      ? t('promptInput.menuResults', { count: matches.value.length })
      : t('promptInput.noMatch')
  })
  watch(announcement, (text) => announce(text))
  watch(rejection, (text) => announce(text))
  watch(overBy, (count) => count > 0 && announce(t('promptInput.overLimit', { count })))
}
