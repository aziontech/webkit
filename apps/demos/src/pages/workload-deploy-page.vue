<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import {
    sampleDefaultValues,
    sampleEnvironments,
    sampleNewProject,
    sampleTargetsByEnvironment
  } from '../blocks/create-deploy-drawer.sample'
  import CreateDeployDrawer, {
    type DeployDrawerDomainGroup,
    type DeployDrawerTarget,
    type DeployDrawerValues
  } from '../blocks/create-deploy-drawer.vue'
  import { findWorkload } from '../lib/certificates'
  import { useDemoState } from '../lib/demo-state'
  import { useDeployTargets } from '../lib/deploy-targets'
  import { useMockRequest } from '../lib/mock-request'
  import { addDeployment } from '../lib/products'
  import { addVersion, findProjectRecord, servingDeployment } from '../lib/resource-tabs'

  const { resources, projectGroups, impacted, loadVersions, loadDomains } = useDeployTargets()

  const route = useRoute()
  const router = useRouter()
  const id = String(route.params.id ?? '')
  const workload = findProjectRecord(id) ?? findWorkload(id)
  const name = workload?.name ?? id
  const workloadPath = `/console/workloads/${id}`

  const open = ref(false)
  const environment = ref('Production')
  let leaveTo = workloadPath

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The deploy details could not load. The server did not answer.'
      : ''
  )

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
    if (workload) open.value = true
    else void router.replace(workloadPath)
  })

  const onSubmit = (_event: Event, values: DeployDrawerValues) => {
    if (workload) {
      const version = servingDeployment(workload)?.version ?? addVersion(workload).name
      addDeployment(workload, version, values.environment)
    }
    if (targets.value.length > 1) return
    toast.success(`${name} deployed to ${values.environment}.`, { closable: true })
    leaveTo = `${workloadPath}/deployments`
  }

  const onHandoff = () => {
    leaveTo = '/console/create/deploying'
  }
</script>

<template>
  <div hidden>
    <CreateDeployDrawer
      v-model:open="open"
      v-model:environment="environment"
      :resources="resources"
      :project-groups="projectGroups"
      :new-project="sampleNewProject"
      :environments="sampleEnvironments"
      :impacted="impacted"
      :default-values="defaultValues"
      :targets="targets"
      :trigger="false"
      :loading="loading"
      :error="error"
      @submit="onSubmit"
      @handoff="onHandoff"
      @retry="refresh(clear)"
      @load-versions="(_event: MouseEvent, key: string) => loadVersions(key)"
      @load-domains="
        (_event: MouseEvent, projectId: string, group: DeployDrawerDomainGroup) =>
          loadDomains(projectId, group.environment)
      "
    />
  </div>
</template>
