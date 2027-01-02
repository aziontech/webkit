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
import { useWindowInactive } from '../../../../composables/use-window-inactive'
import * as en from '../../../../locales/en'
import { tabbableIn } from '../../../../utils/tabbable'
import { yieldToFocus } from '../../../../utils/yield-to-focus'
import type { ToastRegion } from '../lib/toast-layout'
import type { ToastPosition, ToastStore } from './use-toast-store'

export interface UseToastRegionsReturn {
  setRegionEl: (position: ToastPosition, el: unknown) => void
  regionLabel: ComputedRef<string>
  /** Called before the stack changes: when the change takes the focused control away, focus moves to the front toast, else back to where `Alt+T` took it from. */
  keepFocus: () => void
}

const listenToRegion = (
  el: HTMLElement,
  onMouseenter: () => void,
  onLeave: () => void,
  onFocusin: (event: FocusEvent) => void,
  onFocusout: (event: FocusEvent) => void,
  onKeydown: (event: KeyboardEvent) => void
) => {
  el.addEventListener('mouseenter', onMouseenter)
  el.addEventListener('mouseleave', onLeave)
  el.addEventListener('focusin', onFocusin)
  el.addEventListener('focusout', onFocusout)
  el.addEventListener('keydown', onKeydown)
  const stopYielding = yieldToFocus(el)
  return () => {
    stopYielding()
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

const keepFocusIn = (returnFocus: ReturnType<typeof createReturnFocus>) => {
  const active = typeof document === 'undefined' ? null : document.activeElement
  const card = active?.closest<HTMLElement>('[data-toast-id]')
  const regionEl = card?.closest<HTMLElement>('[data-toast-region]')
  if (!card || !regionEl) return
  void nextTick(() => {
    const now = document.activeElement
    const isLeaving = card.hasAttribute('data-removing') && card.contains(now)
    if (now && now !== document.body && !isLeaving) return
    if (!focusFront(regionEl)) returnFocus.restore()
  })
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

const isTabPastLast = (event: KeyboardEvent) => {
  if (event.key !== 'Tab' || event.shiftKey || event.defaultPrevented) return false
  const region = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  const active = document.activeElement
  if (!region || !active || !region.contains(active)) return false
  return !tabbableIn(region).some(
    (el) => el !== active && active.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING
  )
}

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
  onFocusin: (position: ToastPosition, event: FocusEvent) => void,
  onFocusout: (event: FocusEvent) => void
): UseToastRegionsReturn {
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const { regionEls, setRegionEl } = trackRegionEls((position, el) =>
    listenToRegion(
      el,
      () => onEnter(position),
      onLeave,
      (event) => onFocusin(position, event),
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
    if (id) store.dismiss(id)
  }

  listenToDocumentKeys(onHotkey)
  useWindowInactive(
    () => store.pause('window'),
    () => store.resume('window')
  )

  return {
    setRegionEl,
    regionLabel: regionLabelOf(shortcutsEnabled),
    keepFocus: () => keepFocusIn(returnFocus)
  }
}
