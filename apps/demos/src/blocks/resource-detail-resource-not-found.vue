<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'

  export interface ResourceNotFoundProps {
    /** The resource name the link asked for. */
    name: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
    /** The address of the resources list that the trail and View resources link to. */
    resourcesHref?: string
    /** Sets the trail through ConsoleLayout.Breadcrumb; turn it off on a page that already sets its own. */
    showBreadcrumb?: boolean
  }

  const props = withDefaults(defineProps<ResourceNotFoundProps>(), {
    labels: () => ({}),
    resourcesHref: '/resources',
    showBreadcrumb: true
  })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <div
    data-block="detail/detail-resource"
    class="layout-boundary flex min-h-0 flex-1 flex-col"
  >
    <ConsoleLayout.Breadcrumb
      v-if="showBreadcrumb"
      :items="[{ label: copy.breadcrumbResources, href: resourcesHref }, { label: name }]"
    />
    <div
      class="layout-column-focused flex min-h-0 flex-1 flex-col justify-center py-(--layout-section-gap)"
    >
      <h1 class="sr-only">{{ copy.notFoundTitle }}</h1>
      <EmptyState
        icon="az az-globe"
        :title="copy.notFoundTitle"
        :description="copy.notFoundDescription(name)"
        bordered
      >
        <template #actions>
          <Button
            :label="copy.viewResources"
            variant="outline"
            size="medium"
            :href="resourcesHref"
          />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
