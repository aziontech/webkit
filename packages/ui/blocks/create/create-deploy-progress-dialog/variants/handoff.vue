<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'

  import CreateDeployProgressDialog, {
    type DeployProgressDialogItem,
    type DeployProgressDialogStatus
  } from '../create-deploy-progress-dialog.vue'
  import { sampleHandoffFailure, sampleHandoffTargets, sampleResourceName } from '../sample'

  const STEP_MS = 1400

  const statuses = ref<Record<string, DeployProgressDialogStatus>>({})
  const messages = ref<Record<string, string>>({})
  let attempt = 0
  let stepTimer: ReturnType<typeof setTimeout> | undefined

  const settle = (id: string): DeployProgressDialogStatus =>
    attempt === 1 && id === sampleHandoffTargets.at(-1)?.id ? 'failed' : 'done'

  const step = () => {
    const ids = sampleHandoffTargets.map((target) => target.id)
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
    statuses.value = { ...statuses.value, ...Object.fromEntries(ids.map((id) => [id, 'queued'])) }
    messages.value = {}
    step()
  }

  const onRetry = (_event: MouseEvent, failed: DeployProgressDialogItem[]) =>
    run(failed.map((item) => item.id))

  const onRedeploy = () => run(sampleHandoffTargets.map((target) => target.id))

  onMounted(onRedeploy)
  onBeforeUnmount(() => clearTimeout(stepTimer))
</script>

<template>
  <CreateDeployProgressDialog
    :items="sampleHandoffTargets"
    :resource-name="sampleResourceName"
    :statuses="statuses"
    :messages="messages"
    @retry="onRetry"
    @redeploy="onRedeploy"
  />
</template>
