import { nextTick, onScopeDispose, type Ref, toValue, watch } from 'vue'

import type { DataTableRowFocusHost } from './use-data-table-row-focus'

type RefocusHost = Pick<DataTableRowFocusHost, 'active' | 'rows' | 'index' | 'root'>

const MAX_ATTEMPTS = 60

const focusLost = (): boolean => {
  const active = globalThis.document?.activeElement
  return !active || active === globalThis.document.body
}

const modalOpen = (): boolean => Boolean(globalThis.document?.querySelector('[aria-modal="true"]'))

const landedInFooter = (root: HTMLElement | null): boolean => {
  const active = globalThis.document?.activeElement
  return Boolean(root && active && root.contains(active) && !active.closest('[data-focus-row]'))
}

const focusGone = (host: RefocusHost, modal: { seen: boolean }): boolean =>
  focusLost() || (modal.seen && landedInFooter(host.root()))

const focusNear = (
  host: RefocusHost,
  focusId: Ref<string | null>,
  focusedIndex: number,
  focus: (id: string) => void
): void => {
  const list = toValue(host.rows)
  const target = list[focusedIndex] ?? list[focusedIndex - 1]
  if (target) {
    focus(target.id)
    return
  }
  focusId.value = null
  host.root()?.querySelector<HTMLElement>('[data-focus-table]')?.focus()
}

const refocus = (
  host: RefocusHost,
  focusId: Ref<string | null>,
  focusedIndex: number,
  focus: (id: string) => void,
  attempt: number,
  modal: { seen: boolean }
): boolean => {
  const id = focusId.value
  if (!id || host.index.value.has(id) || focusedIndex < 0) return false
  const lost = focusGone(host, modal)
  if (modalOpen()) modal.seen = true
  if (attempt < MAX_ATTEMPTS && (modalOpen() || !lost)) return true
  if (lost) focusNear(host, focusId, focusedIndex, focus)
  return false
}

export function useDataTableRowRefocus(
  host: RefocusHost,
  focusId: Ref<string | null>,
  focusedAt: Readonly<Ref<number>>,
  focus: (id: string) => void
): void {
  let frame = 0
  const focusAfterRemoval = (attempt = 0, modal = { seen: false }): void => {
    if (refocus(host, focusId, focusedAt.value, focus, attempt, modal))
      frame = globalThis.requestAnimationFrame(() => focusAfterRemoval(attempt + 1, modal))
  }
  onScopeDispose(() => globalThis.cancelAnimationFrame?.(frame))
  watch(
    () => host.index.value,
    () => {
      if (!toValue(host.active) || !focusId.value || host.index.value.has(focusId.value)) return
      if (typeof globalThis.requestAnimationFrame !== 'function') return
      void nextTick(() => focusAfterRemoval())
    },
    { flush: 'post' }
  )
}
