<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleResource } from '../blocks/resource-detail.sample'
  import ResourceDetail, { type ResourceDetailResource } from '../blocks/resource-detail.vue'
  import { useResourcePage } from '../lib/resource-page'
  import { findResource } from '../lib/store'

  const route = useRoute()
  const router = useRouter()
  const { tab } = useResourcePage()
  const record = computed(() => findResource(route.params.id))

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
        : { deploymentId: '', deploymentHref: '', environment: '', framework: '', frameworkIcon: '' })
    }
  })

  const onResourceAction = async (_event: Event, value: unknown) => {
    if (value === 'settings' && record.value) router.push(`/app/resources/${record.value.id}/edit`)
    if (value === 'copy-url' && resource.value) {
      if (await copyText(`https://${resource.value.domain}`))
        toast.success('URL copied.', { closable: true })
    }
  }
</script>

<template>
  <ResourceDetail
    v-if="resource"
    v-model:tab="tab"
    :resource="resource"
    @resource-action="onResourceAction"
    @connect-repository="tab = 'build'"
  />
</template>
