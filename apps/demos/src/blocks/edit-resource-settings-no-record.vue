<script setup lang="ts">
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'

  export interface SettingsNoRecordProps {
    /** Heading level of the title: 1 on a page with no tabs, where it is the page's only heading; 2 under the resource tabs. */
    headingLevel?: 1 | 2
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<SettingsNoRecordProps>(), {
    headingLevel: 1,
    labels: () => ({})
  })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <EmptyState
    class="min-h-full flex-1"
    size="medium"
    icon="az az-settings"
    :heading-level="headingLevel"
    :title="copy.noRecordTitle"
    :description="copy.noRecordDescription"
    data-testid="edit-resource__no-record"
  />
</template>
