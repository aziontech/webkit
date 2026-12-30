<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { EVENTS_EXPLORER_COPY, type EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'

  export interface FieldsToggleProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<EventsExplorerCopy>
  }

  const props = withDefaults(defineProps<FieldsToggleProps>(), { labels: () => ({}) })

  /** The fields panel is open. */
  const open = defineModel<boolean>('open', { required: true })

  const label = computed(() => {
    const copy = { ...EVENTS_EXPLORER_COPY, ...props.labels }
    return open.value ? copy.hideFieldsAriaLabel : copy.showFieldsAriaLabel
  })
</script>

<template>
  <Tooltip :content="label">
    <IconButton
      :icon="open ? 'az az-panel-left-close' : 'az az-panel-left-open'"
      variant="ghost"
      size="small"
      :aria-label="label"
      :aria-pressed="open"
      @click="open = !open"
    />
  </Tooltip>
</template>
