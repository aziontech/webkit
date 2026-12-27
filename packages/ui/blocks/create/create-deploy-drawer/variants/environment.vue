<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, onScopeDispose, ref, watch } from 'vue'

  import { type DeployRunOutcome, useDeployRun } from '../composables/use-deploy-run'
  import CreateDeployDrawer, { type DeployDrawerValues } from '../create-deploy-drawer.vue'
  import {
    sampleDefaultValues,
    sampleDeployEnvironments as deployEnvironments,
    sampleDeployTargets,
    sampleEnvironmentChoices,
    sampleProjectCount as projectCount,
    sampleReachOf,
    sampleResources
  } from '../sample'

  const initialValues: Partial<DeployDrawerValues> = {
    ...sampleDefaultValues,
    projectMode: 'existing',
    environment: 'Production'
  }

  const { formatList } = useLocale()
  const open = ref(false)
  const environment = ref('Production')
  const defaults = ref<Partial<DeployDrawerValues>>(initialValues)

  const projectsLabel = (count: number) => `${count} ${count === 1 ? 'project' : 'projects'}`

  const service = sampleResources[0]
  const versionOf = (values: DeployDrawerValues) =>
    service?.versions.find((entry) => entry.id === values.versions[service.key])?.name ?? ''

  const current = computed(() => sampleReachOf(environment.value))

  const alsoDeploys = computed(() =>
    deployEnvironments(environment.value).filter((name) => name !== environment.value)
  )

  const sharedSettingsLabel = computed(
    () =>
      `${environment.value} deploys with ${current.value.settings}, ` +
      `which is also linked in ${formatList(alsoDeploys.value)}, ` +
      `so this deployment goes live in ${deployEnvironments(environment.value).length} environments at once.`
  )

  const shared = computed(() => projectCount(environment.value) > 1)

  const environmentChoices = computed(() => sampleEnvironmentChoices(alsoDeploys.value))

  const reloading = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(environment, () => {
    reloading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (reloading.value = false), 600)
  })
  const deployAfter = (outcome: DeployRunOutcome) =>
    new Promise<DeployRunOutcome>((resolve) => setTimeout(resolve, 3200, outcome))
  onScopeDispose(() => clearTimeout(timer))

  const { onSubmit } = useDeployRun({
    toastId: 'deploy-drawer-environment-run',
    open,
    defaults,
    initialValues,
    start: (values) => ({
      title: 'Deploying web-app…',
      description: `${versionOf(values)} to ${formatList(deployEnvironments(values.environment))}. It keeps running if you leave.`
    }),
    request: (values) =>
      deployAfter({
        status: 'success',
        title: `web-app is live in ${formatList(deployEnvironments(values.environment))}.`,
        description: `${projectsLabel(projectCount(values.environment))} serve ${versionOf(values)} now.`
      })
  })
</script>

<template>
  <CreateDeployDrawer
    v-bind="sampleDeployTargets"
    v-model:open="open"
    v-model:environment="environment"
    :default-values="defaults"
    :environments="environmentChoices"
    :impacted="shared ? current.groups : []"
    :impacted-loading="reloading"
    @submit="onSubmit"
  >
    <template #environment-alerts="{ project }">
      <Alert
        v-if="current.replaced"
        severity="info"
        size="small"
        :label="`${project.name} serves ${current.replaced} in ${environment}. Its Deployment Settings are Flexible, so this deployment replaces ${current.replaced} with web-app there.`"
      />

      <Alert
        v-if="!reloading && alsoDeploys.length"
        key="alert-2"
        severity="warning"
        size="small"
        :label="sharedSettingsLabel"
      />
    </template>
  </CreateDeployDrawer>
</template>
