<script setup lang="ts">
  import { computed, defineAsyncComponent, provide, ref, useAttrs, useId } from 'vue'

  import { useAnchoredPopover } from '../../../composables/use-anchored-popover'
  import { useItemRegistry } from '../../../composables/use-item-registry'
  import { useMenuRoot } from '../../../composables/use-menu-root'
  import { useOpenState } from '../../../composables/use-open-state'
  import { usePanelStyleWriter } from '../../../composables/use-placement'
  import { useTeleportReady } from '../../../composables/use-teleport-ready'
  import type {
    DropdownMenuAlign,
    DropdownMenuItemData,
    DropdownMenuItemValue,
    DropdownMenuSide
  } from './injection-key'
  import { DropdownMenuInjectionKey, DropdownMenuItemsInjectionKey } from './injection-key'
  import DropdownMenuPanel from './parts/dropdown-menu-panel.vue'
  import DropdownMenuSections from './parts/dropdown-menu-sections.vue'

  export type {
    DropdownMenuAlign,
    DropdownMenuItemData,
    DropdownMenuItemSeverity,
    DropdownMenuItemType,
    DropdownMenuItemValue,
    DropdownMenuSide
  } from './injection-key'

  defineOptions({
    name: 'DropdownMenu',
    inheritAttrs: false
  })

  const ListState = defineAsyncComponent(() => import('../../feedback/list-state/list-state.vue'))

  defineSlots<{
    default(): unknown
    header(): unknown
    footer(): unknown
  }>()

  export interface DropdownMenuProps {
    /** Side of the trigger the panel opens on, flipped when it does not fit; `'auto'` opens below, or above when there is no room below. */
    side?: DropdownMenuSide | 'auto'
    /** Alignment along the trigger edge. */
    align?: DropdownMenuAlign
    /** Pixel gap between the trigger and the panel. */
    sideOffset?: number
    /** Prevents the trigger from opening the panel and applies disabled tokens. */
    disabled?: boolean
    /** Initial open state when uncontrolled (v-model:open unbound). */
    defaultOpen?: boolean
    /** Menu actions rendered as items after any slotted parts; entries sharing a group sit under one labelled group. */
    items?: DropdownMenuItemData[]
    /** The actions are loading: the panel shows the loading row and the menu is busy. */
    loading?: boolean
    /** Message of a failed load; non-empty shows it with a Try again button that emits retry. */
    error?: string
    /** More actions exist after the last one: a Load more button emits load-more. */
    moreRows?: boolean
    /** The next actions are loading: a loading-more row replaces the Load more button. */
    loadingMore?: boolean
    /** Actions the next load brings. Above zero Load more reads Load N more. */
    moreCount?: number
    /** Text shown when the menu has no items; empty uses the locale catalog. */
    emptyTitle?: string
    /** Supporting line under the empty title. */
    emptyDescription?: string
    /** Text shown when a search narrows the items to none; set it only while a search is active. */
    noMatch?: string
  }

  const props = withDefaults(defineProps<DropdownMenuProps>(), {
    side: 'bottom',
    align: 'start',
    sideOffset: 4,
    disabled: false,
    defaultOpen: false,
    items: () => [],
    loading: false,
    error: '',
    moreRows: false,
    loadingMore: false,
    moreCount: 0,
    emptyTitle: '',
    emptyDescription: '',
    noMatch: ''
  })

  const emit = defineEmits<{
    select: [event: globalThis.MouseEvent | globalThis.KeyboardEvent, value: DropdownMenuItemValue]
    retry: [event: globalThis.MouseEvent]
    'load-more': [event: globalThis.MouseEvent]
  }>()

  /** Controlled open state. Use with v-model:open; while unbound the menu is uncontrolled and starts at defaultOpen. */
  const openModel = defineModel<boolean>('open', { default: undefined as never })

  const attrs = useAttrs()
  const uid = useId()

  const rootEl = ref<globalThis.HTMLElement | null>(null)
  const triggerEl = ref<globalThis.HTMLElement | null>(null)
  const panelEl = ref<globalThis.HTMLElement | null>(null)
  const bodyTargetEl = ref<globalThis.HTMLElement | null>(null)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'dropdown-menu')

  const triggerId = `${uid}-trigger`
  const panelId = `${uid}-panel`

  const anchorEl = computed(() => {
    const anchor = triggerEl.value?.closest<globalThis.HTMLElement>(
      '[data-slot="dropdown-menu-anchor"]'
    )
    return anchor && rootEl.value?.contains(anchor) ? anchor : triggerEl.value
  })

  const disabledRef = computed(() => props.disabled)
  const { isOpen: isOpenRef, setOpen } = useOpenState(openModel, {
    defaultOpen: props.defaultOpen,
    disabled: disabledRef
  })
  const { resolvedSide, resolvedAlign, panelStyle } = useAnchoredPopover({
    triggerRef: anchorEl,
    panelRef: panelEl,
    isOpen: isOpenRef,
    side: () => props.side,
    align: () => props.align,
    sideOffset: () => props.sideOffset,
    autoSides: ['bottom', 'top'],
    onDismiss: () => setOpen(false)
  })
  usePanelStyleWriter(panelEl, panelStyle)

  function focusTrigger() {
    triggerEl.value?.focus({ preventScroll: true })
  }

  const { context, onPanelKeydown } = useMenuRoot({
    testId: testId.value,
    isOpen: isOpenRef,
    disabled: disabledRef,
    side: resolvedSide,
    align: resolvedAlign,
    triggerId,
    panelId,
    triggerEl,
    panelEl,
    panelBodyEl: bodyTargetEl,
    setOpen,
    onSelect: (event, value) => emit('select', event, value),
    focusTrigger
  })

  const registry = useItemRegistry()
  const itemCount = computed(() => registry.items.value.length)
  const itemsCounted = useTeleportReady()
  const busy = computed(() => props.loading || props.loadingMore)
  const showState = computed(
    () =>
      busy.value ||
      props.error.length > 0 ||
      props.moreRows ||
      props.noMatch.length > 0 ||
      (itemsCounted.value && itemCount.value === 0)
  )

  provide(DropdownMenuInjectionKey, context)
  provide(DropdownMenuItemsInjectionKey, registry)
</script>

<template>
  <div
    ref="rootEl"
    v-bind="attrs"
    :data-testid="testId"
    data-slot="dropdown-menu"
    :data-state="isOpenRef ? 'open' : 'closed'"
    :data-disabled="disabled || null"
    :data-side="side"
    :data-align="align"
    class="inline-flex align-middle"
  >
    <slot />

    <DropdownMenuSections
      v-if="items.length > 0"
      :items="items"
    />

    <DropdownMenuPanel
      :aria-labelledby="triggerEl?.id || triggerId"
      :busy="busy"
      @keydown="onPanelKeydown"
    >
      <template
        v-if="showState"
        #status
      >
        <ListState
          size="small"
          class="px-(--spacing-xs) data-[type=load-more]:-mb-(--spacing-xs) data-[type=load-more]:px-0 in-data-footer:data-[type=load-more]:mb-0 [&_bdi]:my-(--spacing-2xs)"
          :loading="loading"
          :error="error"
          :more-rows="moreRows"
          :loading-more="loadingMore"
          :more-count="moreCount"
          :empty-title="emptyTitle"
          :empty-description="emptyDescription"
          :no-match="noMatch"
          :count="itemCount"
          :filtered="noMatch.length > 0"
          :data-testid="`${testId}__state`"
          @retry="emit('retry', $event)"
          @load-more="emit('load-more', $event)"
        />
      </template>
      <template
        v-if="$slots['header']"
        #header
      >
        <slot name="header" />
      </template>
      <template
        v-if="$slots['footer']"
        #footer
      >
        <slot name="footer" />
      </template>
    </DropdownMenuPanel>
  </div>
</template>
