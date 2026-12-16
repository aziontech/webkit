<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { useRouter } from 'vue-router'

  import NetworkLists, { type NetworkList } from '../blocks/view-network-lists.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { cloneNetworkList, deleteNetworkList, networkLists } from '../lib/network-lists'

  const router = useRouter()
  const { loading, run: refreshRun } = useMockRequest(700)
  const refresh = () => refreshRun()

  const onRowAction = (_event: Event, { value, list }: { value: unknown; list: NetworkList }) => {
    if (value === 'view') router.push(`/console/network-lists/${list.id}`)
    if (value === 'duplicate') {
      const copy = cloneNetworkList(list.id)
      if (copy) toast.success(`${copy.name} was created from ${list.name}.`, { closable: true })
    }
  }

  const onDelete = (_event: Event, list: NetworkList) => {
    deleteNetworkList(list.id)
    toast.success(`${list.name} deleted.`, { closable: true })
  }
</script>

<template>
  <NetworkLists
    :network-lists="networkLists"
    :loading="loading"
    create-disabled-reason="Creating network lists is coming soon. Duplicate a list to start from its entries."
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
