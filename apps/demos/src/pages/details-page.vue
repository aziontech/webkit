<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import type { ResourceDetailTab } from '../blocks/detail-resource.vue'
  import ResourceNotFound from '../blocks/detail-resource-resource-not-found.vue'
  import { findWorkload } from '../lib/certificates'
  import { findResource } from '../lib/store'
  import { useTabRoute } from '../lib/tab-routes'
  import ResourceTabsPage from './resource-tabs-page.vue'

  const route = useRoute()
  const isWorkload = computed(() => route.path.startsWith('/console/workloads/'))
  const record = computed(
    () =>
      findResource(route.params.id) ??
      (isWorkload.value ? findWorkload(route.params.id) : undefined)
  )
  const routeTab = useTabRoute(isWorkload.value ? 'workload-detail' : 'resource', [
    'overview',
    'versions',
    'build',
    'deployments'
  ] as const)
  const tab = computed<ResourceDetailTab>({
    get: () => routeTab.value,
    set: (value) => {
      if (value !== 'settings') routeTab.value = value
    }
  })

  const listHref = computed(() => (isWorkload.value ? '/console/workloads' : '/console/resources'))

  const breadcrumb = computed(() => [
    { label: isWorkload.value ? 'Workloads' : 'Resources', href: listHref.value },
    { label: record.value?.name ?? 'Not found' }
  ])
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <ResourceTabsPage
    v-if="record"
    v-model:tab="tab"
    :record="record"
    :path="`${listHref}/${String(route.params.id)}`"
  />
  <ResourceNotFound
    v-else
    :name="String(route.params.id)"
    :resources-href="listHref"
    :show-breadcrumb="false"
  />
</template>
