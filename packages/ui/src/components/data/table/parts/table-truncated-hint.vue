<script setup lang="ts">
  import { defineAsyncComponent, onScopeDispose, ref } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'

  defineOptions({ name: 'TableTruncatedHint' })

  const props = defineProps<{
    testId: string
    table: () => HTMLElement | null
  }>()

  const TooltipContent = defineAsyncComponent(
    () => import('../../../overlay/tooltip/parts/tooltip-content.vue')
  )

  const OPEN_DELAY_MS = 200
  const CUT_OFF_SELECTOR = '.truncate, .line-clamp-2'
  const OWN_TOOLTIP_SELECTOR = '[data-slot="tooltip"]:not([data-disabled])'

  const anchorEl = ref<HTMLElement | null>(null)
  const text = ref<string>('')
  const open = ref<boolean>(false)
  let openTimer: ReturnType<typeof setTimeout> | undefined

  const clearOpenTimer = () => {
    if (openTimer) clearTimeout(openTimer)
    openTimer = undefined
  }

  const isCutOff = (el: HTMLElement): boolean =>
    el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1

  const cutOffTarget = (target: EventTarget | null): HTMLElement | null => {
    if (!(target instanceof Element)) return null
    const el = target.closest<HTMLElement>(CUT_OFF_SELECTOR)
    if (!el || !props.table()?.contains(el) || !el.closest('td, th')) return null
    if (el.closest(OWN_TOOLTIP_SELECTOR)) return null
    return el
  }

  const onPointerover = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    const el = cutOffTarget(event.target)
    if (!el || (el === anchorEl.value && open.value)) return
    const full = el.textContent?.trim() ?? ''
    if (!full || !isCutOff(el)) return
    clearOpenTimer()
    open.value = false
    anchorEl.value = el
    text.value = full
    openTimer = setTimeout(() => {
      open.value = true
    }, OPEN_DELAY_MS)
  }

  const onPointerout = (event: PointerEvent) => {
    const el = anchorEl.value
    if (!el || (event.relatedTarget instanceof Node && el.contains(event.relatedTarget))) return
    clearOpenTimer()
    open.value = false
  }

  useElementListener(props.table, 'pointerover', onPointerover)
  useElementListener(props.table, 'pointerout', onPointerout)
  onScopeDispose(clearOpenTimer)
</script>

<template>
  <TooltipContent
    v-if="anchorEl"
    v-model:open="open"
    :trigger="() => anchorEl"
    :test-id="`${testId}__truncated`"
    :content="text"
  />
</template>
