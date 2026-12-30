<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DockedPanel, { type DockedPanelDock } from '@aziontech/ui/docked-panel'
  import { computed, useTemplateRef } from 'vue'

  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
  import { useEventsPanelSize } from './view-events-explorer.use-events-panel-size'

  export interface EventsPanelProps {
    /** Address of the full Events page, with the filter applied now. Left out, the link is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  /** Where the reader keeps the panel, in one object to store. */
  export interface EventsPanelDock extends DockedPanelDock {
    /** Height at the bottom while the chart shows; `sizes.bottom` is the height without it. */
    chartHeight?: number
  }

  const props = withDefaults(defineProps<EventsPanelProps>(), {
    eventsHref: undefined,
    labels: () => ({})
  })

  /** Whether the panel is open. */
  const open = defineModel<boolean>('open', { default: false })
  /** Where the reader keeps the panel; it opens at the bottom until they move it. */
  const dock = defineModel<EventsPanelDock>('dock', { default: () => ({}) })
  /** The panel covers the whole console. */
  const fullScreen = defineModel<boolean>('fullScreen', { default: false })

  /** The reader shows or hides the chart; while unset it shows when the console has room for it and the rows. */
  const chartOpen = defineModel<boolean>('chartOpen', { default: undefined as never })

  defineSlots<{
    /** The explorer, with `contained` set and `chartOpen` passed on; its `update:chart-open` writes the model of this panel. */
    default(props: { chartOpen: boolean | undefined }): unknown
  }>()

  const panel = useTemplateRef('panel')
  const { sizes, chartShown, resize } = useEventsPanelSize({
    dock,
    chartOpen,
    fullScreen,
    maxSize: () => panel.value?.maxSize() ?? null
  })

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))
</script>

<template>
  <DockedPanel
    ref="panel"
    v-model:open="open"
    v-model:full-screen="fullScreen"
    :pinned="dock.pinned"
    :side="dock.side ?? 'bottom'"
    :sizes="sizes"
    :title="copy.panelTitle"
    data-block="view/view-events-explorer"
    data-testid="events-panel"
    @update:pinned="dock = { ...dock, pinned: $event }"
    @update:side="dock = { ...dock, side: $event }"
    @update:sizes="resize"
  >
    <template
      v-if="eventsHref"
      #header-actions
    >
      <Button
        :label="copy.openPage"
        :aria-label="copy.openPageAriaLabel"
        variant="ghost"
        size="medium"
        :href="eventsHref"
        data-testid="events-panel__page"
      />
    </template>
    <div class="flex min-h-0 min-w-0 flex-1 flex-col *:h-auto! *:min-h-0 *:flex-1">
      <slot :chart-open="chartShown" />
    </div>
  </DockedPanel>
</template>
