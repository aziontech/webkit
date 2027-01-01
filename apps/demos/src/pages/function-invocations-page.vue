<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleFunction } from '../blocks/detail-invocations.sample'
  import DetailInvocations, { type InvocationsInvocation } from '../blocks/detail-invocations.vue'
  import FunctionNotFound from '../components/function-not-found.vue'
  import { useDemoState } from '../lib/demo-state'
  import { findFunction, invocationsOf, replayInvocation } from '../lib/functions'
  import { useMockRequest, useMockSave } from '../lib/mock-request'
  import { eventsOf, metricsOf } from '../lib/observe'

  const route = useRoute()
  const router = useRouter()
  const name = computed(() => String(route.params.name ?? ''))
  const record = computed(() => findFunction(name.value))
  const selected = ref('')
  const functionDetail = computed(() => ({ ...sampleFunction, id: name.value, name: name.value }))

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const invocations = computed(() =>
    state.value || !record.value ? [] : invocationsOf(record.value)
  )

  const { run: runReplay } = useMockSave(900)

  const onReplay = (_event: MouseEvent, invocation: InvocationsInvocation) => {
    const id = record.value?.id
    if (!id) return
    const progress = { id: 'invocation-replay' }
    toast.loading(`Replaying invocation ${invocation.id}…`, progress)
    runReplay(() => {
      selected.value = replayInvocation(id, invocation).id
      toast.success(`Invocation ${invocation.id} replayed.`, { ...progress, closable: true })
    })
  }

  const onInvocationAction = (_event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value === 'settings') router.push(`/console/functions/${name.value}/settings`)
  }
</script>

<template>
  <DetailInvocations
    v-if="record"
    v-model:invocation="selected"
    :function-detail="functionDetail"
    :invocations="invocations"
    :logs-href="eventsOf('function', name)"
    :metrics-href="metricsOf('function', name)"
    :loading="loading"
    :error="error"
    @retry="refresh(clear)"
    @replay="onReplay"
    @invocation-action="onInvocationAction"
  />
  <FunctionNotFound
    v-else
    :name="name"
  />
</template>
