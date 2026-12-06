<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed, onBeforeUnmount, ref } from 'vue'

  import CreateDeployProgressDialog, {
    type DeployProgressDialogItem,
    type DeployProgressDialogStatus
  } from '../../create-deploy-progress-dialog/create-deploy-progress-dialog.vue'
  import { useDeployRun } from '../composables/use-deploy-run'
  import CreateDeployDrawer, {
    type DeployDrawerTarget,
    type DeployDrawerValues
  } from '../create-deploy-drawer.vue'
  import { sampleDeployTargets, sampleHandoffFailure, sampleTargetsByEnvironment } from '../sample'

  const STEP_MS = 1400

  const initialValues: Partial<DeployDrawerValues> = {
    ...sampleDeployTargets.defaultValues,
    projectMode: 'existing',
    environment: 'Production'
  }

  const open = ref(false)
  const environment = ref('Production')
  const defaults = ref<Partial<DeployDrawerValues>>(initialValues)
  const progressOpen = ref(false)
  const handed = ref<DeployDrawerTarget[]>([])
  const statuses = ref<Record<string, DeployProgressDialogStatus>>({})
  const messages = ref<Record<string, string>>({})
  let attempt = 0
  let stepTimer: ReturnType<typeof setTimeout> | undefined

  const targets = computed(() => sampleTargetsByEnvironment[environment.value] ?? [])
  const shown = computed(() => (handed.value.length ? handed.value : targets.value))

  const settle = (id: string): DeployProgressDialogStatus =>
    attempt === 1 && id === handed.value.at(-1)?.id ? 'failed' : 'done'

  const step = () => {
    const ids = handed.value.map((target) => target.id)
    const active = ids.find((id) => statuses.value[id] === 'deploying')
    const next = ids.find((id) => statuses.value[id] === 'queued')
    const outcome = active ? settle(active) : undefined
    statuses.value = {
      ...statuses.value,
      ...(active && outcome ? { [active]: outcome } : {}),
      ...(next ? { [next]: 'deploying' } : {})
    }
    if (active && outcome === 'failed') messages.value = { [active]: sampleHandoffFailure }
    if (next) stepTimer = setTimeout(step, STEP_MS)
  }

  const run = (ids: string[]) => {
    clearTimeout(stepTimer)
    attempt += 1
    statuses.value = {
      ...statuses.value,
      ...Object.fromEntries(ids.map((id) => [id, 'queued']))
    }
    messages.value = {}
    step()
  }

  const onHandoff = (_event: Event, list: DeployDrawerTarget[]) => {
    handed.value = list
    statuses.value = {}
    attempt = 0
    progressOpen.value = true
    run(list.map((target) => target.id))
  }

  const onRetry = (_event: MouseEvent, failed: DeployProgressDialogItem[]) =>
    run(failed.map((item) => item.id))

  const onRedeploy = () => run(handed.value.map((target) => target.id))

  const { onSubmit } = useDeployRun({
    toastId: 'deploy-drawer-handoff-run',
    open,
    defaults,
    initialValues,
    start: (values) => ({
      title: 'Deploying web-app…',
      description: `To ${values.environment}. It keeps running if you leave.`
    }),
    finish: (values) => ({
      status: 'success',
      title: `web-app is live in ${values.environment}.`,
      description: 'Its one Deployment Setting serves the new version now.'
    })
  })

  const onDeploy = (event: Event, values: DeployDrawerValues) => {
    if ((sampleTargetsByEnvironment[values.environment] ?? []).length > 1) return
    onSubmit(event, values)
  }

  onBeforeUnmount(() => clearTimeout(stepTimer))
</script>

<template>
  <CreateDeployProgressDialog
    v-model:open="progressOpen"
    :items="shown"
    :statuses="statuses"
    :messages="messages"
    resource-name="web-app"
    @retry="onRetry"
    @redeploy="onRedeploy"
  >
    <template #actions>
      <CreateDeployDrawer
        v-bind="sampleDeployTargets"
        v-model:open="open"
        v-model:environment="environment"
        :default-values="defaults"
        :targets="targets"
        @submit="onDeploy"
        @handoff="onHandoff"
      />
      <Button
        v-if="handed.length"
        label="Show progress"
        variant="outline"
        size="medium"
        icon="az az-list"
        @click="progressOpen = true"
      />
    </template>
  </CreateDeployProgressDialog>
</template>
