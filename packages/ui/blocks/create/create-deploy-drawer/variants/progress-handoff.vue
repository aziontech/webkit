<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { type DeployRunOutcome, useDeployRun } from '../composables/use-deploy-run'
  import CreateDeployDrawer, { type DeployDrawerValues } from '../create-deploy-drawer.vue'
  import { sampleDefaultValues, sampleDeployTargets, sampleTargetsByEnvironment } from '../sample'

  const RUN_MS = 3200

  const initialValues: Partial<DeployDrawerValues> = {
    ...sampleDefaultValues,
    projectMode: 'existing',
    environment: 'Production'
  }

  const open = ref(false)
  const environment = ref('Production')
  const defaults = ref<Partial<DeployDrawerValues>>(initialValues)

  const targets = computed(() => sampleTargetsByEnvironment[environment.value] ?? [])

  const deployAfter = (outcome: DeployRunOutcome) =>
    new Promise<DeployRunOutcome>((resolve) => setTimeout(resolve, RUN_MS, outcome))

  const { onSubmit } = useDeployRun({
    toastId: 'deploy-drawer-handoff-run',
    open,
    defaults,
    initialValues,
    start: (values) => ({
      title: 'Deploying web-app…',
      description: `To ${values.environment}. It keeps running if you leave.`
    }),
    request: (values) =>
      deployAfter({
        status: 'success',
        title: `web-app is live in ${values.environment}.`,
        description: 'Its one Deployment Setting serves the new version now.'
      })
  })

  const onDeploy = (event: Event, values: DeployDrawerValues) => {
    if ((sampleTargetsByEnvironment[values.environment] ?? []).length > 1) return
    onSubmit(event, values)
  }
</script>

<template>
  <CreateDeployDrawer
    v-bind="sampleDeployTargets"
    v-model:open="open"
    v-model:environment="environment"
    :default-values="defaults"
    :targets="targets"
    @submit="onDeploy"
  />
</template>
