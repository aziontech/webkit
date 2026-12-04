import {
  computed,
  type ComputedRef,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onScopeDispose
} from 'vue'

import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
import { useTranslate } from '../../../../composables/use-translate'
import * as en from '../../../../locales/en'
import { tabbableIn } from '../../../../utils/tabbable'
import type { ToastRegion } from '../lib/toast-layout'
import type { ToastPosition, ToastStore } from './use-toast-store'

export interface UseToastRegionsReturn {
  setRegionEl: (position: ToastPosition, el: unknown) => void
  regionLabel: ComputedRef<string>
}

const listenToRegion = (
  el: HTMLElement,
  onMouseenter: () => void,
  onLeave: () => void,
  onFocusin: () => void,
  onFocusout: (event: FocusEvent) => void,
  onKeydown: (event: KeyboardEvent) => void
) => {
  el.addEventListener('mouseenter', onMouseenter)
  el.addEventListener('mouseleave', onLeave)
  el.addEventListener('focusin', onFocusin)
  el.addEventListener('focusout', onFocusout)
  el.addEventListener('keydown', onKeydown)
  return () => {
    el.removeEventListener('mouseenter', onMouseenter)
    el.removeEventListener('mouseleave', onLeave)
    el.removeEventListener('focusin', onFocusin)
    el.removeEventListener('focusout', onFocusout)
    el.removeEventListener('keydown', onKeydown)
  }
}

const escapedToastId = (event: KeyboardEvent) => {
  if (event.key !== 'Escape' || event.defaultPrevented) return undefined
  const card = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-toast-id]')
  const id = card?.dataset['toastId']
  if (!id) return undefined
  event.preventDefault()
  event.stopPropagation()
  return id
}

const focusFront = (regionEl: HTMLElement | undefined) => {
  const front = regionEl?.querySelector<HTMLElement>('[data-front]')
  if (!front) return false
  const control = front.querySelector<HTMLElement>(
    'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
  )
  ;(control ?? front).focus()
  return true
}

const isHotkey = (event: KeyboardEvent) => event.altKey && event.code === 'KeyT'

const focusNextToast = (regionEl: HTMLElement | undefined, id: string) =>
  Boolean(regionEl?.querySelector(`[data-toast-id]:not([data-toast-id="${CSS.escape(id)}"])`)) &&
  focusFront(regionEl)

const createReturnFocus = () => {
  let target: HTMLElement | null = null
  return {
    remember: (el: HTMLElement | null) => {
      target = el
    },
    restore: () => {
      const el = target
      target = null
      if (!el?.isConnected) return false
      el.focus()
      return true
    }
  }
}

function regionLabelOf(shortcutsEnabled: ComputedRef<boolean>): ComputedRef<string> {
  const { t } = useTranslate({ toast: en.toast })
  return computed(() =>
    shortcutsEnabled.value ? t('toast.region', { hotkey: 'Alt+T' }) : t('toast.regionName')
  )
}

function listenToDocumentKeys(handler: (event: KeyboardEvent) => void): void {
  onMounted(() => document.addEventListener('keydown', handler))
  onBeforeUnmount(() => document.removeEventListener('keydown', handler))
}

/** Timers stop while the window is hidden or loses focus, so a toast never expires unseen (WCAG 2.2.1). */
function pauseWhileWindowInactive(store: ToastStore): void {
  const pause = () => store.pause('window')
  const resume = () => {
    if (document.visibilityState !== 'hidden') store.resume('window')
  }
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') pause()
    else if (document.hasFocus()) resume()
  }
  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', pause)
    window.addEventListener('focus', resume)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('blur', pause)
    window.removeEventListener('focus', resume)
    store.resume('window')
  })
}

/** `Tab` on the last control of the toasts goes back to where the hotkey took focus from. */
const isTabPastLast = (event: KeyboardEvent) => {
  if (event.key !== 'Tab' || event.shiftKey || event.defaultPrevented) return false
  const region = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  const last = region ? tabbableIn(region).pop() : undefined
  return Boolean(last && last === document.activeElement)
}

/** Keeps one element per position and its listeners, swapped when the element changes. */
function trackRegionEls(listen: (position: ToastPosition, el: HTMLElement) => () => void) {
  const regionEls = new Map<ToastPosition, HTMLElement>()
  const cleanups = new Map<ToastPosition, () => void>()
  const setRegionEl = (position: ToastPosition, el: unknown) => {
    if (el instanceof HTMLElement && regionEls.get(position) === el) return
    cleanups.get(position)?.()
    cleanups.delete(position)
    if (el instanceof HTMLElement) {
      regionEls.set(position, el)
      cleanups.set(position, listen(position, el))
    } else regionEls.delete(position)
  }
  onScopeDispose(() => {
    cleanups.forEach((cleanup) => cleanup())
    cleanups.clear()
  })
  return { regionEls, setRegionEl }
}

export function useToastRegions(
  store: ToastStore,
  regions: ComputedRef<ToastRegion[]>,
  isActive: ComputedRef<boolean>,
  onEnter: (position: ToastPosition) => void,
  onLeave: () => void,
  onFocusin: (position: ToastPosition) => void,
  onFocusout: (event: FocusEvent) => void
): UseToastRegionsReturn {
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const { regionEls, setRegionEl } = trackRegionEls((position, el) =>
    listenToRegion(
      el,
      () => onEnter(position),
      onLeave,
      () => onFocusin(position),
      onFocusout,
      onRegionKeydown
    )
  )

  const returnFocus = createReturnFocus()

  const onHotkey = (event: KeyboardEvent) => {
    if (!isHotkey(event) || !isActive.value || !shortcutsEnabled.value) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (previous?.closest('[data-toast-region]')) {
      if (returnFocus.restore()) event.preventDefault()
      return
    }
    const region = regions.value.find((r) => r.live.length > 0)
    if (region && focusFront(regionEls.get(region.position))) {
      event.preventDefault()
      returnFocus.remember(previous)
    }
  }

  const onRegionKeydown = (event: KeyboardEvent) => {
    if (isTabPastLast(event)) {
      if (returnFocus.restore()) event.preventDefault()
      return
    }
    const id = escapedToastId(event)
    if (!id) return
    const regionEl = event.currentTarget instanceof HTMLElement ? event.currentTarget : undefined
    store.dismiss(id)
    void nextTick(() => focusNextToast(regionEl, id) || returnFocus.restore())
  }

  listenToDocumentKeys(onHotkey)
  pauseWhileWindowInactive(store)

  return { setRegionEl, regionLabel: regionLabelOf(shortcutsEnabled) }
}
