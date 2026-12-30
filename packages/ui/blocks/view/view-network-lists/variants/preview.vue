<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { sampleNetworkLists } from '../sample'
  import ViewNetworkLists, { type NetworkList } from '../view-network-lists.vue'

  const lists = ref<NetworkList[]>(sampleNetworkLists)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onDelete = (_event: Event, removed: NetworkList) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      lists.value = lists.value.filter((list) => list.id !== removed.id)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))

  const eventsHref = (list: { name: string }) =>
    `/real-time-events?${new URLSearchParams({ networkList: list.name, period: '15m' })}`
</script>

<template>
  <ViewNetworkLists
    :network-lists="lists"
    :events-href="eventsHref"
    :deleting="deleting"
    @delete="onDelete"
  />
</template>
