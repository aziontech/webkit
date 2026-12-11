<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import ViewConnectors, { type ViewConnectorsRecord } from '../blocks/view-connectors.vue'
  import {
    connectorFormValues,
    connectors,
    findConnector,
    removeConnector,
    saveConnector
  } from '../lib/products'

  const router = useRouter()
  const loading = ref(false)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const clone = (connector: ViewConnectorsRecord) => {
    const values = connectorFormValues(connector.id)
    if (!values) return
    const taken = new Set(connectors.value.map((row) => row.name))
    let name = `${connector.name}-copy`
    for (let n = 2; taken.has(name); n += 1) name = `${connector.name}-copy-${n}`
    const id = saveConnector(null, { ...values, name, active: false })
    toast.success(`${findConnector(id)?.name} was created from ${connector.name}.`, {
      closable: true
    })
  }

  const onRowAction = (
    _event: Event,
    { value, connector }: { value: unknown; connector: ViewConnectorsRecord }
  ) => {
    if (value === 'edit') router.push(`/app/connectors/${connector.id}`)
    if (value === 'duplicate') clone(connector)
  }

  const onDelete = (_event: Event, connector: ViewConnectorsRecord) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      removeConnector(connector.id)
      deleting.value = false
      toast.success(`${connector.name} was deleted.`, { closable: true })
    }, 600)
  }
</script>

<template>
  <ViewConnectors
    :connectors="connectors"
    :loading="loading"
    :deleting="deleting"
    @create="router.push('/app/connectors/new')"
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
