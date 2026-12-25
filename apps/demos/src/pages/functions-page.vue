<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'

  import EditFunction, {
    type FunctionEditorService,
    type FunctionEditorValues
  } from '../blocks/edit-function.vue'
  import { useDemoState } from '../lib/demo-state'
  import { functions, saveFunction } from '../lib/functions'
  import { useMockRequest, useMockSave } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )

  const record = functions.value[0]
  const service = computed<FunctionEditorService>(() => {
    const { name, executionEnvironment, active, code, defaultArgs } = record
    return { name, executionEnvironment, active, code, defaultArgs }
  })
  const { loading: saving, run: runSave } = useMockSave(700)

  const onSubmit = (_event: Event, values: FunctionEditorValues) =>
    runSave(() => {
      saveFunction(record.name, values)
      toast.success(`${values.name} saved.`, { closable: true })
    })
</script>

<template>
  <EditFunction
    :service="service"
    :loading="loading"
    :error="error"
    :saving="saving"
    :notify="false"
    @retry="refresh(clear)"
    @submit="onSubmit"
  />
</template>
