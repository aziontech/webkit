<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import NetworkLists, { type NetworkList } from '../blocks/network-lists.vue'
  import { cloneNetworkList, deleteNetworkList, networkLists } from '../lib/network-lists'

  const router = useRouter()
  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onRowAction = (_event: Event, { value, list }: { value: unknown; list: NetworkList }) => {
    if (value === 'view') router.push(`/app/network-lists/${list.id}`)
    if (value === 'duplicate') {
      const copy = cloneNetworkList(list.id)
      if (copy) toast.success(`${copy.name} was created from ${list.name}.`, { closable: true })
    }
  }

  const onDelete = (_event: Event, list: NetworkList) => {
    deleteNetworkList(list.id)
    toast.success(`${list.name} was deleted.`, { closable: true })
  }
</script>

<template>
  <NetworkLists
    :network-lists="networkLists"
    :loading="loading"
    @create="toast.info('Creating a network list is not part of this mock.')"
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
