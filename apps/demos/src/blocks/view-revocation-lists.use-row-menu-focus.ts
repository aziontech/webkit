import { nextTick, type Ref, watch } from 'vue'

export function useRowMenuFocus(
  open: Ref<boolean>,
  rootEl: Ref<HTMLElement | null>,
  rowKey: () => string
): void {
  let key = ''
  watch(open, async (isOpen) => {
    if (isOpen) key = rowKey()
    if (isOpen || !key) return
    await nextTick()
    await nextTick()
    const menus = rootEl.value?.querySelectorAll<HTMLElement>('[data-row-key]') ?? []
    const menu = [...menus].find((el) => el.dataset.rowKey === key)
    menu?.querySelector<HTMLElement>('button')?.focus()
  })
}
