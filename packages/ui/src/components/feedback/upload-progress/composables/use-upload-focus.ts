import { onBeforeUpdate, onUpdated, type Ref } from 'vue'

type ButtonEl = Readonly<Ref<{ $el: HTMLElement } | null>>

export function useUploadFocus(
  rootEl: Readonly<Ref<HTMLElement | null>>,
  toggleEl: ButtonEl
): void {
  let held: Element | null = null
  let row: Element | null = null

  onBeforeUpdate(() => {
    const active = document.activeElement
    held = active && rootEl.value?.contains(active) ? active : null
    row = held?.closest('li') ?? null
  })

  onUpdated(() => {
    const now = document.activeElement
    const isLost = held && !held.isConnected && (!now || now === document.body)
    held = null
    if (!isLost) return
    const next = row?.isConnected ? row.querySelector<HTMLElement>('button') : null
    ;(next ?? toggleEl.value?.$el)?.focus()
  })
}
