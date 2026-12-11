<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import { sampleResource } from '../blocks/resource-detail.sample'
  import ResourceDetail, {
    type ResourceDetailResource,
    type ResourceDetailTab
  } from '../blocks/resource-detail.vue'
  import ResourceNotFound from '../blocks/resource-detail-resource-not-found.vue'
  import { findProject } from '../lib/create'

  const route = useRoute()
  const tab = ref<ResourceDetailTab>('overview')
  const project = computed(() => findProject(route.params.id))

  const resource = computed<ResourceDetailResource | undefined>(() => {
    const found = project.value
    if (!found) return undefined
    return {
      ...sampleResource,
      name: found.name,
      domain: `${found.name}.example.com`,
      framework: found.presetLabel ?? '',
      frameworkIcon: found.presetIcon ?? ''
    }
  })

  const breadcrumb = computed(() => [
    { label: 'Home', href: '/app' },
    { label: project.value?.name ?? String(route.params.id) }
  ])
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <ResourceDetail
    v-if="resource"
    v-model:tab="tab"
    :resource="resource"
    @connect-repository="tab = 'build'"
  />
  <ResourceNotFound
    v-else
    :name="String(route.params.id)"
    resources-href="/app/resources"
    :show-breadcrumb="false"
  />
</template>
