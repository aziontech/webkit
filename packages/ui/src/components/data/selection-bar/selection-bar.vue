<script setup lang="ts">
  import { computed, ref, useAttrs, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { useBottomBarInset } from '../../../composables/use-bottom-bar-inset'
  import { useScrollClearance } from '../../../composables/use-scroll-clearance'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'

  defineOptions({
    name: 'SelectionBar',
    inheritAttrs: false
  })

  export interface SelectionBarProps {
    /** How many items are selected; the bar shows it and speaks it when it changes. */
    count: number
    /** Accessible name of the bar. Empty uses the locale catalog (Selection actions). */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<SelectionBarProps>(), {
    ariaLabel: ''
  })

  const emit = defineEmits<{
    /** Clear selection was pressed; the page empties its selection, which unmounts the bar. */
    clear: [event: MouseEvent]
  }>()

  defineSlots<{
    /** Controls after the count and before Clear selection, such as Select all N items. */
    start(): unknown
    /** The bulk actions at the inline end of the bar, as small buttons and menus. */
    actions(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ selectionBar: en.selectionBar })
  const { announce } = useAnnouncer()

  const panelEl = ref<HTMLElement | null>(null)
  useBottomBarInset(panelEl)
  useScrollClearance(panelEl)

  const testId = computed(() =>
    typeof attrs['data-testid'] === 'string' ? attrs['data-testid'] : 'selection-bar'
  )
  const countLabel = computed(() => t('selectionBar.selected', { count: props.count }))
  const groupLabel = computed(() => props.ariaLabel || t('selectionBar.label'))

  watch(countLabel, (label) => announce(label), { immediate: true, flush: 'post' })

  const ROOT_CLASS =
    '@container/selection-bar pointer-events-none sticky bottom-0 z-10 mt-auto flex shrink-0 justify-center ' +
    'px-(--spacing-md) pt-(--spacing-sm) pb-[max(var(--spacing-md),env(safe-area-inset-bottom))]'

  const PANEL_CLASS =
    'pointer-events-auto flex max-w-full min-w-0 flex-wrap items-center gap-x-(--spacing-xs) gap-y-(--spacing-2xs) pointer-coarse:gap-y-(--spacing-md) ' +
    'rounded-(--shape-card) bg-(--bg-contrast) py-(--spacing-xs) ps-(--spacing-sm) pe-(--spacing-xs) text-(--text-contrast) shadow-(--shadow-xl) ' +
    'animate-content-enter motion-reduce:animate-none @max-md/selection-bar:w-full ' +
    'forced-colors:border forced-colors:border-[CanvasText] ' +
    '[--text-default:var(--text-contrast)] [--bg-surface:var(--bg-contrast)] [--bg-canvas:var(--bg-contrast)] ' +
    '[--border-default:color-mix(in_srgb,var(--text-contrast)_30%,var(--bg-contrast))] ' +
    '[--border-muted:color-mix(in_srgb,var(--text-contrast)_18%,var(--bg-contrast))] ' +
    '[--text-disabled:color-mix(in_srgb,var(--text-contrast)_45%,var(--bg-contrast))] ' +
    '[--bg-disabled:color-mix(in_srgb,var(--text-contrast)_12%,var(--bg-contrast))] ' +
    '[--bg-hover:color-mix(in_srgb,var(--text-contrast)_10%,transparent)] ' +
    '[--bg-mask:color-mix(in_srgb,var(--text-contrast)_10%,transparent)] ' +
    '[--bg-active:color-mix(in_srgb,var(--text-contrast)_6%,transparent)]'
</script>

<template>
  <div
    data-slot="selection-bar"
    v-bind="$attrs"
    :data-testid="testId"
    :class="ROOT_CLASS"
  >
    <div
      ref="panelEl"
      data-slot="selection-bar-panel"
      role="group"
      :aria-label="groupLabel"
      :data-testid="`${testId}__panel`"
      :class="PANEL_CLASS"
    >
      <span
        data-slot="selection-bar-count"
        :data-testid="`${testId}__count`"
        class="pe-(--spacing-2xs) text-label-md whitespace-nowrap tabular-nums"
        ><bdi>{{ countLabel }}</bdi></span
      >
      <slot name="start" />
      <Button
        data-slot="selection-bar-clear"
        :data-testid="`${testId}__clear`"
        :label="t('selectionBar.clear')"
        variant="ghost"
        size="small"
        @click="(event: MouseEvent) => emit('clear', event)"
      />
      <div
        v-if="$slots['actions']"
        data-slot="selection-bar-actions"
        :data-testid="`${testId}__actions`"
        class="ms-auto flex flex-wrap items-center justify-end gap-(--spacing-xs) ps-(--spacing-sm)"
      >
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>
