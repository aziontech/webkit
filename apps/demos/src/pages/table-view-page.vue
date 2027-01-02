<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, nextTick, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import TableView, { type TableViewResource } from '../blocks/view-table.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf, metricsOf } from '../lib/observe'
  import { focusLink } from '../lib/pages'
  import { cloneResource, deleteResource, resources } from '../lib/store'

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const rows = computed(() =>
    ['loading', 'empty', 'error'].includes(state.value) ? [] : resources.value
  )
  const deleting = ref(false)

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
    :resources="rows"
    base-path="/console/resources"
    :logs-href="(row) => eventsOf('workload', row.name)"
    :metrics-href="(row) => metricsOf('workload', row.name)"
    docs-href="https://example.com/docs/resources"
    :loading="loading"
    :error="error"
    :deleting="deleting"
    @create="onCreate"
    @refresh="refresh()"
    @retry="refresh(clear)"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
