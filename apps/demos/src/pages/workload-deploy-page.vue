<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import {
    sampleDefaultValues,
    sampleEnvironments,
    sampleImpacted,
    sampleNewProject,
    sampleProjectGroups,
    sampleResources,
    sampleTargetsByEnvironment
  } from '../blocks/create-deploy-drawer.sample'
  import CreateDeployDrawer, {
    type DeployDrawerTarget,
    type DeployDrawerValues
  } from '../blocks/create-deploy-drawer.vue'
  import { findResource } from '../lib/store'

  const DEPLOY_TARGETS = {
    resources: sampleResources,
    projectGroups: sampleProjectGroups,
    newProject: sampleNewProject,
    environments: sampleEnvironments,
    impacted: sampleImpacted
  }

  const route = useRoute()
  const router = useRouter()
  const id = String(route.params.id ?? '')
  const name = findResource(id)?.name ?? id
  const workloadPath = `/console/workloads/${id}`

  const open = ref(false)
  const environment = ref('Production')
  const loading = ref(false)
  let leaveTo = workloadPath
  let retryTimer: ReturnType<typeof setTimeout> | undefined

  const targets = computed<DeployDrawerTarget[]>(
    () => sampleTargetsByEnvironment[environment.value] ?? []
  )

  const defaultValues: Partial<DeployDrawerValues> = {
    ...sampleDefaultValues,
    projectMode: 'existing',
    environment: 'Production'
  }

  watch(open, (isOpen) => {
    if (!isOpen && route.name === 'workload-deploy') router.push(leaveTo)
  })

  onMounted(() => {
    open.value = true
  })

  const onSubmit = (_event: Event, values: DeployDrawerValues) => {
    if (targets.value.length > 1) return
    toast.success(`${name} deployed to ${values.environment}.`, { closable: true })
    leaveTo = workloadPath
  }

  const onHandoff = () => {
    leaveTo = '/console/create/deploying'
  }

  const onRetry = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(retryTimer)
    retryTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }
</script>

<template>
  <div hidden>
    <CreateDeployDrawer
      v-bind="DEPLOY_TARGETS"
      v-model:open="open"
      v-model:environment="environment"
      :default-values="defaultValues"
      :targets="targets"
      :trigger="false"
      :loading="loading"
      @submit="onSubmit"
      @handoff="onHandoff"
      @retry="onRetry"
    />
  </div>
</template>
