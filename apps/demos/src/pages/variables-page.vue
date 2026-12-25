<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'

  import { sampleNow } from '../blocks/edit-variables.sample'
  import EditVariables, {
    type VariablesSavePayload,
    type VariablesVariable
  } from '../blocks/edit-variables.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest, useMockSave } from '../lib/mock-request'
  import { cloneVariable, deleteVariable, saveVariables, variables } from '../lib/variables'

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const { loading: saving, run: runSave } = useMockSave(600)
  const { loading: deleting, run: runDelete } = useMockSave(600)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The variables could not load. The server did not answer.'
      : ''
  )
  const rows = computed(() => (state.value ? [] : variables.value))

  const onSave = (_event: Event, payload: VariablesSavePayload) => {
    runSave(() => {
      saveVariables(payload)
      if (state.value) clear()
    })
  }

  const onClone = (_event: Event, variable: VariablesVariable) => {
    toast.success(`${cloneVariable(variable)} was created from ${variable.key}.`, {
      closable: true
    })
  }

  const onDelete = (_event: Event, variable: VariablesVariable) => {
    runDelete(() => deleteVariable(variable.id))
  }
</script>

<template>
  <EditVariables
    :variables="rows"
    :now="sampleNow"
    :loading="loading"
    :error="error"
    :saving="saving"
    :deleting="deleting"
    @refresh="refresh()"
    @retry="refresh(clear)"
    @save="onSave"
    @clone="onClone"
    @delete="onDelete"
  />
</template>
