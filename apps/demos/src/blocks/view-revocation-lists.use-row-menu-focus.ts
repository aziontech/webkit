import { nextTick, type Ref, watch } from 'vue'

export function useRowMenuFocus(
  open: Ref<boolean>,
  rootEl: Ref<HTMLElement | null>,
  rowName: () => string
): void {
  watch(open, async (isOpen) => {
    const name = rowName()
    if (isOpen || !name) return
    await nextTick()
    await nextTick()
    const triggers = rootEl.value?.querySelectorAll<HTMLElement>('button[aria-label]') ?? []
    const label = `Actions for ${name}`
    ;[...triggers].find((button) => button.getAttribute('aria-label') === label)?.focus()
  })
}
