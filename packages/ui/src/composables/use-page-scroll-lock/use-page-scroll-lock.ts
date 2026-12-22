import { defaultDocument, defaultWindow, isIOS } from '@vueuse/core'
import { getCurrentScope, type MaybeRefOrGetter, onScopeDispose, toValue, watch } from 'vue'

let holders = 0
let previousPadding = ''
let previousOverflow = ''

const gutterIsStable = (root: globalThis.HTMLElement): boolean =>
  (defaultWindow?.getComputedStyle(root).scrollbarGutter ?? '').startsWith('stable')

function scrollsInside(el: globalThis.Element): boolean {
  const style = globalThis.getComputedStyle(el)
  if (style.overflowX === 'scroll' || style.overflowY === 'scroll') return true
  if (style.overflowX === 'auto' && el.clientWidth < el.scrollWidth) return true
  if (style.overflowY === 'auto' && el.clientHeight < el.scrollHeight) return true
  const parent = el.parentElement
  return parent !== null && parent.tagName !== 'BODY' && scrollsInside(parent)
}

const onTouchmove = (event: globalThis.TouchEvent): void => {
  if (event.touches.length > 1) return
  if (event.target instanceof globalThis.Element && scrollsInside(event.target)) return
  event.preventDefault()
}

function compensate(): void {
  if (!defaultDocument || !defaultWindow) return
  const root = defaultDocument.documentElement
  const body = defaultDocument.body
  previousPadding = body.style.paddingInlineEnd
  if (gutterIsStable(root)) return
  const gap = defaultWindow.innerWidth - root.clientWidth
  if (gap > 0) body.style.paddingInlineEnd = `${gap}px`
}

function hold(): void {
  holders += 1
  if (holders > 1 || !defaultDocument) return
  compensate()
  const body = defaultDocument.body
  previousOverflow = body.style.overflow
  body.style.overflow = 'hidden'
  if (isIOS) body.addEventListener('touchmove', onTouchmove, { passive: false })
}

function restore(): void {
  if (holders === 0) return
  holders -= 1
  if (holders > 0 || !defaultDocument) return
  const body = defaultDocument.body
  body.style.paddingInlineEnd = previousPadding
  body.style.overflow = previousOverflow
  if (isIOS) body.removeEventListener('touchmove', onTouchmove)
}

export function usePageScrollLock(locked: MaybeRefOrGetter<boolean>): void {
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
        hold()
      } else if (!on) {
        release()
      }
    },
    { immediate: true, flush: 'sync' }
  )

  if (getCurrentScope()) onScopeDispose(release)
}
