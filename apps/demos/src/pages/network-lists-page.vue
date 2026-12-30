<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, onScopeDispose, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import NetworkLists, { type NetworkList } from '../blocks/view-network-lists.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { cloneNetworkList, deleteNetworkList, networkLists } from '../lib/network-lists'
  import { eventsOf } from '../lib/observe'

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

  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onDelete = (_event: Event, list: NetworkList) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      deleteNetworkList(list.id)
      deleting.value = false
      toast.success(`${list.name} deleted.`, { closable: true })
    }, 600)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <NetworkLists
    :network-lists="lists"
    :events-href="(list) => eventsOf('networkList', list.name)"
    :loading="loading"
    :error="error"
    :deleting="deleting"
    @create="router.push('/console/network-lists/new')"
    @refresh="refresh()"
    @retry="refresh(clear)"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
