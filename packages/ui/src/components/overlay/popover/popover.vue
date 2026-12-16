<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, provide, ref, useAttrs, useId, watch } from 'vue'

  import { useAnchoredPopover } from '../../../composables/use-anchored-popover'
  import { useOpenState } from '../../../composables/use-open-state'
  import { useOverlayLayer } from '../../../composables/use-overlay-layer'
  import { tabbableIn } from '../../../utils/tabbable'
  import { usePopoverSides } from './composables/use-popover-sides'
  import type { PopoverAlign, PopoverSide, PopoverSize } from './injection-key'
  import { PopoverInjectionKey } from './injection-key'

  defineOptions({
    name: 'Popover',
    inheritAttrs: false
  })

  const FOCUSABLE_SELECTOR =
    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

  defineSlots<{
    default(): unknown
  }>()

  export interface PopoverProps {
    /**
     * Side of the trigger the panel opens on, flipped when it does not fit; `'start'` and `'end'`
     * fall back below, then above, the trigger when neither horizontal side fits (a phone);
     * `'auto'` opens below, or above when there is no room below.
     */
    side?: PopoverSide | 'auto'
    /** Alignment along the trigger edge. */
    align?: PopoverAlign
    /** Pixel gap between the trigger and the panel. */
    sideOffset?: number
    /** Prevents the trigger from opening the panel and applies disabled tokens. */
    disabled?: boolean
    /**
     * Panel width preset mapped to container tokens: `'small'` (`--container-xs`), `'medium'`
     * (`--container-sm`), `'large'` (`--container-md`). When omitted, the panel sizes fluidly between
     * `--container-3xs` and `--container-xs`.
     */
    size?: PopoverSize
    /** Initial open state when uncontrolled. */
    defaultOpen?: boolean
    /** Light-dismiss: when true, the panel closes on outside-click and `Esc`. Set false to keep it open until the trigger or `PopoverClose` closes it. */
    dismissible?: boolean
  }

  const props = withDefaults(defineProps<PopoverProps>(), {
    side: 'bottom',
    align: 'start',
    sideOffset: 4,
    disabled: false,
    size: undefined,
    defaultOpen: false,
    dismissible: true
  })

  /** Controlled open state. Use with v-model:open; while unbound the popover is uncontrolled and starts at defaultOpen. */
  const openModel = defineModel<boolean>('open', { default: undefined as never })

  const attrs = useAttrs()
  const uid = useId()

  const triggerEl = ref<globalThis.HTMLElement | null>(null)
  const panelEl = ref<globalThis.HTMLElement | null>(null)

  const testId = computed(() =>
    typeof attrs['data-testid'] === 'string' ? attrs['data-testid'] : 'popover'
  )

  const triggerId = `${uid}-trigger`
  const contentId = `${uid}-content`
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`

  const disabledRef = computed(() => props.disabled)
  const { isOpen: isOpenRef, setOpen } = useOpenState(openModel, {
    defaultOpen: props.defaultOpen,
    disabled: disabledRef
  })

  const hasTitle = ref(false)
  const hasDescription = ref(false)

  const sides = usePopoverSides(() => props.side)
  const { resolvedSide, resolvedAlign, panelStyle } = useAnchoredPopover({
    triggerRef: triggerEl,
    panelRef: panelEl,
    isOpen: isOpenRef,
    side: sides.side,
    align: () => props.align,
    sideOffset: () => props.sideOffset,
    autoSides: sides.autoSides
  })

  const { isTop, isFocusTop, isChainTop, isInsideHigherLayer, lowerLayerElement } = useOverlayLayer(
    isOpenRef,
    { element: panelEl, chain: true }
  )

  function focusTrigger() {
    const trigger = triggerEl.value
    if (!trigger) return
    const target = trigger.matches(FOCUSABLE_SELECTOR)
      ? trigger
      : (trigger.querySelector<globalThis.HTMLElement>(FOCUSABLE_SELECTOR) ?? trigger)
    target.focus({ preventScroll: true })
  }

  const getFocusable = (): globalThis.HTMLElement[] =>
    panelEl.value ? tabbableIn(panelEl.value) : []

  function onDocumentMousedown(event: globalThis.MouseEvent) {
    if (!isOpenRef.value) return
    if (!props.dismissible) return
    const target = event.target as globalThis.Node | null
    if (!target) return
    if (isInsideHigherLayer(target) || !isChainTop.value) return
    if (triggerEl.value?.contains(target)) return
    if (panelEl.value?.contains(target)) return
    setOpen(false)
  }

  function tabbableAfterTrigger(): globalThis.HTMLElement | null {
    const trigger = triggerEl.value
    const scope = lowerLayerElement() ?? globalThis.document?.body
    if (!trigger || !scope) return null
    const panel = panelEl.value
    const all = Array.from(
      scope.querySelectorAll<globalThis.HTMLElement>(FOCUSABLE_SELECTOR)
    ).filter(
      (el) => !panel?.contains(el) && !trigger.contains(el) && el.getClientRects().length > 0
    )
    const after = all.find((el) =>
      Boolean(trigger.compareDocumentPosition(el) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING)
    )
    return after ?? (scope === globalThis.document?.body ? null : (all[0] ?? null))
  }

  function tabOutOfPanel(
    event: globalThis.KeyboardEvent,
    active: globalThis.HTMLElement,
    items: globalThis.HTMLElement[]
  ) {
    if (event.shiftKey && (active === items[0] || items.length === 0)) {
      event.preventDefault()
      focusTrigger()
      return
    }

    if (!event.shiftKey && (active === items[items.length - 1] || items.length === 0)) {
      event.preventDefault()
      const next = tabbableAfterTrigger()
      setOpen(false)
      if (next) next.focus({ preventScroll: true })
      else focusTrigger()
    }
  }

  function onTabKey(event: globalThis.KeyboardEvent) {
    if (!isFocusTop.value) return
    const trigger = triggerEl.value
    const panel = panelEl.value
    if (!trigger || !panel) return

    const focusables = getFocusable()
    const active = globalThis.document?.activeElement as globalThis.HTMLElement | null
    const first = focusables[0]

    if (active && trigger.contains(active) && !event.shiftKey && first) {
      event.preventDefault()
      first.focus({ preventScroll: true })
      return
    }

    if (active && panel.contains(active)) tabOutOfPanel(event, active, focusables)
  }

  function onDocumentKeydown(event: globalThis.KeyboardEvent) {
    if (!isOpenRef.value || event.defaultPrevented) return

    if (event.key === 'Tab') onTabKey(event)
    else if (event.key === 'Escape' && isTop.value && props.dismissible && !event.isComposing) {
      event.preventDefault()
      setOpen(false)
      focusTrigger()
    }
  }

  watch(
    isOpenRef,
    (open) => {
      if (open) {
        globalThis.document?.addEventListener('mousedown', onDocumentMousedown)
        globalThis.document?.addEventListener('keydown', onDocumentKeydown, true)
      } else {
        globalThis.document?.removeEventListener('mousedown', onDocumentMousedown)
        globalThis.document?.removeEventListener('keydown', onDocumentKeydown, true)
      }
    },
    { immediate: true }
  )

  watch(isOpenRef, async (open, wasOpen) => {
    if (!open || wasOpen) return
    await nextTick()
    const panel = panelEl.value
    if (!panel || panel.contains(globalThis.document?.activeElement ?? null)) return
    getFocusable()[0]?.focus({ preventScroll: true })
  })

  onBeforeUnmount(() => {
    globalThis.document?.removeEventListener('mousedown', onDocumentMousedown)
    globalThis.document?.removeEventListener('keydown', onDocumentKeydown, true)
  })

  provide(PopoverInjectionKey, {
    testId: testId.value,
    isOpen: isOpenRef,
    disabled: disabledRef,
    side: resolvedSide,
    align: resolvedAlign,
    size: computed(() => props.size),
    panelStyle,
    triggerId,
    contentId,
    titleId,
    descriptionId,
    triggerEl,
    panelEl,
    setOpen,
    focusTrigger,
    registerTitle: () => {
      hasTitle.value = true
    },
    unregisterTitle: () => {
      hasTitle.value = false
    },
    registerDescription: () => {
      hasDescription.value = true
    },
    unregisterDescription: () => {
      hasDescription.value = false
    },
    hasTitle,
    hasDescription
  })
</script>

<template>
  <div
    data-slot="popover"
    v-bind="attrs"
    :data-testid="testId"
    :data-state="isOpenRef ? 'open' : 'closed'"
    :data-disabled="disabled || null"
    :data-side="side"
    :data-align="align"
    class="inline-flex align-middle"
  >
    <slot />
  </div>
</template>
