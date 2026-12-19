<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  export interface TabRouteEmptyProps {
    /** The tab label. */
    label: string
    /** The address of the tab, its child route under the page path (`/resources/web-app/versions`). */
    href: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<TabRouteEmptyProps>(), { labels: () => ({}) })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <div class="layout-section-start">
      <EmptyState
        size="medium"
        icon="az az-external-link"
        :title="label"
        :description="copy.tabLoadsOnOpen(label)"
      >
        <template #actions>
          <Button
            :label="copy.openTab(label)"
            variant="outline"
            size="small"
            :href="href"
          />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
