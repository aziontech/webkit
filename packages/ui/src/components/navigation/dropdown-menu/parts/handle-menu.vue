<script setup lang="ts">
  import { useEventListener } from '@vueuse/core'
  import { computed, onMounted, provide, ref, useId, watch } from 'vue'

  import { useAnchoredPopover } from '../../../../composables/use-anchored-popover'
  import { useAnnouncer } from '../../../../composables/use-announcer'
  import { resolveDirection } from '../../../../composables/use-direction'
  import type {
    HandleMenuAction,
    HandleMenuItem,
    UseHandleMenuReturn
  } from '../../../../composables/use-handle-menu'
  import { useMenuRoot } from '../../../../composables/use-menu-root'
  import { usePanelStyleWriter } from '../../../../composables/use-placement'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import DropdownMenuItem from '../dropdown-menu-item/dropdown-menu-item.vue'
  import { DropdownMenuInjectionKey } from '../injection-key'
  import DropdownMenuPanel from './dropdown-menu-panel.vue'

  defineOptions({ name: 'HandleMenu', inheritAttrs: false })

  export interface DropdownMenuHandleMenuProps {
    /** State of the handle that owns the menu. */
    menu: UseHandleMenuReturn
    /** The steps the menu offers, in order. */
    items: HandleMenuItem[]
    /** Accessible name of the menu, normally the name of the handle. */
    ariaLabel?: string
    /** Test id of the menu; its panel and body append their own names. */
    testId: string
    /** Id of the menu element, for a handle that points at it. */
    panelId?: string
    /** What the steps change, in words; read out each time it changes while the menu is open. */
    valueText?: string
    /** The size the steps change, in pixels; read out like `valueText`. */
    pixels?: number
  }

  const props = withDefaults(defineProps<DropdownMenuHandleMenuProps>(), {
    ariaLabel: '',
    panelId: '',
    valueText: '',
    pixels: undefined
  })

  const emit = defineEmits<{
    /** A step was picked. */
    select: [event: MouseEvent | KeyboardEvent, action: HandleMenuAction]
  }>()

  const ACTIONS: Record<
    HandleMenuAction,
    { icon: string; label: Exclude<keyof typeof en.dropdownMenu, number | symbol> }
  > = {
    wider: { icon: 'az-plus', label: 'wider' },
    narrower: { icon: 'az-minus', label: 'narrower' },
    taller: { icon: 'az-plus', label: 'taller' },
    shorter: { icon: 'az-minus', label: 'shorter' },
    up: { icon: 'az-arrow-up', label: 'up' },
    down: { icon: 'az-arrow-down', label: 'down' },
    left: { icon: 'az-arrow-left', label: 'left' },
    right: { icon: 'az-arrow-right', label: 'right' },
    top: { icon: 'az-chevrons-up', label: 'top' },
    bottom: { icon: 'az-chevrons-down', label: 'bottom' },
    earlier: { icon: 'az-arrow-left rtl:-scale-x-100', label: 'earlier' },
    later: { icon: 'az-arrow-right rtl:-scale-x-100', label: 'later' },
    'zoom-in': { icon: 'az-zoom-in', label: 'zoomIn' },
    'zoom-out': { icon: 'az-zoom-out', label: 'zoomOut' },
    'reset-zoom': { icon: 'az-undo rtl:-scale-x-100', label: 'resetZoom' },
    fit: { icon: 'az-maximize', label: 'fit' },
    collapse: { icon: 'az-minimize', label: 'collapse' },
    expand: { icon: 'az-expand', label: 'expand' }
  }

  const uid = useId()
  const { t } = useTranslate({ dropdownMenu: en.dropdownMenu })
  const { announce } = useAnnouncer()

  const isOpen = ref(false)
  const triggerEl = computed({
    get: () => props.menu.handleEl.value,
    set: () => undefined
  })
  const anchorEl = ref<HTMLElement | null>(null)
  const panelEl = ref<HTMLElement | null>(null)
  const panelBodyEl = ref<HTMLElement | null>(null)

  onMounted(() =>
    watch(
      props.menu.open,
      (open) => {
        isOpen.value = open
      },
      { immediate: true }
    )
  )

  const { resolvedSide, resolvedAlign, panelStyle } = useAnchoredPopover({
    triggerRef: anchorEl,
    panelRef: panelEl,
    isOpen,
    side: 'bottom',
    align: 'start',
    sideOffset: 4,
    dir: () => resolveDirection(props.menu.handleEl.value)
  })
  usePanelStyleWriter(panelEl, panelStyle)

  const anchorStyle = computed(() => ({
    left: `${props.menu.point.value.x}px`,
    top: `${props.menu.point.value.y}px`
  }))

  const { context, onPanelKeydown } = useMenuRoot({
    testId: props.testId,
    isOpen,
    disabled: ref(false),
    side: resolvedSide,
    align: resolvedAlign,
    triggerId: `${uid}-handle`,
    panelId: props.panelId || `${uid}-panel`,
    triggerEl,
    panelEl,
    panelBodyEl,
    setOpen: props.menu.setOpen,
    onSelect: (event, value) => {
      const item = props.items.find((entry) => entry.value === value)
      if (item) emit('select', event, item.value)
    },
    focusTrigger: () => props.menu.focusEl.value?.focus({ preventScroll: true })
  })

  useEventListener(
    () => (isOpen.value ? globalThis.document : null),
    'pointerdown',
    (event: PointerEvent) => {
      const target = event.target instanceof Node ? event.target : null
      if (panelEl.value?.contains(target) || triggerEl.value?.contains(target)) return
      props.menu.setOpen(false)
    },
    { capture: true }
  )

  provide(DropdownMenuInjectionKey, {
    ...context,
    selectOption: (value, event) =>
      context.selectOption(
        value,
        event,
        props.items.some((item) => item.value === value && item.closes)
      )
  })

  watch(
    () =>
      props.pixels === undefined
        ? props.valueText
        : t('dropdownMenu.pixels', { value: Math.round(props.pixels) }),
    (text) => {
      if (isOpen.value && text) announce(text)
    }
  )
</script>

<template>
  <DropdownMenuPanel
    anchored
    :anchor-style="anchorStyle"
    :aria-label="ariaLabel"
    @keydown="onPanelKeydown"
    @anchor="(el) => (anchorEl = el)"
  />
  <DropdownMenuItem
    v-for="item in items"
    :key="item.value"
    :value="item.value"
    :label="t(`dropdownMenu.${ACTIONS[item.value].label}`)"
    :disabled="item.disabled"
    :data-testid="`${testId}__${item.value}`"
  >
    <template #leading>
      <i
        :class="ACTIONS[item.value].icon"
        class="az"
        aria-hidden="true"
      />
    </template>
  </DropdownMenuItem>
</template>
