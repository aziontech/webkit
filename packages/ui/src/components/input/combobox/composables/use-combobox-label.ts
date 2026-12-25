import { optionLabel } from '../lib/combobox-rows'
import type { ComboboxOption } from '../types'

export type UseComboboxLabelReturn = (value: string) => string

export function useComboboxLabel(props: { options: ComboboxOption[] }): UseComboboxLabelReturn {
  let last: ComboboxOption | undefined

  return (value) => {
    const match = props.options.find((option) => option.value === value)
    if (match) last = match
    return last?.value === value ? optionLabel(last) : value
  }
}
