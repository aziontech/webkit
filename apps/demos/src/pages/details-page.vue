<script setup lang="ts">
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleResource } from '../blocks/detail-resource.sample'
  import ResourceDetail, {
    type ResourceDetailResource,
    type ResourceDetailTab
  } from '../blocks/detail-resource.vue'
  import ResourceNotFound from '../blocks/detail-resource-resource-not-found.vue'
  import { findWorkload } from '../lib/certificates'
  import { ensureResource, findResource } from '../lib/store'

  const route = useRoute()
  const router = useRouter()
  const record = computed(
    () =>
      findResource(route.params.id) ??
      (route.name === 'workload-detail' ? findWorkload(route.params.id) : undefined)
  )
  const TABS: ResourceDetailTab[] = ['overview', 'versions', 'build', 'deployments', 'settings']
  const tabOf = (value: unknown): ResourceDetailTab => {
    const asked = String(value ?? '') as ResourceDetailTab
    return TABS.includes(asked) && asked !== 'settings' ? asked : 'overview'
  }
  const shownTab = ref<ResourceDetailTab>(tabOf(route.query.tab ?? globalThis.history?.state?.tab))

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

  const isWorkload = computed(() => route.name === 'workload-detail')
  const listHref = computed(() => (isWorkload.value ? '/console/workloads' : '/console/resources'))

  const breadcrumb = computed(() => [
    { label: isWorkload.value ? 'Workloads' : 'Resources', href: listHref.value },
    { label: resource.value?.name ?? 'Not found' }
  ])

  const openSettings = (replace = false) => {
    if (!record.value) return
    const { id } = ensureResource(record.value)
    const to = `/console/resources/${id}/edit`
    void (replace ? router.replace(to) : router.push(to))
  }

  watch(
    () => route.query.tab,
    (next) => {
      if (next === 'settings') openSettings(true)
      else if (next) shownTab.value = tabOf(next)
    },
    { immediate: true }
  )

  const tab = computed<ResourceDetailTab>({
    get: () => shownTab.value,
    set: (value) => {
      if (value === 'settings') openSettings()
      else shownTab.value = value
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
