import {
  type ComponentPublicInstance,
  computed,
  type ComputedRef,
  type CSSProperties,
  type MaybeRefOrGetter,
  onScopeDispose,
  ref,
  shallowRef,
  toValue,
  watch
} from 'vue'

import { resolveHostElement } from '../lib/host-element'
import type { UseNavigationMenuContextReturn } from './use-navigation-menu-context'

export type NavigationMenuHighlightTarget = HTMLElement | ComponentPublicInstance | null

export interface UseNavigationMenuListHighlightReturn {
  selectorStyle: ComputedRef<CSSProperties>
  visible: ComputedRef<boolean>
  setTarget: (target: NavigationMenuHighlightTarget) => void
  setCurrent: (element: HTMLElement) => void
  releaseCurrent: (element: HTMLElement) => void
  onTargetPointerleave: (event: PointerEvent, target: NavigationMenuHighlightTarget) => void
  onListPointerleave: (event: PointerEvent) => void
  syncToActiveTrigger: () => void
  hide: () => void
}

type HighlightRoot = Pick<UseNavigationMenuContextReturn, 'activeTriggerEl' | 'menuOpen'>

const isHovered = (element: HTMLElement | null) =>
  Boolean(element?.matches(':hover') && globalThis.matchMedia('(hover: hover)').matches)

function createHighlightTarget(resolveContainer: () => HTMLElement | null) {
  const activeTargetEl = shallowRef<HTMLElement | null>(null)
  const isVisible = ref(false)
  const metrics = ref({ left: 0, top: 0, width: 0, height: 0 })

  const selectorStyle = computed<CSSProperties>(() => ({
    translate: `${metrics.value.left}px ${metrics.value.top}px`,
    width: `${metrics.value.width}px`,
    height: `${metrics.value.height}px`,
    opacity: isVisible.value ? 1 : 0
  }))

  const measureTarget = (target: HTMLElement) => {
    const containerEl = resolveContainer()
    if (!containerEl) return
    const containerRect = containerEl.getBoundingClientRect()
    const targetRect = target.getBoundingClientRect()
    if (targetRect.width === 0 || targetRect.height === 0) return
    metrics.value = {
      left: targetRect.left - containerRect.left,
      top: targetRect.top - containerRect.top,
      width: targetRect.width,
      height: targetRect.height
    }
    isVisible.value = true
  }

  const hide = () => {
    isVisible.value = false
    activeTargetEl.value = null
  }

  const setTarget = (target: NavigationMenuHighlightTarget) => {
    const element = resolveHostElement(target)
    if (!element || !resolveContainer()?.contains(element)) return
    activeTargetEl.value = element
    measureTarget(element)
  }

  const remeasure = () => {
    if (activeTargetEl.value) measureTarget(activeTargetEl.value)
  }

  const visible = computed(() => isVisible.value)

  return { activeTargetEl, selectorStyle, visible, hide, setTarget, remeasure }
}

function observeLayout(resolveContainer: () => HTMLElement | null, onChange: () => void) {
  let resizeObserver: ResizeObserver | undefined
  let mutationObserver: MutationObserver | undefined

  const disconnect = () => {
    resizeObserver?.disconnect()
    mutationObserver?.disconnect()
    resizeObserver = mutationObserver = undefined
  }

  watch(
    resolveContainer,
    (element) => {
      disconnect()
      if (!element || typeof globalThis.ResizeObserver === 'undefined') return
      const list = element.querySelector('ul')
      const sizes = (resizeObserver = new globalThis.ResizeObserver(onChange))
      const observeItems = () => {
        for (const item of list?.children ?? []) sizes.observe(item)
      }
      sizes.observe(element)
      observeItems()
      mutationObserver = new globalThis.MutationObserver(() => {
        observeItems()
        onChange()
      })
      mutationObserver.observe(element.closest('[dir]') ?? element.ownerDocument.documentElement, {
        attributes: true,
        attributeFilter: ['dir']
      })
      if (list) mutationObserver.observe(list, { childList: true })
    },
    { immediate: true }
  )

  onScopeDispose(disconnect)
}

function followOpenMenu(root: HighlightRoot, onOpenTrigger: () => void, onClose: () => void) {
  watch(
    () => root.activeTriggerEl.value,
    () => {
      if (root.menuOpen.value) onOpenTrigger()
    }
  )

  watch(
    () => root.menuOpen.value,
    (open) => {
      if (open) onOpenTrigger()
      else onClose()
    }
  )
}

export function useNavigationMenuListHighlight(
  container: MaybeRefOrGetter<NavigationMenuHighlightTarget>,
  root: HighlightRoot
): UseNavigationMenuListHighlightReturn {
  const resolveContainer = () => resolveHostElement(toValue(container))
  const { activeTargetEl, selectorStyle, visible, hide, setTarget, remeasure } =
    createHighlightTarget(resolveContainer)

  const syncToActiveTrigger = () => {
    if (root.activeTriggerEl.value) setTarget(root.activeTriggerEl.value)
  }

  let currentEl: HTMLElement | null = null

  const rest = () => {
    const openEl = root.menuOpen.value ? root.activeTriggerEl.value : null
    const target = [openEl, currentEl].find((el) => el && resolveContainer()?.contains(el))
    if (target) setTarget(target)
    else hide()
  }

  const setCurrent = (element: HTMLElement) => {
    if (!resolveContainer()?.contains(element)) return
    currentEl = element
    rest()
  }

  const releaseCurrent = (element: HTMLElement) => {
    if (currentEl !== element) return
    currentEl = null
    if (activeTargetEl.value === element) hide()
  }

  const leftTowardsList = (event: PointerEvent) => {
    const related = event.relatedTarget as Node | null
    return Boolean(related && resolveContainer()?.contains(related))
  }

  const onTargetPointerleave = (event: PointerEvent, target: NavigationMenuHighlightTarget) => {
    if (leftTowardsList(event)) return
    if (root.menuOpen.value || resolveHostElement(target) === activeTargetEl.value) rest()
  }

  const onListPointerleave = (event: PointerEvent) => {
    if (!leftTowardsList(event)) rest()
  }

  observeLayout(resolveContainer, remeasure)

  followOpenMenu(root, syncToActiveTrigger, () => {
    if (!isHovered(activeTargetEl.value)) rest()
  })

  return {
    selectorStyle,
    visible,
    setTarget,
    setCurrent,
    releaseCurrent,
    onTargetPointerleave,
    onListPointerleave,
    syncToActiveTrigger,
    hide
  }
}
