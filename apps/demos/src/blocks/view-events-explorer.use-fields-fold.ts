import { type Ref, watch } from 'vue'

const ROOMY_WIDTH = 1440

export function useFieldsFold(
  documentOpen: Readonly<Ref<boolean>>,
  explorerEl: Readonly<Ref<HTMLElement | null>>,
  fieldsOpen: Ref<boolean>
): void {
  let fieldsFolded = false
  watch(documentOpen, (open) => {
    if (open) {
      const width = explorerEl.value?.offsetWidth ?? 0
      if (width > 0 && width < ROOMY_WIDTH && fieldsOpen.value) {
        fieldsOpen.value = false
        fieldsFolded = true
      }
    } else if (fieldsFolded) {
      fieldsOpen.value = true
      fieldsFolded = false
    }
  })
}
