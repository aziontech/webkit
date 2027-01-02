<script setup lang="ts">
  import { defineAsyncComponent, onScopeDispose, ref } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'

  defineOptions({ name: 'TableTruncatedHint' })

  const props = defineProps<{
    testId: string
    table: () => HTMLElement | null
    /** A tap on a row already acts on it, so only a press and hold shows the text. */
    rowTap?: boolean
  }>()

  const TooltipContent = defineAsyncComponent(
    () => import('../../../overlay/tooltip/parts/tooltip-content.vue')
  )

  const OPEN_DELAY_MS = 200
  const HOLD_MS = 500
  const CUT_OFF_SELECTOR = '.truncate, .line-clamp-2'
  const OWN_TOOLTIP_SELECTOR = '[data-slot="tooltip"]:not([data-disabled])'
  const TAP_OWNER_SELECTOR =
    'a, button, input, select, label, summary, [role="button"], [role="link"]'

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

  const openOn = (target: EventTarget | null, wait: number) => {
    const el = cutOffTarget(target)
    if (!el || (el === anchorEl.value && open.value)) return
    const full = el.textContent?.trim() ?? ''
    if (!full || !isCutOff(el)) return
    clearOpenTimer()
    open.value = false
    anchorEl.value = el
    text.value = full
    openTimer = setTimeout(() => {
      open.value = true
    }, wait)
  }

  let touched = false

  const onPointerover = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') openOn(event.target, OPEN_DELAY_MS)
  }

  const onPointerdown = (event: PointerEvent) => {
    touched = event.pointerType === 'touch'
    if (touched) openOn(event.target, HOLD_MS)
  }

  const onPointerend = (event: PointerEvent) => {
    if (event.pointerType === 'touch') clearOpenTimer()
  }

  const onClick = (event: MouseEvent) => {
    if (!touched || props.rowTap || !(event.target instanceof Element)) return
    if (!event.target.closest(TAP_OWNER_SELECTOR)) openOn(event.target, 0)
  }

  const onPointerout = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    const el = anchorEl.value
    if (!el || (event.relatedTarget instanceof Node && el.contains(event.relatedTarget))) return
    clearOpenTimer()
    open.value = false
  }

  useElementListener(props.table, 'pointerover', onPointerover)
  useElementListener(props.table, 'pointerout', onPointerout)
  useElementListener(props.table, 'pointerdown', onPointerdown)
  useElementListener(props.table, 'pointerup', onPointerend)
  useElementListener(props.table, 'pointercancel', onPointerend)
  useElementListener(props.table, 'click', onClick)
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
