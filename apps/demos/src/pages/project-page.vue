<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import type { ResourceDetailTab } from '../blocks/detail-resource.vue'
  import ResourceNotFound from '../blocks/detail-resource-resource-not-found.vue'
  import { findProjectRecord } from '../lib/resource-tabs'
  import { useTabRoute } from '../lib/tab-routes'
  import ResourceTabsPage from './resource-tabs-page.vue'

  const route = useRoute()
  const routeTab = useTabRoute('project', ['overview', 'versions', 'build', 'deployments'] as const)
  const tab = computed<ResourceDetailTab>({
    get: () => routeTab.value,
    set: (value) => {
      if (value !== 'settings') routeTab.value = value
    }
  })
  const project = computed(() => findProjectRecord(route.params.id))

  const breadcrumb = computed(() => [
    { label: 'Home', href: '/console' },
    { label: project.value?.name ?? String(route.params.id) }
  ])
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <ResourceTabsPage
    v-if="project"
    v-model:tab="tab"
    :record="project"
    :path="`/console/projects/${project.id}`"
  />
  <ResourceNotFound
    v-else
    :name="String(route.params.id)"
    resources-href="/console/resources"
    :show-breadcrumb="false"
  />
</template>
