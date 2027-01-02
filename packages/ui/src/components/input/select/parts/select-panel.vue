<script setup lang="ts">
  import { ref, type StyleValue, useAttrs, useSlots, type VNode, watch } from 'vue'

  import { useAnchoredPopover } from '../../../../composables/use-anchored-popover'
  import LazyNodes from '../../../../composables/use-lazy-chunks/lib/lazy-nodes'
  import {
    useListboxContent,
    type UseListboxContentOptions
  } from '../../../../composables/use-listbox-content'
  import {
    usePanelStyleWriter,
    type UsePlacementOptions
  } from '../../../../composables/use-placement'
  import type { SelectRootContext } from '../../../../composables/use-select-root'
  import { useTeleportReady } from '../../../../composables/use-teleport-ready'
  import { usePortalLocale } from '../../../../composables/use-translate'
  import ScrollArea from '../../../layout/scroll-area/scroll-area.vue'
  import FooterScope from './footer-scope'
  import StateOutlet from './state-outlet'

  defineOptions({
    name: 'SelectPanel',
    inheritAttrs: false
  })

  export interface SelectPanelProps {
    /** Context of the select root the panel belongs to. */
    ctx: SelectRootContext
    /** Test id of the panel; its inner parts derive theirs from it. */
    testId: string
    /** How the panel fits around the trigger; read once, when the panel is set up. */
    positioning?: Pick<UsePlacementOptions, 'collisionPadding' | 'matchTriggerWidth'>
    /** Width of the panel, read on every render; omitted when the positioning sets it. */
    panelWidth?: () => StyleValue
    /** Keyboard options of the list; read once, when the panel is set up. */
    listbox: Pick<
      UseListboxContentOptions,
      'textFieldSelector' | 'focusTarget' | 'holdTab' | 'keepFocusOnOpen'
    >
    /** Extra attributes of the list element, such as aria-multiselectable and aria-busy. */
    listAttrs?: Record<string, unknown>
  }

  const props = defineProps<SelectPanelProps>()

  defineSlots<{
    /** The options; left out while a row stands in for them. */
    default(): unknown
    /** Rows after the options, inside the list. */
    rows(): unknown
    /** Pinned above the list, for a search field. */
    search(): unknown
    /** After the list, outside it, for the list state. */
    state(): unknown
    /** Pinned below the list, for an action. */
    footer(): unknown
  }>()

  const attrs = useAttrs()

  const lazyChunks = useSlots()['search']
    ? {}
    : { threshold: 16, chunkSize: 16, rootMargin: '256px 0%' }

  const rootEl = ref<globalThis.HTMLDivElement | null>(null)
  const lazy = ref<{
    revealAll: () => void
    revealFirst: (test: (node: VNode) => boolean) => void
    hasHidden: () => boolean
    hasGap: () => boolean
  } | null>(null)
  watch(
    lazy,
    (nodes) => nodes?.revealFirst((node) => props.ctx.isSelected(node.props?.['value'])),
    {
      flush: 'sync'
    }
  )

  const dismissOnScroll = () => {
    const focusInside = rootEl.value?.contains(globalThis.document?.activeElement ?? null)
    props.ctx.setOpen(false)
    if (focusInside) (props.listbox.focusTarget ?? props.ctx.triggerEl).value?.focus()
  }

  const { resolvedSide, resolvedAlign, panelStyle } = useAnchoredPopover({
    triggerRef: props.ctx.triggerEl,
    panelRef: rootEl,
    isOpen: props.ctx.open,
    side: 'bottom',
    align: 'start',
    sideOffset: 4,
    onDismiss: dismissOnScroll,
    ...props.positioning
  })

  usePanelStyleWriter(rootEl, panelStyle)

  const { onKeydown, navigate, enterPanel } = useListboxContent({
    ...props.ctx,
    ...props.listbox,
    root: rootEl,
    lazy
  })

  const portalLocale = usePortalLocale()

  const ROOT_CLASS =
    'group/select-panel fixed z-(--z-control-overlay) flex max-h-[20rem] flex-col overflow-hidden rounded-(--shape-control) border ' +
    'border-(--border-default) bg-(--bg-surface-raised) shadow-(--shadow-xs)'

  const teleportReady = useTeleportReady()

  defineExpose({
    /** Moves focus among the visible options: ArrowDown, ArrowUp, Home or End. */
    navigate,
    /** Moves focus to the first control outside the list; false when there is none. */
    enterPanel,
    /** The lazy option renderer. */
    lazy
  })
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
        v-if="ctx.open.value"
        :dir="portalLocale.dir"
        :lang="portalLocale.lang"
        ref="rootEl"
        role="presentation"
        v-bind="$attrs"
        :data-testid="testId"
        data-state="open"
        :data-side="resolvedSide"
        :data-align="resolvedAlign"
        :style="panelWidth?.()"
        :class="[ROOT_CLASS, attrs.class]"
        @keydown="onKeydown"
      >
        <div
          v-if="$slots['search']"
          class="flex shrink-0 items-center justify-center px-(--spacing-2xs) pt-(--spacing-2xs)"
          :data-testid="`${testId}__search`"
        >
          <slot name="search" />
        </div>
        <ScrollArea
          v-bind="listAttrs"
          :id="ctx.contentId"
          role="listbox"
          :aria-label="ctx.ariaLabel.value"
          :aria-labelledby="
            ctx.ariaLabel.value
              ? undefined
              : (ctx.ariaLabelledby.value ??
                ctx.labelledBy.value ??
                (listbox.focusTarget ?? ctx.triggerEl).value?.id)
          "
          class="group/options flex max-h-60 flex-col items-stretch px-(--spacing-2xs) py-(--spacing-xs)"
          :data-testid="`${testId}__list`"
        >
          <LazyNodes
            v-if="$slots['default']"
            ref="lazy"
            :row-height="32"
            v-bind="lazyChunks"
          >
            <slot />
          </LazyNodes>
          <slot name="rows" />
        </ScrollArea>
        <StateOutlet :render="$slots['state']" />
        <div
          v-if="$slots['footer']"
          class="group/options flex shrink-0 flex-col items-stretch px-(--spacing-2xs) pb-(--spacing-2xs)"
          :data-testid="`${testId}__footer`"
        >
          <FooterScope>
            <slot name="footer" />
          </FooterScope>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
