<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { nextTick, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import TableView, { type TableViewResource } from '../blocks/table-view.vue'
  import { focusLink } from '../lib/pages'
  import { cloneResource, deleteResource, resources } from '../lib/store'

  const router = useRouter()
  const loading = ref(false)
  const deleting = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onRowAction = (
    _event: Event,
    { value, resource }: { value: unknown; resource: TableViewResource }
  ) => {
    if (value === 'view') router.push(`/app/resources/${resource.id}`)
    if (value === 'deploy') router.push(`/app/resources/${resource.id}/deploy`)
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
      toast.success(`${resource.name} was deleted.`, { id: 'delete-resource-result' })
      await nextTick()
      focusLink(next ? `/resources/${next.id}` : '')
    }, 600)
  }
</script>

<template>
  <TableView
    :resources="resources"
    :loading="loading"
    :deleting="deleting"
    @create="router.push('/app/resources/new')"
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
