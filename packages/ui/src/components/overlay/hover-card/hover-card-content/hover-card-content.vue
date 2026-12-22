<script setup lang="ts">
  import { computed, ref, useAttrs } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useTeleportReady } from '../../../../composables/use-teleport-ready'
  import { usePortalLocale } from '../../../../composables/use-translate'
  import { useHoverCardContext } from '../composables/use-hover-card-context'
  import { HOVER_CARD_FOCUSABLE } from '../injection-key'
  import { focusKeepsOpen, pointerKeepsOpen } from '../lib/keeps-open'

  defineOptions({
    name: 'HoverCardContent',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = useHoverCardContext()

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'hover-card-content'
  )

  const panelEl = ref<globalThis.HTMLElement | null>(null)

  function setPanelEl(el: unknown) {
    panelEl.value = el instanceof HTMLElement ? el : null
    ctx.panelEl.value = panelEl.value
  }

  function onPointerenter(event: globalThis.PointerEvent) {
    if (event.pointerType !== 'touch') ctx.pointerEl.value = panelEl.value
    ctx.cancelClose()
  }

  function onPointerleave(event: globalThis.PointerEvent) {
    if (event.pointerType === 'touch') return
    ctx.pointerEl.value = null
    if (!focusKeepsOpen(ctx)) ctx.scheduleClose()
  }

  function onFocusout(event: globalThis.FocusEvent) {
    const next = event.relatedTarget as globalThis.Node | null
    if (next && (ctx.panelEl.value?.contains(next) || ctx.triggerEl.value?.contains(next))) return
    if (!pointerKeepsOpen(ctx)) ctx.scheduleClose()
  }

  function onKeydown(event: globalThis.KeyboardEvent) {
    if (event.key !== 'Tab') return
    const items = ctx.panelEl.value?.querySelectorAll(HOVER_CARD_FOCUSABLE) ?? []
    if (event.target !== items[event.shiftKey ? 0 : items.length - 1]) return
    if (event.shiftKey) event.preventDefault()
    ctx.focusTrigger()
  }

  useElementListener(panelEl, 'pointerenter', onPointerenter)
  useElementListener(panelEl, 'pointerleave', onPointerleave)
  useElementListener(panelEl, 'focusin', () => ctx.cancelClose())
  useElementListener(panelEl, 'focusout', onFocusout)
  useElementListener(panelEl, 'keydown', onKeydown)

  const portalLocale = usePortalLocale()

  const PANEL_CLASS =
    'flex w-max min-w-(--container-3xs) max-w-(--container-xs) flex-col gap-(--spacing-sm) overflow-y-auto rounded-(--shape-control) border border-(--border-default) ' +
    'bg-(--bg-surface-raised) p-(--spacing-md) text-body-sm text-(--text-default) shadow-(--shadow-sm) [transform-origin:var(--popup-origin,top_left)]'

  const teleportReady = useTeleportReady()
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
        data-slot="hover-card-content"
        v-if="ctx.isOpen.value"
        v-bind="attrs"
        :id="ctx.contentId"
        :ref="setPanelEl"
        :dir="portalLocale.dir"
        :lang="portalLocale.lang"
        :data-testid="testId"
        :data-state="ctx.isOpen.value ? 'open' : 'closed'"
        :data-side="ctx.side.value"
        :data-align="ctx.align.value"
        :style="ctx.panelStyle.value"
        :class="PANEL_CLASS"
      >
        <slot />
      </div>
    </Transition>
  </Teleport>
</template>
