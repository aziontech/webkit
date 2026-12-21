<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  import NetworkLists, { type NetworkList } from '../blocks/view-network-lists.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { cloneNetworkList, deleteNetworkList, networkLists } from '../lib/network-lists'

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The network lists could not load. The server did not answer.'
      : ''
  )
  const lists = computed(() =>
    ['loading', 'empty', 'error'].includes(state.value) ? [] : networkLists.value
  )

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
    :network-lists="lists"
    :loading="loading"
    :error="error"
    create-disabled-reason="Creating network lists is coming soon. Clone a list to start from its entries."
    @refresh="refresh()"
    @retry="refresh(clear)"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
