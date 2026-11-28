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

export function useToastRegions(
  store: ToastStore,
  regions: ComputedRef<ToastRegion[]>,
  isActive: ComputedRef<boolean>,
  onEnter: (position: ToastPosition) => void,
  onLeave: () => void,
  onFocusin: (position: ToastPosition) => void,
  onFocusout: (event: FocusEvent) => void
): UseToastRegionsReturn {
  const regionEls = new Map<ToastPosition, HTMLElement>()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const regionLabel = regionLabelOf(shortcutsEnabled)
  const regionCleanups = new Map<ToastPosition, () => void>()

  const setRegionEl = (position: ToastPosition, el: unknown) => {
    if (el instanceof HTMLElement && regionEls.get(position) === el) return
    regionCleanups.get(position)?.()
    regionCleanups.delete(position)
    if (el instanceof HTMLElement) {
      regionEls.set(position, el)
      regionCleanups.set(
        position,
        listenToRegion(
          el,
          () => onEnter(position),
          onLeave,
          () => onFocusin(position),
          onFocusout,
          onRegionKeydown
        )
      )
    } else regionEls.delete(position)
  }

  onScopeDispose(() => {
    regionCleanups.forEach((cleanup) => cleanup())
    regionCleanups.clear()
  })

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
    const id = escapedToastId(event)
    if (!id) return
    const regionEl = event.currentTarget instanceof HTMLElement ? event.currentTarget : undefined
    store.dismiss(id)
    void nextTick(() => focusNextToast(regionEl, id) || returnFocus.restore())
  }

  listenToDocumentKeys(onHotkey)

  return { setRegionEl, regionLabel }
}
