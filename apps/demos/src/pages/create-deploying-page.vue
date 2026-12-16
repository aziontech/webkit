<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleRunningItems } from '../blocks/create-deploy-progress-dialog.sample'
  import CreateDeployProgressDialog, {
    type DeployProgressDialogItem,
    type DeployProgressDialogStatus,
    type DeployProgressDialogTarget
  } from '../blocks/create-deploy-progress-dialog.vue'

  const STEP_MS = 900
  const SUCCESS_PATH = '/console/create/success'

  const router = useRouter()
  const open = ref(true)
  const statuses = ref<Record<string, DeployProgressDialogStatus>>({})
  let stepTimer: ReturnType<typeof setTimeout> | undefined
  let leaveTimer: ReturnType<typeof setTimeout> | undefined

  const items: DeployProgressDialogTarget[] = sampleRunningItems.map(
    ({ id, name, environments }) => ({ id, name, environments })
  )

  const finished = computed(() => items.every((item) => statuses.value[item.id] === 'done'))

  const step = () => {
    const active = items.find((item) => statuses.value[item.id] === 'deploying')
    const next = items.find((item) => statuses.value[item.id] === 'queued')
    statuses.value = {
      ...statuses.value,
      ...(active ? { [active.id]: 'done' } : {}),
      ...(next ? { [next.id]: 'deploying' } : {})
    }
    if (next) stepTimer = setTimeout(step, STEP_MS)
  }

  const run = (ids: string[]) => {
    clearTimeout(stepTimer)
    clearTimeout(leaveTimer)
    statuses.value = { ...statuses.value, ...Object.fromEntries(ids.map((id) => [id, 'queued'])) }
    step()
  }

  const onRetry = (_event: MouseEvent, failed: DeployProgressDialogItem[]) =>
    run(failed.map((item) => item.id))

  const onRedeploy = () => run(items.map((item) => item.id))

  watch(finished, (done) => {
    if (!done) return
    leaveTimer = setTimeout(() => router.push(SUCCESS_PATH), 1600)
  })

  watch(open, (isOpen) => {
    if (!isOpen && finished.value) router.push(SUCCESS_PATH)
  })

  onMounted(onRedeploy)

  onBeforeUnmount(() => {
    clearTimeout(stepTimer)
    clearTimeout(leaveTimer)
  })
</script>

<template>
  <CreateDeployProgressDialog
    v-model:open="open"
    :items="items"
    :statuses="statuses"
    @retry="onRetry"
    @redeploy="onRedeploy"
  />
</template>
