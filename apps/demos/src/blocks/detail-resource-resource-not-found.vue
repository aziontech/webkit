<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import ResourceErrorState from './detail-resource-resource-error-state.vue'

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
    class="flex min-h-0 flex-1 flex-col"
  >
    <ConsoleLayout.Breadcrumb
      v-if="showBreadcrumb"
      :items="[{ label: copy.breadcrumbResources, href: resourcesHref }, { label: name }]"
    />
    <ResourceErrorState
      :error="{ status: 404 }"
      :name="name"
      :resources-href="resourcesHref"
      :labels="labels"
    />
  </div>
</template>
