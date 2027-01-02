import { type MaybeRefOrGetter, onScopeDispose, onUpdated, toValue, watch } from 'vue'

const ACTION_FOCUSABLE =
  'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [data-tree-parked]'

function park(el: globalThis.HTMLElement): void {
  if (el.hasAttribute('data-tree-parked')) return
  el.setAttribute('data-tree-parked', el.getAttribute('tabindex') ?? '')
  el.setAttribute('tabindex', '-1')
}

function restore(el: globalThis.HTMLElement): void {
  const original = el.getAttribute('data-tree-parked')
  if (original === null) return
  if (original) el.setAttribute('tabindex', original)
  else el.removeAttribute('tabindex')
  el.removeAttribute('data-tree-parked')
}

export function useTreeActionStops(
  region: MaybeRefOrGetter<globalThis.HTMLElement | null>,
  isStop: MaybeRefOrGetter<boolean>
): void {
  let observer: globalThis.MutationObserver | undefined

  const sync = (): void => {
    const controls = toValue(region)?.querySelectorAll<globalThis.HTMLElement>(ACTION_FOCUSABLE)
    controls?.forEach(toValue(isStop) ? restore : park)
  }

  const disconnect = (): void => {
    observer?.disconnect()
    observer = undefined
  }

  onUpdated(sync)
  watch(() => toValue(isStop), sync, { flush: 'post' })
  watch(
    () => toValue(region),
    (el) => {
      disconnect()
      if (!el) return
      sync()
      observer = new globalThis.MutationObserver(sync)
      observer.observe(el, { childList: true, subtree: true })
    },
    { immediate: true, flush: 'post' }
  )
  onScopeDispose(disconnect)
}
