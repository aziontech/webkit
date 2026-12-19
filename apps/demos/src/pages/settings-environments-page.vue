<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import {
    sampleDeployments,
    sampleDomains,
    sampleEnvironment,
    sampleEnvironmentNames
  } from '../blocks/detail-environment.sample'
  import DetailEnvironment, {
    type DetailEnvironmentRecord,
    type DetailEnvironmentTab,
    type EnvironmentDeployment,
    type EnvironmentSettings
  } from '../blocks/detail-environment.vue'

  const router = useRouter()
  const environment = ref<DetailEnvironmentRecord>({ ...sampleEnvironment })
  const tab = ref<DetailEnvironmentTab>('overview')
  const saving = ref(false)
  const deleting = ref(false)
  const deleteOpen = ref(false)
  const workloadHref = `/console/workloads/${sampleEnvironment.service.id}`

  const onSave = (_event: Event, values: EnvironmentSettings) => {
    saving.value = true
    setTimeout(() => {
      environment.value = { ...environment.value, ...values }
      saving.value = false
      toast.success(`Environment ${values.name} saved.`, { closable: true })
    }, 700)
  }

  const onDelete = (_event: Event, removed: DetailEnvironmentRecord) => {
    deleting.value = true
    setTimeout(() => {
      deleting.value = false
      deleteOpen.value = false
      toast.success(`Environment ${removed.name} deleted.`, { closable: true })
      router.push(workloadHref)
    }, 700)
  }

  const onDeploymentClick = (
    _event: MouseEvent | KeyboardEvent,
    deployment: EnvironmentDeployment
  ) => {
    router.push(`/console/deployments/${deployment.id}`)
  }
</script>

<template>
  <DetailEnvironment
    v-model:tab="tab"
    v-model:delete-open="deleteOpen"
    :environment="environment"
    :deployments="sampleDeployments"
    :domains="sampleDomains"
    :environment-names="sampleEnvironmentNames"
    :saving="saving"
    :deleting="deleting"
    @save="onSave"
    @delete="onDelete"
    @deploy="router.push(workloadHref)"
    @add-domain="router.push(workloadHref)"
    @deployment-click="onDeploymentClick"
  />
</template>
