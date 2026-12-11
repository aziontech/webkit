<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import {
    sampleDeployTargets,
    sampleTargetsByEnvironment
  } from '../blocks/create-deploy-drawer.sample'
  import CreateDeployDrawer, {
    type DeployDrawerTarget,
    type DeployDrawerValues
  } from '../blocks/create-deploy-drawer.vue'

  const route = useRoute()
  const router = useRouter()
  const name = String(route.params.name ?? '')
  const workloadPath = `/app/workloads/${name}`

  const open = ref(false)
  const environment = ref('Production')
  const loading = ref(false)
  let leaveTo = workloadPath
  let retryTimer: ReturnType<typeof setTimeout> | undefined

  const targets = computed<DeployDrawerTarget[]>(
    () => sampleTargetsByEnvironment[environment.value] ?? []
  )

  const defaultValues: Partial<DeployDrawerValues> = {
    ...sampleDeployTargets.defaultValues,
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
    leaveTo = '/app/create/deploying'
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
      v-bind="sampleDeployTargets"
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
