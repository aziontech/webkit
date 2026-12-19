import { defaultDocument, defaultWindow, useScrollLock } from '@vueuse/core'
import { getCurrentScope, type MaybeRefOrGetter, onScopeDispose, toValue, watch } from 'vue'

let holders = 0
let previousPadding = ''

const gutterIsStable = (root: globalThis.HTMLElement): boolean =>
  (defaultWindow?.getComputedStyle(root).scrollbarGutter ?? '').startsWith('stable')

function compensate(): void {
  holders += 1
  if (holders > 1 || !defaultDocument || !defaultWindow) return
  const root = defaultDocument.documentElement
  const body = defaultDocument.body
  previousPadding = body.style.paddingInlineEnd
  if (gutterIsStable(root)) return
  const gap = defaultWindow.innerWidth - root.clientWidth
  if (gap > 0) body.style.paddingInlineEnd = `${gap}px`
}

function restore(): void {
  if (holders === 0) return
  holders -= 1
  if (holders > 0 || !defaultDocument) return
  defaultDocument.body.style.paddingInlineEnd = previousPadding
}

export function usePageScrollLock(locked: MaybeRefOrGetter<boolean>): void {
  const isLocked = useScrollLock(defaultDocument?.body)
  let holding = false

  const release = () => {
    if (!holding) return
    holding = false
    restore()
  }

  watch(
    () => toValue(locked),
    (on) => {
      if (on && !holding) {
        holding = true
        compensate()
      } else if (!on) {
        release()
      }
      isLocked.value = on
    },
    { immediate: true, flush: 'sync' }
  )

  if (getCurrentScope()) onScopeDispose(release)
}
