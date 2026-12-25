import { nextTick, type Ref } from 'vue'

export const closePastePanel = async (
  open: Ref<boolean>,
  toggle: Ref<{ $el?: HTMLElement } | null>
): Promise<void> => {
  open.value = false
  await nextTick()
  toggle.value?.$el?.focus()
}
