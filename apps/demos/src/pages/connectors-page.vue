<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import ViewConnectors, { type ViewConnectorsRecord } from '../blocks/view-connectors.vue'
  import { uniqueCopyName } from '../lib/copy-name'
  import { useMockRequest } from '../lib/mock-request'
  import {
    connectorFormValues,
    connectors,
    findConnector,
    removeConnector,
    saveConnector
  } from '../lib/products'

  const router = useRouter()
  const { loading, run: refreshRun } = useMockRequest(700)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => refreshRun()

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
    :connectors="connectors"
    :loading="loading"
    :deleting="deleting"
    @create="router.push('/console/connectors/new')"
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
