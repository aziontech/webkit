<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onScopeDispose, ref } from 'vue'

  import type { Deployment } from '../lib/deployments'
  import { TABLE_COPY } from '../lib/table-copy'
  import DeploymentsPage from '../parts/deployments-page.vue'
  import { deploymentsReferenceTime, sampleDeployments } from '../sample'

  const deployments = ref<Deployment[]>(sampleDeployments)
  const loading = ref(false)
  const promoting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  onScopeDispose(() => clearTimeout(timer))

  const later = (done: () => void) => {
    clearTimeout(timer)
    timer = setTimeout(done, 700)
  }

  const refresh = () => {
    loading.value = true
    later(() => {
      loading.value = false
    })
  }

  let nextId = Math.max(...sampleDeployments.map((row) => Number(row.id)))

  const redeploy = (_event: Event, row: Deployment) => {
    nextId += 1
    const queued: Deployment = {
      ...row,
      id: String(nextId),
      current: false,
      status: 'Queued',
      duration: '',
      deployedAt: new Date(deploymentsReferenceTime)
    }
    deployments.value = [queued, ...deployments.value]
    toast.success(TABLE_COPY.redeployQueued(row.version), { description: row.project })
  }

  const promote = (_event: MouseEvent, promoted: Deployment) => {
    promoting.value = true
    later(() => {
      deployments.value = deployments.value.map((row) => {
        if (row.id === promoted.id) return { ...row, environment: 'Production', current: true }
        if (row.project === promoted.project && row.environment === 'Production')
          return { ...row, current: false }
        return row
      })
      promoting.value = false
      toast.success(TABLE_COPY.promoted(promoted.version), { description: promoted.project })
    })
  }

  const open = (_event: Event, row: Deployment) => {
    window.location.assign(`/deployments/${row.id}`)
  }

  const eventsHref = (row: { id: string }) =>
    `/real-time-events?${new URLSearchParams({ deployment: row.id, period: '15m' })}`
</script>

<template>
  <DeploymentsPage
    docs-href="https://example.com/docs/deployments"
    :deployments="deployments"
    :events-href="eventsHref"
    :loading="loading"
    :promoting="promoting"
    @refresh="refresh"
    @retry="refresh"
    @redeploy="redeploy"
    @promote="promote"
    @open="open"
  />
</template>
