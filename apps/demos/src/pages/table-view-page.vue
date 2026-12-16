<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { nextTick, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import TableView, { type TableViewResource } from '../blocks/view-table.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { focusLink } from '../lib/pages'
  import { cloneResource, deleteResource, resources } from '../lib/store'

  const router = useRouter()
  const { loading, run: refreshRun } = useMockRequest(700)
  const deleting = ref(false)
  const refresh = () => refreshRun()

  const onCreate = (event: MouseEvent) => {
    event.preventDefault()
    router.push('/console/resources/new')
  }

  const onRowAction = (
    _event: Event,
    { value, resource }: { value: unknown; resource: TableViewResource }
  ) => {
    if (value === 'view') router.push(`/console/resources/${resource.id}`)
    if (value === 'deploy') router.push(`/console/resources/${resource.id}/deploy`)
    if (value === 'duplicate') {
      const copy = cloneResource(resource.id)
      if (copy) toast.success(`${copy.name} was created from ${resource.name}.`, { closable: true })
    }
  }

  const onDelete = (_event: Event, resource: TableViewResource) => {
    deleting.value = true
    setTimeout(async () => {
      const index = resources.value.findIndex((item) => item.id === resource.id)
      deleteResource(resource.id)
      const next = resources.value[index] ?? resources.value[index - 1]
      deleting.value = false
      toast.success(`${resource.name} deleted.`, { id: 'delete-resource-result' })
      await nextTick()
      focusLink(next ? `/console/resources/${next.id}` : '')
    }, 600)
  }
</script>

<template>
  <TableView
    :resources="resources"
    base-path="/console/resources"
    docs-href="https://example.com/docs/resources"
    :loading="loading"
    :deleting="deleting"
    @create="onCreate"
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
