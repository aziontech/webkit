<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, provide, ref, useAttrs, watch } from 'vue'

  import { useAnchoredPopover } from '../../../../composables/use-anchored-popover'
  import { resolveDirection } from '../../../../composables/use-direction'
  import {
    createTypeahead,
    focusMenuItem,
    isPrintable,
    tabOut,
    useMenuLevel
  } from '../../../../composables/use-menu-root'
  import { useTeleportReady } from '../../../../composables/use-teleport-ready'
  import { usePortalLocale } from '../../../../composables/use-translate'
  import { useDropdownMenuContext } from '../composables/use-dropdown-menu-context'
  import { useDropdownMenuSubContext } from '../composables/use-dropdown-menu-sub-context'
  import {
    DropdownMenuGroupInjectionKey,
    DropdownMenuInjectionKey,
    DropdownMenuItemsInjectionKey
  } from '../injection-key'

  defineOptions({
    name: 'DropdownMenuSubContent',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const parent = useDropdownMenuContext()
  const sub = useDropdownMenuSubContext()
  const level = useMenuLevel()

  const panelEl = ref<globalThis.HTMLElement | null>(null)
  const bodyEl = ref<globalThis.HTMLElement | null>(null)

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'dropdown-menu-sub-content'
  )

  const isOpen = computed(() => sub.isOpen.value && parent.isOpen.value)

  const SIDE_ROOM = 260
  const inline = ref(false)

  const sideFits = () => {
    const width = globalThis.document?.documentElement.clientWidth ?? Infinity
    const box = sub.triggerEl.value?.getBoundingClientRect()
    if (!box?.width) return width >= 2 * SIDE_ROOM
    return width - box.right >= SIDE_ROOM || box.left >= SIDE_ROOM
  }

  const syncInline = (open: boolean) => {
    if (open) inline.value = !sideFits()
  }
  watch(isOpen, syncInline, { flush: 'sync', immediate: true })
  watch(isOpen, syncInline, { flush: 'post', immediate: true })

  const { resolvedSide, resolvedAlign, panelStyle, updatePosition } = useAnchoredPopover({
    triggerRef: sub.triggerEl,
    panelRef: panelEl,
    isOpen: () => isOpen.value && !inline.value,
    side: 'auto',
    autoSides: ['end', 'start', 'bottom', 'top'],
    align: 'start',
    sideOffset: 4,
    onDismiss: () => sub.setOpen(false)
  })

  const hostPanel = () =>
    sub.triggerEl.value?.closest<globalThis.HTMLElement>(
      '[data-slot="dropdown-menu-sub-content"]'
    ) ?? parent.panelEl.value

  let hostObserver: globalThis.MutationObserver | null = null

  const stopFollowing = () => {
    hostObserver?.disconnect()
    hostObserver = null
  }

  watch(
    () => isOpen.value && !inline.value && hostPanel(),
    (host) => {
      stopFollowing()
      if (!host || !globalThis.MutationObserver) return
      const follow = () => {
        updatePosition()
        requestAnimationFrame(() => hostObserver && updatePosition())
      }
      hostObserver = new globalThis.MutationObserver(follow)
      hostObserver.observe(host, { attributes: true, attributeFilter: ['style', 'class'] })
      follow()
    },
    { flush: 'post', immediate: true }
  )

  const focusFirstOption = () => focusMenuItem(panelEl.value, 'first')

  const typeahead = createTypeahead(panelEl)

  function closeToTrigger() {
    sub.setOpen(false)
    sub.triggerEl.value?.focus({ preventScroll: true })
  }

  function onKeydown(event: globalThis.KeyboardEvent) {
    if (inline.value) event.stopPropagation()
    const back = resolveDirection(panelEl.value) === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      focusMenuItem(panelEl.value, 'next')
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      focusMenuItem(panelEl.value, 'prev')
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusFirstOption()
    } else if (event.key === 'End') {
      event.preventDefault()
      focusMenuItem(panelEl.value, 'last')
    } else if (event.key === 'Escape' || event.key === back) {
      event.preventDefault()
      closeToTrigger()
    } else if (event.key === 'Tab') {
      event.preventDefault()
      parent.setOpen(false)
      parent.focusTrigger()
      if (!event.shiftKey) tabOut(panelEl.value)
    } else if (isPrintable(event)) typeahead(event)
  }

  function onPointerenter() {
    parent.cancelSubClose()
    if (!sub.isOpen.value) sub.setOpen(true)
  }

  const unregisterPanel = parent.registerSubPanel(() => panelEl.value)

  watch(isOpen, (open) => {
    if (open) return
    level.setActiveSub(null)
    sub.focusOnOpen.value = false
  })

  watch(
    () => isOpen.value && sub.focusOnOpen.value,
    async (wanted) => {
      if (!wanted) return
      await nextTick()
      if (!isOpen.value || !sub.focusOnOpen.value) return
      focusFirstOption()
      sub.focusOnOpen.value = false
    }
  )

  onBeforeUnmount(() => {
    stopFollowing()
    unregisterPanel()
  })

  provide(DropdownMenuInjectionKey, {
    ...parent,
    panelBodyEl: bodyEl,
    focusFirstOption,
    focusLastOption: () => focusMenuItem(panelEl.value, 'last'),
    focusNextOption: () => focusMenuItem(panelEl.value, 'next'),
    focusPrevOption: () => focusMenuItem(panelEl.value, 'prev'),
    activeSub: level.activeSub,
    setActiveSub: level.setActiveSub,
    cancelSubClose: level.cancelSubClose
  })

  provide(DropdownMenuGroupInjectionKey, () => true)
  provide(DropdownMenuItemsInjectionKey, null)

  const portalLocale = usePortalLocale()

  const PANEL_CLASS =
    'flex min-w-(--container-3xs) max-w-[min(var(--container-2xs),calc(100vw-2*var(--spacing-xs)))] flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default) ' +
    'bg-(--bg-surface) py-(--spacing-xs) shadow-(--shadow-sm) outline-none [transform-origin:var(--popup-origin,top_left)] ' +
    'data-[inline]:min-w-0 data-[inline]:max-w-none data-[inline]:rounded-none data-[inline]:border-0 data-[inline]:py-0 ' +
    'data-[inline]:ps-(--spacing-md) data-[inline]:shadow-none'

  const teleportReady = useTeleportReady()
</script>

<template>
  <Teleport
    to="body"
    :disabled="inline || !teleportReady"
  >
    <Transition
      enter-active-class="popup-enter"
      leave-active-class="popup-leave"
    >
      <div
        v-if="isOpen"
        role="presentation"
        v-bind="attrs"
        ref="panelEl"
        :dir="portalLocale.dir"
        :lang="portalLocale.lang"
        :data-testid="testId"
        data-slot="dropdown-menu-sub-content"
        :data-state="isOpen ? 'open' : 'closed'"
        :data-side="resolvedSide"
        :data-align="resolvedAlign"
        :data-inline="inline || null"
        :style="inline ? undefined : panelStyle"
        :class="PANEL_CLASS"
        @keydown="onKeydown"
        @pointerenter="onPointerenter"
      >
        <div
          :id="sub.contentId"
          ref="bodyEl"
          :role="inline ? 'group' : 'menu'"
          tabindex="-1"
          :aria-labelledby="sub.triggerId"
          :data-testid="`${testId}__body`"
          class="flex min-h-0 flex-auto flex-col overflow-x-hidden overflow-y-auto"
        >
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
