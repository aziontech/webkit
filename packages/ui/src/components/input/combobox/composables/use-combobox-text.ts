import { type Ref, ref, watch } from 'vue'

import type { ComboboxOption } from '../types'
import { useComboboxLabel, type UseComboboxLabelReturn } from './use-combobox-label'

export interface UseComboboxTextReturn {
  text: Ref<string>
  typing: Ref<boolean>
  displayOf: UseComboboxLabelReturn
}

export function useComboboxText(
  model: Ref<string>,
  props: { options: ComboboxOption[] }
): UseComboboxTextReturn {
  const typing = ref(false)
  const displayOf = useComboboxLabel(props)
  const text = ref(displayOf(model.value))

  watch(
    () => [model.value, props.options] as const,
    () => {
      if (!typing.value) text.value = displayOf(model.value)
    }
  )

  return { text, typing, displayOf }
}
