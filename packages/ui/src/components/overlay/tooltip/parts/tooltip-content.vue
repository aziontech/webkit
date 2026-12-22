<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'

  import { useAnchoredPopover } from '../../../../composables/use-anchored-popover'
  import { useControllable } from '../../../../composables/use-controllable'
  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useOverlayLayer } from '../../../../composables/use-overlay-layer'
  import { useTeleportReady } from '../../../../composables/use-teleport-ready'
  import { usePortalLocale } from '../../../../composables/use-translate'
  import { useDescribedTrigger } from '../composables/use-described-trigger'
  import { createPressGuard } from '../lib/focus-opens'
  import { claimOpenTooltip, releaseOpenTooltip } from '../lib/open-tooltip'
  import { createTimer } from '../lib/timer'
  import type { TooltipAlign, TooltipSide } from '../tooltip.vue'

  defineOptions({
    name: 'TooltipContent',
    inheritAttrs: false
  })

  export interface TooltipContentState {
    /** The tooltip is open. */
    open: boolean
    /** Side the panel resolved to. */
    side: TooltipSide
    /** Alignment the panel resolved to. */
    align: TooltipAlign
  }

  export interface TooltipContentProps {
    /** Returns the trigger span the tooltip listens on and anchors to. */
    trigger: () => HTMLElement | null
    /** Test id of the trigger; the panel takes it with the panel suffix. */
    testId: string
    /** Plain text shown inside the tooltip. */
    content: string
    /** Side of the trigger the tooltip opens on, flipped when it does not fit; `'auto'` takes the first side that fits, in the order top, bottom, end, start. */
    side?: TooltipSide | 'auto'
    /** Alignment along the trigger edge. */
    align?: TooltipAlign
    /** Pixel gap between the trigger and the tooltip. */
    sideOffset?: number
    /** Hover-open delay in milliseconds. */
    delay?: number
    /** Disables tooltip activation. */
    disabled?: boolean
    /** Initial open state when uncontrolled. */
    defaultOpen?: boolean
    /** BCP 47 language tag of `content` when it differs from the page; set on the panel. */
    lang?: string
  }

  const props = withDefaults(defineProps<TooltipContentProps>(), {
    side: 'top',
    align: 'center',
    sideOffset: 8,
    delay: 200,
    disabled: false,
    defaultOpen: false,
    lang: ''
  })

  const emit = defineEmits<{
    /** The open state and the resolved placement, mirrored on the trigger. */
    state: [state: TooltipContentState]
  }>()

  const CLOSE_GRACE_MS = 100
  const LONG_PRESS_MS = 500
  const TOUCH_HIDE_MS = 1500

  /** Controlled open state. Use with v-model:open; while unbound the tooltip starts at defaultOpen. */
  const openModel = defineModel<boolean>('open', { default: undefined as never })

  const uid = useId()
  const triggerEl = computed<HTMLElement | null>(() => props.trigger())
  const panelEl = ref<HTMLElement | null>(null)
  const hoverTimer = createTimer()
  const closeTimer = createTimer()
  const pressTimer = createTimer()
  let escaped = false
  const pressGuard = createPressGuard()

  const tooltipId = computed(() => `${uid}-tooltip`)

  const openProp = computed<boolean | undefined>(() => openModel.value)

  const isOpen = useControllable<boolean>({
    prop: openProp,
    defaultProp: props.defaultOpen,
    onChange: (value) => {
      openModel.value = value
    }
  })

  const { resolvedSide, resolvedAlign, panelStyle, anchored, updatePosition } = useAnchoredPopover({
    triggerRef: triggerEl,
    panelRef: panelEl,
    isOpen,
    side: () => props.side,
    align: () => props.align,
    sideOffset: () => props.sideOffset,
    autoSides: ['top', 'bottom', 'end', 'start'],
    onDismiss: () => closeTooltip()
  })

  const isShown = () => isOpen.value && Boolean(props.content)

  const { isTop } = useOverlayLayer(isShown, {
    element: panelEl,
    transient: true
  })

  function clearTimers() {
    hoverTimer.clear()
    closeTimer.clear()
    pressTimer.clear()
  }

  function setOpen(next: boolean) {
    if (next && (props.disabled || !props.content)) return
    if (next) claimOpenTooltip(closeTooltip)
    else releaseOpenTooltip(closeTooltip)
    if (isOpen.value !== next) isOpen.set(next)
  }

  function scheduleOpen() {
    closeTimer.clear()
    if (props.disabled || !props.content || escaped) return
    if (isOpen.value) return
    hoverTimer.start(() => setOpen(true), props.delay)
  }

  function closeTooltip() {
    clearTimers()
    setOpen(false)
  }

  function scheduleClose(wait: number = CLOSE_GRACE_MS) {
    escaped = false
    hoverTimer.clear()
    closeTimer.start(closeTooltip, wait)
  }

  function onPointerenter(event: globalThis.PointerEvent) {
    if (event.pointerType !== 'touch') scheduleOpen()
  }

  function onPointerleave(event: globalThis.PointerEvent) {
    if (event.pointerType !== 'touch') scheduleClose()
  }

  function onPanelPointerenter(event: globalThis.PointerEvent) {
    if (event.pointerType !== 'touch') closeTimer.clear()
  }

  function onPointerdown(event: globalThis.PointerEvent) {
    pressGuard.press()
    if (event.pointerType !== 'touch' || props.disabled || !props.content) return
    closeTimer.clear()
    pressTimer.start(() => setOpen(true), LONG_PRESS_MS)
  }

  function onPointerup(event: globalThis.PointerEvent) {
    if (event.pointerType !== 'touch') return
    pressTimer.clear()
    if (isOpen.value) scheduleClose(TOUCH_HIDE_MS)
  }

  function onDocumentKeydown(event: globalThis.KeyboardEvent) {
    if (!isOpen.value || !isTop.value || event.defaultPrevented) return
    if (event.key === 'Escape') {
      event.preventDefault()
      escaped = true
      closeTooltip()
    }
  }

  function onTriggerClick(event: globalThis.MouseEvent) {
    if (!isOpen.value && !hoverTimer.isPending()) return
    if (event instanceof globalThis.PointerEvent && event.pointerType === 'touch') return
    escaped = true
    closeTooltip()
  }

  function onFocusout(event: globalThis.FocusEvent) {
    const host = triggerEl.value
    if (host?.contains(event.relatedTarget as Node | null)) return
    if (!host?.matches(':hover')) escaped = false
    closeTooltip()
  }

  useDescribedTrigger(
    () => triggerEl.value,
    () => tooltipId.value,
    isShown
  )

  watch(
    () => props.disabled,
    (disabled) => {
      if (disabled) closeTooltip()
    }
  )

  watch(
    () => props.content,
    () => {
      if (isOpen.value) updatePosition()
    }
  )

  function listenForEscape(open: boolean) {
    if (open) globalThis.document?.addEventListener('keydown', onDocumentKeydown)
    else globalThis.document?.removeEventListener('keydown', onDocumentKeydown)
  }

  watch(isOpen, listenForEscape, { immediate: true })

  useElementListener(triggerEl, 'pointerenter', onPointerenter)
  useElementListener(triggerEl, 'pointerleave', onPointerleave)
  useElementListener(triggerEl, 'pointerdown', onPointerdown)
  useElementListener(triggerEl, 'pointerup', onPointerup)
  useElementListener(triggerEl, 'pointercancel', onPointerup)
  useElementListener(triggerEl, 'click', onTriggerClick)
  useElementListener(triggerEl, 'focusin', (event: globalThis.FocusEvent) => {
    if (pressGuard.opens(event, triggerEl.value)) setOpen(true)
  })
  useElementListener(triggerEl, 'focusout', onFocusout)

  onBeforeUnmount(() => {
    releaseOpenTooltip(closeTooltip)
    clearTimers()
    listenForEscape(false)
  })

  const portalLocale = usePortalLocale()

  const PANEL_CLASS =
    'flex min-h-(--height-control-md) max-w-(--container-3xs) items-center justify-center overflow-clip break-words rounded-(--shape-control) bg-(--bg-contrast) p-(--spacing-xs) text-start ' +
    'text-body-xs ' +
    'text-(--text-contrast) [transform-origin:var(--popup-origin,center)] ' +
    'data-[anchored]:transition-transform data-[anchored]:duration-fast-02 data-[anchored]:ease-productive-entrance ' +
    'motion-reduce:transition-none'

  const teleportReady = useTeleportReady()

  watch(
    () => ({
      open: Boolean(isOpen.value),
      side: resolvedSide.value,
      align: resolvedAlign.value
    }),
    (state) => emit('state', state),
    { immediate: true, flush: 'sync' }
  )
</script>

<template>
  <Teleport
    to="body"
    :disabled="!teleportReady"
  >
    <Transition
      enter-active-class="popup-enter"
      leave-active-class="popup-leave"
    >
      <div
        v-if="isOpen && content"
        :dir="portalLocale.dir"
        :lang="lang || portalLocale.lang"
        :id="tooltipId"
        ref="panelEl"
        role="tooltip"
        :data-testid="`${testId}__panel`"
        :data-state="isOpen ? 'open' : 'closed'"
        :data-side="resolvedSide"
        :data-align="resolvedAlign"
        :data-anchored="anchored || null"
        :aria-hidden="!isOpen"
        @pointerenter="onPanelPointerenter"
        @pointerleave="onPointerleave"
        @focusin="closeTimer.clear()"
        @focusout="scheduleClose()"
        :style="panelStyle"
        :class="PANEL_CLASS"
      >
        {{ content }}
      </div>
    </Transition>
  </Teleport>
</template>
