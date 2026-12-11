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
  import { findProjectDeployment } from '../lib/products'
  import { findResource } from '../lib/store'

  const route = useRoute()
  const tab = ref<ResourceDetailTab>('overview')
  const project = computed(() => findProject(route.params.id))

  const record = computed(() => findResource(route.params.id))
  const deployed = computed(() => findProjectDeployment(route.params.id))

  const resource = computed<ResourceDetailResource | undefined>(() => {
    const found = project.value
    const stored = record.value
    if (!found && stored)
      return {
        ...sampleResource,
        name: stored.name,
        domain: stored.domain,
        status: stored.status,
        statusSeverity: stored.status === 'Live' ? 'success' : 'neutral',
        createdAt: stored.createdAt,
        createdBy: stored.owner
      }
    const latest = deployed.value
    if (!found && latest)
      return {
        ...sampleResource,
        name: latest.project,
        domain: `${latest.project}.example.com`,
        environment: latest.environment,
        createdAt: latest.deployedAt,
        createdBy: latest.author
      }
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
    {
      label:
        project.value?.name ??
        record.value?.name ??
        deployed.value?.project ??
        String(route.params.id)
    }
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
