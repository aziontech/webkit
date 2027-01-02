<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import {
    samplePartialItems,
    sampleResourceName,
    sampleRunningItems
  } from '../blocks/create-deploy-progress-dialog.sample'
  import CreateDeployProgressDialog, {
    type DeployProgressDialogItem,
    type DeployProgressDialogStatus,
    type DeployProgressDialogTarget
  } from '../blocks/create-deploy-progress-dialog.vue'
  import { useDemoState } from '../lib/demo-state'

  const STEP_MS = 900
  const DEPLOYING_PATH = '/console/create/deploying'
  const SUCCESS_PATH = '/console/create/success'

  const route = useRoute()
  const router = useRouter()
  const { state, clear } = useDemoState()
  const open = ref(true)
  const statuses = ref<Record<string, DeployProgressDialogStatus>>({})
  let stepTimer: ReturnType<typeof setTimeout> | undefined
  let leaveTimer: ReturnType<typeof setTimeout> | undefined

  const items: DeployProgressDialogTarget[] = sampleRunningItems.map(
    ({ id, name, environments }) => ({ id, name, environments })
  )

  const messages = computed(() =>
    Object.fromEntries(
      samplePartialItems
        .filter((item) => statuses.value[item.id] === 'failed')
        .map((item) => [item.id, item.message ?? ''])
    )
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

  const deploy = (ids: string[]) => {
    run(ids)
    if (state.value) clear()
  }

  const onRetry = (_event: MouseEvent, failed: DeployProgressDialogItem[]) =>
    deploy(failed.map((item) => item.id))

  const onRedeploy = () => deploy(items.map((item) => item.id))

  const showFailure = () => {
    clearTimeout(stepTimer)
    clearTimeout(leaveTimer)
    open.value = true
    statuses.value = Object.fromEntries(samplePartialItems.map((item) => [item.id, item.status]))
  }

  watch(state, (next) => {
    if (route.path !== DEPLOYING_PATH) return
    if (next === 'error') showFailure()
    else if (Object.values(statuses.value).includes('failed')) onRedeploy()
  })

  watch(finished, (done) => {
    if (!done) return
    leaveTimer = setTimeout(() => router.push(SUCCESS_PATH), 1600)
  })

  watch(open, (isOpen) => {
    if (!isOpen && finished.value) router.push(SUCCESS_PATH)
  })

  onMounted(() => {
    if (state.value === 'error') showFailure()
    else onRedeploy()
  })

  onBeforeUnmount(() => {
    clearTimeout(stepTimer)
    clearTimeout(leaveTimer)
  })
</script>

<template>
  <CreateDeployProgressDialog
    v-model:open="open"
    :items="items"
    :resource-name="sampleResourceName"
    :statuses="statuses"
    :messages="messages"
    @retry="onRetry"
    @redeploy="onRedeploy"
  />
</template>
