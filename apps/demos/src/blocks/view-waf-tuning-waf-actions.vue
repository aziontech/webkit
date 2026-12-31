<script setup lang="ts">
  import ResourceActions from '@aziontech/ui/resource-actions'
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
</script>

<template>
  <ResourceActions
    :label="copy.pageActions"
    size="medium"
    :events-href="eventsHref"
  />
</template>
