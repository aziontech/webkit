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
  onTargetPointerleave: (event: PointerEvent, target: NavigationMenuHighlightTarget) => void
  onListPointerleave: (event: PointerEvent) => void
  syncToActiveTrigger: () => void
  hide: () => void
}

type HighlightRoot = Pick<UseNavigationMenuContextReturn, 'activeTriggerEl' | 'menuOpen'>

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
    if (!element) return
    activeTargetEl.value = element
    measureTarget(element)
  }

  const remeasure = () => {
    if (activeTargetEl.value) measureTarget(activeTargetEl.value)
  }

  const visible = computed(() => isVisible.value)

  return { activeTargetEl, selectorStyle, visible, hide, setTarget, remeasure }
}

function observeContainerResize(resolveContainer: () => HTMLElement | null, onResize: () => void) {
  let resizeObserver: ResizeObserver | undefined

  const disconnect = () => {
    resizeObserver?.disconnect()
    resizeObserver = undefined
  }

  watch(
    resolveContainer,
    (element) => {
      disconnect()
      if (!element || typeof globalThis.ResizeObserver === 'undefined') return
      resizeObserver = new globalThis.ResizeObserver(onResize)
      resizeObserver.observe(element)
    },
    { immediate: true }
  )

  onScopeDispose(disconnect)
}

function observeDirection(resolveContainer: () => HTMLElement | null, onChange: () => void) {
  let mutationObserver: MutationObserver | undefined

  const disconnect = () => {
    mutationObserver?.disconnect()
    mutationObserver = undefined
  }

  watch(
    resolveContainer,
    (element) => {
      disconnect()
      const owner = element?.closest('[dir]') ?? element?.ownerDocument.documentElement
      if (!owner || typeof globalThis.MutationObserver === 'undefined') return
      mutationObserver = new globalThis.MutationObserver(onChange)
      mutationObserver.observe(owner, { attributes: true, attributeFilter: ['dir'] })
    },
    { immediate: true }
  )

  onScopeDispose(disconnect)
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

  const leftTowardsList = (event: PointerEvent) => {
    const related = event.relatedTarget as Node | null
    return Boolean(related && resolveContainer()?.contains(related))
  }

  const onTargetPointerleave = (event: PointerEvent, target: NavigationMenuHighlightTarget) => {
    if (leftTowardsList(event)) return
    if (root.menuOpen.value && root.activeTriggerEl.value) {
      setTarget(root.activeTriggerEl.value)
      return
    }
    if (resolveHostElement(target) === activeTargetEl.value) hide()
  }

  const onListPointerleave = (event: PointerEvent) => {
    if (leftTowardsList(event)) return
    if (root.menuOpen.value) {
      syncToActiveTrigger()
      return
    }
    hide()
  }

  observeContainerResize(resolveContainer, remeasure)
  observeDirection(resolveContainer, remeasure)

  watch(
    () => root.activeTriggerEl.value,
    () => {
      if (root.menuOpen.value) syncToActiveTrigger()
    }
  )

  watch(
    () => root.menuOpen.value,
    (open) => {
      if (open) syncToActiveTrigger()
    }
  )

  return {
    selectorStyle,
    visible,
    setTarget,
    onTargetPointerleave,
    onListPointerleave,
    syncToActiveTrigger,
    hide
  }
}
