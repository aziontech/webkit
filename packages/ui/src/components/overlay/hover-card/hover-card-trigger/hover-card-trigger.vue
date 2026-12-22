<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, useAttrs } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useDescribedTrigger } from '../../tooltip/composables/use-described-trigger'
  import { createPressGuard } from '../../tooltip/lib/focus-opens'
  import { useHoverCardContext } from '../composables/use-hover-card-context'
  import { focusKeepsOpen, pointerKeepsOpen } from '../lib/keeps-open'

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
    ctx.pointerEl.value = hostEl.value
    ctx.scheduleOpen()
  }

  function onPointerleave(event: globalThis.PointerEvent) {
    if (event.pointerType === 'touch') return
    ctx.pointerEl.value = null
    if (!focusKeepsOpen(ctx)) ctx.scheduleClose()
  }

  function onFocusout(event: globalThis.FocusEvent) {
    const next = event.relatedTarget as globalThis.Node | null
    if (next && (ctx.triggerEl.value?.contains(next) || ctx.panelEl.value?.contains(next))) return
    if (!pointerKeepsOpen(ctx)) ctx.scheduleClose()
  }

  function onKeydown(event: globalThis.KeyboardEvent) {
    if (event.key !== 'Tab' || event.shiftKey || !isOpen.value) return
    if (ctx.focusContent()) event.preventDefault()
  }

  useElementListener(hostEl, 'pointerenter', onPointerenter)
  useElementListener(hostEl, 'pointerleave', onPointerleave)
  const pressGuard = createPressGuard()
  useElementListener(hostEl, 'pointerdown', () => pressGuard.press())
  useElementListener(hostEl, 'focusin', (event: globalThis.FocusEvent) => {
    if (pressGuard.opens(event, hostEl.value)) ctx.scheduleOpen()
  })
  useElementListener(hostEl, 'focusout', onFocusout)
  useElementListener(hostEl, 'keydown', onKeydown)

  useDescribedTrigger(
    () => ctx.triggerEl.value,
    () => ctx.contentId,
    () => isOpen.value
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
    class="inline-flex w-fit has-[>[data-inline]]:inline"
  >
    <slot :is-open="isOpen" />
  </span>
</template>
