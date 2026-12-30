<script setup lang="ts">
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { WAF_TUNING_COPY, type WafTuningCopy } from './view-waf-tuning.waf-tuning-copy'

  export interface WafActionsProps {
    /** Address of the Events page filtered to this WAF. */
    eventsHref: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WafTuningCopy>
  }

  const props = withDefaults(defineProps<WafActionsProps>(), { labels: () => ({}) })

  const copy = computed<WafTuningCopy>(() => ({ ...WAF_TUNING_COPY, ...props.labels }))

  const items = computed(() => [
    {
      value: 'events',
      label: copy.value.viewInEvents,
      icon: 'az az-real-time-events',
      href: props.eventsHref
    }
  ])
</script>

<template>
  <DropdownMenu
    :items="items"
    side="bottom"
    align="end"
  >
    <DropdownMenu.Trigger>
      <Tooltip :content="copy.pageActions">
        <IconButton
          icon="az az-ellipsis"
          variant="outline"
          size="medium"
          :aria-label="copy.pageActions"
        />
      </Tooltip>
    </DropdownMenu.Trigger>
  </DropdownMenu>
</template>
