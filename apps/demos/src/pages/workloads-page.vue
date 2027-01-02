<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  import TableView, {
    type TableViewLabels,
    type TableViewNoun,
    type TableViewResource
  } from '../blocks/view-table.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf, metricsOf } from '../lib/observe'
  import { cloneResource, deleteResource, resources } from '../lib/store'

  const NOUN: TableViewNoun = { singular: 'workload', plural: 'workloads' }
  const LABELS: TableViewLabels = {
    loadError: 'The workloads could not load.',
    emptyDescription: () => 'Create a workload to start serving traffic on your domains.'
  }

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const rows = computed(() => (state.value ? [] : resources.value))
  const workloadPath = (resource: TableViewResource) => `/console/workloads/${resource.id}`

  const onCreate = (event: MouseEvent) => {
    event.preventDefault()
    router.push('/console/resources/new')
  }

  const onRowAction = (
    _event: Event,
    { value, resource }: { value: unknown; resource: TableViewResource }
  ) => {
    if (value === 'view') router.push(workloadPath(resource))
    if (value === 'deploy') router.push(`${workloadPath(resource)}/deploy`)
    if (value === 'duplicate') {
      const copy = cloneResource(resource.id)
      if (copy) toast.success(`${copy.name} was created from ${resource.name}.`, { closable: true })
    }
  }

  const onDelete = (_event: Event, resource: TableViewResource) => {
    deleteResource(resource.id)
    toast.success(`${resource.name} deleted.`, { closable: true })
  }
</script>

<template>
  <TableView
    :resources="rows"
    title="Workloads"
    description="The workloads that serve your domains, and where each one stands."
    :noun="NOUN"
    base-path="/console/workloads"
    :href-for="workloadPath"
    :logs-href="(row) => eventsOf('workload', row.name)"
    :metrics-href="(row) => metricsOf('workload', row.name)"
    :loading="loading"
    :error="error"
    :labels="LABELS"
    @create="onCreate"
    @refresh="refresh()"
    @retry="refresh(clear)"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
