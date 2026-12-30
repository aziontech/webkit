<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import ViewConnectors, { type ViewConnectorsRecord } from '../blocks/view-connectors.vue'
  import { uniqueCopyName } from '../lib/copy-name'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf } from '../lib/observe'
  import {
    connectorFormValues,
    connectors,
    findConnector,
    removeConnector,
    saveConnector
  } from '../lib/products'

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The connectors could not load. The server did not answer.'
      : ''
  )
  const rows = computed(() => (state.value ? [] : connectors.value))
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const clone = (connector: ViewConnectorsRecord) => {
    const values = connectorFormValues(connector.id)
    if (!values) return
    const name = uniqueCopyName(
      connector.name,
      connectors.value.map((row) => row.name)
    )
    const id = saveConnector(null, { ...values, name, active: false })
    toast.success(`${findConnector(id)?.name} was created from ${connector.name}.`, {
      closable: true
    })
  }

  const onRowAction = (
    _event: Event,
    { value, connector }: { value: unknown; connector: ViewConnectorsRecord }
  ) => {
    if (value === 'edit') router.push(`/console/connectors/${connector.id}`)
    if (value === 'duplicate') clone(connector)
  }

  const onDelete = (_event: Event, connector: ViewConnectorsRecord) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      removeConnector(connector.id)
      deleting.value = false
      toast.success(`${connector.name} deleted.`, { closable: true })
    }, 600)
  }
</script>

<template>
  <ViewConnectors
    :connectors="rows"
    :events-href="(connector) => eventsOf('connector', connector.name)"
    :loading="loading"
    :error="error"
    :deleting="deleting"
    @create="router.push('/console/connectors/new')"
    @refresh="refresh()"
    @retry="refresh(clear)"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
