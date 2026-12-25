import { computed, type ComputedRef, type Ref } from 'vue'

import { useTranslate } from '../../../../../composables/use-translate'
import * as en from '../../../../../locales/en'
import type { PromptInputMenuOption } from '../../types'
import { inRailFilter, matchesQuery } from '../lib/model-picker-filter'
import { iconOf as iconOfOption } from '../lib/model-picker-icons'

export interface PromptInputModelPickerSource {
  models: PromptInputMenuOption[]
  providers: PromptInputMenuOption[]
  modes: PromptInputMenuOption[]
  toggles: PromptInputMenuOption[]
  modeLabel: string
}

export interface UseModelPickerCatalogReturn {
  t: ReturnType<typeof useTranslate>['t']
  modelLabel: ComputedRef<string>
  modelIcon: ComputedRef<string>
  modeTitle: ComputedRef<string>
  modeName: ComputedRef<string>
  triggerName: ComputedRef<string>
  filteredModels: ComputedRef<PromptInputMenuOption[]>
  showSettings: ComputedRef<boolean>
  iconOf: (option: PromptInputMenuOption) => string
}

export function useModelPickerCatalog(
  props: PromptInputModelPickerSource,
  model: Ref<string>,
  mode: Ref<string>,
  favoriteKeys: Ref<string[]>,
  query: Ref<string>,
  activeProvider: Ref<string>
): UseModelPickerCatalogReturn {
  const { t } = useTranslate({ promptInput: en.promptInput })

  const providerMap = computed<Map<string, PromptInputMenuOption>>(
    () => new Map(props.providers.map((item) => [item.value, item]))
  )
  const selectedModel = computed<PromptInputMenuOption | undefined>(() =>
    props.models.find((option) => option.value === model.value)
  )
  const modelLabel = computed<string>(() => selectedModel.value?.label ?? t('promptInput.model'))
  const modelIcon = computed<string>(() => (selectedModel.value ? iconOf(selectedModel.value) : ''))
  const modeTitle = computed<string>(() => props.modeLabel || t('promptInput.mode'))
  const modeName = computed<string>(
    () => props.modes.find((option) => option.value === mode.value)?.label ?? ''
  )
  const triggerName = computed<string>(() =>
    modeName.value
      ? t('promptInput.modelTriggerMode', { model: modelLabel.value, mode: modeName.value })
      : t('promptInput.modelTrigger', { model: modelLabel.value })
  )
  const filteredModels = computed<PromptInputMenuOption[]>(() => {
    const needle = query.value.trim().toLowerCase()
    return props.models.filter(
      (item) =>
        inRailFilter(item, activeProvider.value, favoriteKeys.value) &&
        (!needle ||
          matchesQuery(
            item,
            item.provider ? (providerMap.value.get(item.provider)?.label ?? '') : '',
            needle
          ))
    )
  })
  const showSettings = computed<boolean>(() => props.modes.length > 0 || props.toggles.length > 0)

  function iconOf(option: PromptInputMenuOption): string {
    return iconOfOption(option, providerMap.value)
  }

  return {
    t,
    modelLabel,
    modelIcon,
    modeTitle,
    modeName,
    triggerName,
    filteredModels,
    showSettings,
    iconOf
  }
}
