<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import StateErrorPage from '../blocks/state-error-page.vue'
  import type { NetworkList } from '../blocks/view-network-lists.vue'
  import NetworkListDetail from '../blocks/view-network-lists-network-list-detail.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { deleteNetworkList, findNetworkList } from '../lib/network-lists'
  import { eventsOf } from '../lib/observe'

  const route = useRoute()
  const router = useRouter()
  const list = computed(() => findNetworkList(route.params.id))

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The network list could not load. The server did not answer.'
      : ''
  )

  const breadcrumb = computed(() => [
    { label: 'Network Lists', href: '/console/network-lists' },
    { label: list.value?.name ?? 'Not found' }
  ])

  const onDelete = (_event: Event, deleted: NetworkList) => {
    deleteNetworkList(deleted.id)
    toast.success(`${deleted.name} deleted.`, { closable: true })
    router.push('/console/network-lists')
  }
</script>

<template>
  <ConsoleLayout.Breadcrumb :items="breadcrumb" />
  <NetworkListDetail
    v-if="list"
    :list="loading || error ? undefined : list"
    :events-href="eventsOf('networkList', list.name)"
    :loading="loading"
    :error="error"
    @retry="refresh(clear)"
    @delete="onDelete"
  />
  <StateErrorPage
    v-else
    :code="404"
    error-code="NETWORK_LIST_NOT_FOUND"
    :labels="{ heading: () => 'Network list not found' }"
    :title="`No network list matches ${String(route.params.id)}`"
    description="It may have been deleted, or the link may be out of date."
  >
    <template #actions>
      <Button
        label="View network lists"
        variant="secondary"
        size="medium"
        icon="az az-arrow-left"
        href="/console/network-lists"
      />
    </template>
  </StateErrorPage>
</template>
