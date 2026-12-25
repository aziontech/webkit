import { readonly, type Ref, ref, watch } from 'vue'

import type { ComboboxOption } from '../types'
import { useComboboxLabel, type UseComboboxLabelReturn } from './use-combobox-label'

export interface UseComboboxTextReturn {
  text: Readonly<Ref<string>>
  typing: Readonly<Ref<boolean>>
  setText: (value: string, isTyping: boolean) => void
  displayOf: UseComboboxLabelReturn
}

export function useComboboxText(
  model: Ref<string>,
  props: { options: ComboboxOption[] }
): UseComboboxTextReturn {
  const typing = ref(false)
  const displayOf = useComboboxLabel(props)
  const text = ref(displayOf(model.value))

  const setText = (value: string, isTyping: boolean) => {
    typing.value = isTyping
    text.value = value
  }

  watch(
    () => [model.value, props.options] as const,
    () => {
      if (!typing.value) text.value = displayOf(model.value)
    }
  )

  return { text: readonly(text), typing: readonly(typing), setText, displayOf }
}
