<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import TableView, { type TableViewLabels, type TableViewResource } from '../blocks/table-view.vue'
  import { deleteResource, resources } from '../lib/store'

  const LABELS: TableViewLabels = {
    title: 'Workloads',
    description: 'The workloads that serve your domains, and where each one stands.',
    createResource: 'Create workload',
    filterResources: 'Filter workloads',
    loadError: 'The workloads could not load.',
    resourceDestination: 'Workloads',
    resourceNoun: 'workload',
    emptyTitle: 'No workloads yet',
    emptyDescription: 'Create a workload to start serving traffic on your domains.',
    noMatchTitle: 'No matching workloads',
    noMatchDescription: 'No workload matches these filters.',
    deleteTitle: 'Delete workload',
    deleteConfirm: 'Delete workload',
    deleteConsequence: 'The selected workload will be deleted, along with its domains and settings.'
  }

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

  const onRowAction = (
    _event: Event,
    { value, resource }: { value: unknown; resource: TableViewResource }
  ) => {
    if (value === 'view') router.push(`/app/resources/${resource.id}`)
    if (value === 'deploy') router.push(`/app/resources/${resource.id}/deploy`)
  }

  const onDelete = (_event: Event, resource: TableViewResource) => {
    deleteResource(resource.id)
    toast.success(`${resource.name} was deleted.`, { closable: true })
  }
</script>

<template>
  <TableView
    :resources="resources"
    :loading="loading"
    :labels="LABELS"
    @create="router.push('/app/domains/create')"
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
