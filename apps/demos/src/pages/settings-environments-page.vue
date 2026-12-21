<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { onBeforeRouteLeave, useRouter } from 'vue-router'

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
  import { environment, environmentRemoved } from '../lib/account'

  const router = useRouter()
  const tab = ref<DetailEnvironmentTab>('overview')
  const saving = ref(false)
  const deleting = ref(false)
  const deleteOpen = ref(false)
  const workloadHref = `/console/workloads/${sampleEnvironment.service.id}`
  const pageEl = ref<InstanceType<typeof DetailEnvironment> | null>(null)
  const environmentNames = computed(() =>
    sampleEnvironmentNames.map((name) =>
      name === sampleEnvironment.name ? environment.value.name : name
    )
  )

  onBeforeRouteLeave(() => environmentRemoved.value || (pageEl.value?.confirmLeave() ?? true))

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
      environmentRemoved.value = true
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
    ref="pageEl"
    v-model:tab="tab"
    v-model:delete-open="deleteOpen"
    :environment="environment"
    :deployments="sampleDeployments"
    :domains="sampleDomains"
    :environment-names="environmentNames"
    :not-found="environmentRemoved"
    :environment-id="environment.id"
    :saving="saving"
    :deleting="deleting"
    @save="onSave"
    @delete="onDelete"
    @deploy="router.push(`${workloadHref}/deploy`)"
    @add-domain="router.push('/console/domains/create')"
    @deployment-click="onDeploymentClick"
  />
</template>
