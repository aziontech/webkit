<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { useRouter } from 'vue-router'

  import TableView, {
    type TableViewLabels,
    type TableViewNoun,
    type TableViewResource
  } from '../blocks/view-table.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { deleteResource, resources } from '../lib/store'

  const NOUN: TableViewNoun = { singular: 'workload', plural: 'workloads' }
  const LABELS: TableViewLabels = {
    loadError: 'The workloads could not load.',
    emptyDescription: () => 'Create a workload to start serving traffic on your domains.'
  }

  const router = useRouter()
  const { loading, run: refreshRun } = useMockRequest(700)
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
  }

  const onDelete = (_event: Event, resource: TableViewResource) => {
    deleteResource(resource.id)
    toast.success(`${resource.name} deleted.`, { closable: true })
  }
</script>

<template>
  <TableView
    :resources="resources"
    title="Workloads"
    description="The workloads that serve your domains, and where each one stands."
    :noun="NOUN"
    base-path="/console/resources"
    :loading="loading"
    :labels="LABELS"
    @create="onCreate"
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
