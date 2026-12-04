<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, useAttrs, watch } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'
  import { triggerControl } from '../../../../utils/trigger-control'
  import { setDescribedBy } from '../../tooltip/lib/described-by'
  import { createPressGuard } from '../../tooltip/lib/focus-opens'
  import { useHoverCardContext } from '../composables/use-hover-card-context'

  defineOptions({
    name: 'HoverCardTrigger',
    inheritAttrs: false
  })

  defineSlots<{
    default(scope: { isOpen: boolean }): unknown
  }>()

  const attrs = useAttrs()
  const ctx = useHoverCardContext()

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'hover-card-trigger'
  )

  const hostEl = ref<globalThis.HTMLElement | null>(null)

  const isOpen = computed(() => ctx.isOpen.value)

  function setHostEl(el: unknown) {
    hostEl.value = el instanceof HTMLElement ? el : null
    ctx.triggerEl.value = hostEl.value
  }

  function onPointerenter(event: globalThis.PointerEvent) {
    if (event.pointerType === 'touch') return
    ctx.scheduleOpen()
  }

  function onPointerleave(event: globalThis.PointerEvent) {
    if (event.pointerType === 'touch') return
    ctx.scheduleClose()
  }

  function onFocusout(event: globalThis.FocusEvent) {
    const next = event.relatedTarget as globalThis.Node | null
    if (next && (ctx.triggerEl.value?.contains(next) || ctx.panelEl.value?.contains(next))) return
    ctx.scheduleClose()
  }

  function onKeydown(event: globalThis.KeyboardEvent) {
    if (event.key !== 'Tab' || event.shiftKey || !isOpen.value) return
    if (ctx.focusContent()) event.preventDefault()
  }

  useElementListener(hostEl, 'pointerenter', onPointerenter)
  useElementListener(hostEl, 'pointerleave', onPointerleave)
  // Only keyboard focus opens the card, by the same rule as Tooltip (A7-R3-6).
  const pressGuard = createPressGuard()
  useElementListener(hostEl, 'pointerdown', () => pressGuard.press())
  useElementListener(hostEl, 'focusin', (event: globalThis.FocusEvent) => {
    if (pressGuard.opens(event, hostEl.value)) ctx.scheduleOpen()
  })
  useElementListener(hostEl, 'focusout', onFocusout)
  useElementListener(hostEl, 'keydown', onKeydown)

  watch(
    () => (isOpen.value ? ctx.contentId : ''),
    (id) => {
      const host = ctx.triggerEl.value
      if (!host) return
      setDescribedBy(triggerControl(host), ctx.contentId, Boolean(id))
    },
    { flush: 'post' }
  )

  onBeforeUnmount(() => {
    ctx.triggerEl.value = null
  })
</script>

<template>
  <span
    data-slot="hover-card-trigger"
    v-bind="attrs"
    :ref="setHostEl"
    :data-testid="testId"
    :data-state="isOpen ? 'open' : 'closed'"
    class="inline-flex w-fit"
  >
    <slot :is-open="isOpen" />
  </span>
</template>
