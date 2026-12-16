<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleResource } from '../blocks/detail-resource.sample'
  import ResourceDetail, {
    type ResourceDetailResource,
    type ResourceDetailTab
  } from '../blocks/detail-resource.vue'
  import ResourceNotFound from '../blocks/detail-resource-resource-not-found.vue'
  import { findWorkload } from '../lib/certificates'
  import { ensureResource, findResource } from '../lib/store'
  import { useTabRoute } from '../lib/tab-routes'

  const route = useRoute()
  const router = useRouter()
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

  const resource = computed<ResourceDetailResource | undefined>(() => {
    const found = record.value
    if (!found) return undefined
    return {
      ...sampleResource,
      name: found.name,
      domain: found.domain,
      status: found.status,
      statusSeverity: found.status === 'Live' ? 'success' : 'neutral',
      createdAt: found.createdAt,
      createdBy: found.owner,
      ...(found.deployed
        ? {}
        : { deploymentId: '', environment: '', framework: '', frameworkIcon: '' })
    }
  })

  const listHref = computed(() => (isWorkload.value ? '/console/workloads' : '/console/resources'))

  const tabHref = (tab: ResourceDetailTab) => `${listHref.value}/${String(route.params.id)}/${tab}`

  const breadcrumb = computed(() => [
    { label: isWorkload.value ? 'Workloads' : 'Resources', href: listHref.value },
    { label: resource.value?.name ?? 'Not found' }
  ])

  const openSettings = () => {
    if (!record.value) return
    const { id } = ensureResource(record.value)
    void router.push(`/console/resources/${id}/settings`)
  }

  const tab = computed<ResourceDetailTab>({
    get: () => routeTab.value,
    set: (value) => {
      if (value === 'settings') openSettings()
      else routeTab.value = value
    }
  })

  const onResourceAction = async (_event: Event, value: unknown) => {
    if (value === 'settings') openSettings()
    if (value === 'copy-url' && resource.value) {
      if (await copyText(`https://${resource.value.domain}`))
        toast.success('URL copied.', { closable: true })
    }
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <ResourceDetail
    v-if="resource"
    v-model:tab="tab"
    :resource="resource"
    :tab-href="tabHref"
    @resource-action="onResourceAction"
    @connect-repository="tab = 'build'"
  />
  <ResourceNotFound
    v-else
    :name="String(route.params.id)"
    :resources-href="listHref"
    :show-breadcrumb="false"
  />
</template>
