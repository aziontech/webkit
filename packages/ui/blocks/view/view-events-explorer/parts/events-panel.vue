<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DockedPanel, { type DockedPanelPlacement } from '@aziontech/ui/docked-panel'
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
  const placement = defineModel<DockedPanelPlacement>('placement', { default: () => ({}) })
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
    :pinned="placement.pinned"
    :side="placement.side ?? 'bottom'"
    :sizes="{ bottom: START_HEIGHT, ...placement.sizes }"
    :title="copy.panelTitle"
    data-block="view/view-events-explorer"
    data-testid="events-panel"
    @update:pinned="placement = { ...placement, pinned: $event }"
    @update:side="placement = { ...placement, side: $event }"
    @update:sizes="placement = { ...placement, sizes: $event }"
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
