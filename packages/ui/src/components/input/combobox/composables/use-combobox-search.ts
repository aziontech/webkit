import { type Ref, watch } from 'vue'

export type UseComboboxSearchReturn = (text: string) => void

export function useComboboxSearch(
  typing: Readonly<Ref<boolean>>,
  props: { filter: boolean },
  onSearch: (text: string) => void
): UseComboboxSearchReturn {
  let last = ''

  const search = (text: string) => {
    last = text
    onSearch(text)
  }

  watch(typing, (isTyping) => {
    if (!isTyping && !props.filter && last) search('')
  })

  return search
}
