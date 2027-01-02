<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface VersionExternalTabProps {
    /** The tab label. */
    label: string
    /** Link of the tab's own page. */
    href: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<VersionExternalTabProps>(), { labels: () => ({}) })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <div class="layout-section-start">
      <EmptyState
        size="medium"
        icon="az az-external-link"
        :title="label"
        :description="copy.externalTabDescription(label)"
      >
        <template #actions>
          <Button
            :label="copy.openExternalTab(label)"
            variant="outline"
            size="small"
            :href="href"
          />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
