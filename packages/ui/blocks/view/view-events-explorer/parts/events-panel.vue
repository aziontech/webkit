<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DockedPanel, { type DockedPanelDock } from '@aziontech/ui/docked-panel'
  import { computed } from 'vue'

  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from '../lib/events-explorer-copy'

  export interface EventsPanelProps {
    /** Address of the full Events page, with the filter applied now. Left out, the link is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<EventsPanelProps>(), {
    eventsHref: undefined,
    labels: () => ({})
  })

  /** Whether the panel is open. */
  const open = defineModel<boolean>('open', { default: false })
  /** Where the reader keeps the panel; it opens at the bottom until they move it. */
  const dock = defineModel<DockedPanelDock>('dock', { default: () => ({}) })
  /** The panel covers the whole console. */
  const fullScreen = defineModel<boolean>('fullScreen', { default: false })

  defineSlots<{
    /** The explorer, with `contained` set. */
    default(): unknown
  }>()

  const START_HEIGHT = 440

  const copy = computed<EventsExplorerCopy>(() => ({ ...EVENTS_EXPLORER_COPY, ...props.labels }))
</script>

<template>
  <DockedPanel
    v-model:open="open"
    v-model:full-screen="fullScreen"
    :pinned="dock.pinned"
    :side="dock.side ?? 'bottom'"
    :sizes="{ bottom: START_HEIGHT, ...dock.sizes }"
    :title="copy.panelTitle"
    data-block="view/view-events-explorer"
    data-testid="events-panel"
    @update:pinned="dock = { ...dock, pinned: $event }"
    @update:side="dock = { ...dock, side: $event }"
    @update:sizes="dock = { ...dock, sizes: $event }"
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
      <slot />
    </div>
  </DockedPanel>
</template>
