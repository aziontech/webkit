import { type MaybeRefOrGetter, onScopeDispose, type Ref, toValue, watch } from 'vue'

export interface UseConversationHistoryRemovalFocusReturn {
  track: (origin: Event | Element | null, id: string) => void
  follow: (origin: Event | Element | null, id: string) => void
}

const ROW = '[data-slot="conversation-history-item"]'
const MODAL = '[aria-modal="true"]'

const isLost = (active: Element | null): boolean =>
  !active || active === document.body || !active.isConnected

const modalHandedFocusOn = (active: Element | null, modalHeldFocus: boolean): boolean =>
  modalHeldFocus && !active?.closest(MODAL)

export function useConversationHistoryRemovalFocus(
  container: Ref<HTMLElement | null>,
  ids: MaybeRefOrGetter<readonly string[]>
): UseConversationHistoryRemovalFocusReturn {
  let pending: { id: string; index: number; keep: boolean; modal: boolean } | null = null
  let frame = 0
  let deadline = 0

  const rows = (): HTMLElement[] =>
    container.value ? Array.from(container.value.querySelectorAll<HTMLElement>(ROW)) : []

  const track = (origin: Event | Element | null, id: string) => {
    const source = origin instanceof Element ? origin : (origin?.target ?? null)
    const target = source instanceof Element ? source : null
    const row = target?.closest('li')?.querySelector<HTMLElement>(ROW) ?? null
    pending = { id, index: row ? rows().indexOf(row) : -1, keep: false, modal: false }
  }

  const follow = (origin: Event | Element | null, id: string) => {
    track(origin, id)
    if (!pending) return
    pending.keep = true
    cancelAnimationFrame(frame)
    deadline = performance.now() + 1000
    frame = requestAnimationFrame(refocus)
  }

  const refocus = () => {
    frame = 0
    if (!pending || !container.value) return
    const active = document.activeElement
    const lost = isLost(active) || modalHandedFocusOn(active, pending.modal)
    if (!lost) {
      if (performance.now() < deadline) frame = requestAnimationFrame(refocus)
      else pending = null
      return
    }
    const { id, index, keep } = pending
    pending = null
    const list = rows()
    const same = keep ? list.find((row) => row.dataset['key'] === id) : undefined
    const next = same ?? list[Math.min(Math.max(index, 0), list.length - 1)] ?? container.value
    next.focus()
  }

  watch(
    () => [...toValue(ids)],
    (next) => {
      if (!pending || pending.keep) return
      if (next.includes(pending.id)) {
        pending = null
        return
      }
      const active = document.activeElement
      pending.modal = isLost(active) || Boolean(active?.closest(MODAL))
      cancelAnimationFrame(frame)
      deadline = performance.now() + 1000
      frame = requestAnimationFrame(refocus)
    },
    { flush: 'post' }
  )

  onScopeDispose(() => {
    if (frame) cancelAnimationFrame(frame)
  })

  return { track, follow }
}
