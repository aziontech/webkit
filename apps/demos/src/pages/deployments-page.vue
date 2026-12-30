<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  import type { Deployment } from '../blocks/view-table.deployments'
  import { TABLE_COPY } from '../blocks/view-table.table-copy'
  import TableViewDeploymentsPage from '../blocks/view-table-deployments-page.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf } from '../lib/observe'
  import { listDeployments, promoteDeployment, redeployDeployment } from '../lib/products'

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest()
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const deployments = computed(() =>
    ['loading', 'empty', 'error'].includes(state.value) ? [] : listDeployments()
  )
  const promoting = useMockRequest()

  const onRedeploy = (_event: Event, row: Deployment) => {
    redeployDeployment(row)
    toast.success(TABLE_COPY.redeployQueued(row.version), { description: row.project })
  }

  const onPromote = (_event: MouseEvent, row: Deployment) => {
    promoting.run(() => {
      promoteDeployment(row)
      toast.success(TABLE_COPY.promoted(row.version), { description: row.project })
    })
  }

  const onOpen = (_event: Event, row: Deployment) => {
    router.push(`/console/deployments/${row.id}`)
  }
</script>

<template>
  <TableViewDeploymentsPage
    docs-href="https://example.com/docs/deployments"
    :deployments="deployments"
    :events-href="(row) => eventsOf('deployment', row.id)"
    :loading="loading"
    :error="error"
    :promoting="promoting.loading.value"
    @refresh="refresh()"
    @retry="refresh(clear)"
    @redeploy="onRedeploy"
    @promote="onPromote"
    @open="onOpen"
  />
</template>
