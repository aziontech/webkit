<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { useRouter } from 'vue-router'

  import type { Deployment } from '../blocks/table-view.deployments'
  import { TABLE_COPY } from '../blocks/table-view.table-copy'
  import TableViewDeploymentsPage from '../blocks/table-view-deployments-page.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { listDeployments, promoteDeployment, redeployDeployment } from '../lib/products'

  const router = useRouter()
  const refreshing = useMockRequest()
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
    router.push(`/app/deployments/${row.id}`)
  }
</script>

<template>
  <TableViewDeploymentsPage
    :deployments="listDeployments()"
    :loading="refreshing.loading.value"
    :promoting="promoting.loading.value"
    @refresh="() => refreshing.run()"
    @retry="() => refreshing.run()"
    @redeploy="onRedeploy"
    @promote="onPromote"
    @open="onOpen"
  />
</template>
