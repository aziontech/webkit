<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'

  import { sampleNow, sampleVariables } from '../blocks/edit-variables.sample'
  import EditVariables, {
    type VariablesSavePayload,
    type VariablesVariable
  } from '../blocks/edit-variables.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { account } from '../lib/store'

  const variables = ref<VariablesVariable[]>([...sampleVariables])
  let nextId = sampleVariables.length

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const { loading: saving, run: runSave } = useMockRequest(600)
  const { loading: deleting, run: runDelete } = useMockRequest(600)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The variables could not load. The server did not answer.'
      : ''
  )
  const rows = computed(() => (state.value ? [] : variables.value))

  const newVariable = (key: string, value: string, secret: boolean): VariablesVariable => {
    nextId += 1
    return {
      id: `v-${String(nextId).padStart(3, '0')}`,
      key,
      value,
      secret,
      lastEditor: account.name,
      lastEditorAvatar: '',
      lastModified: sampleNow
    }
  }

  const applySave = ({ variable, values }: VariablesSavePayload) => {
    if (!variable) {
      const created = values.map(({ key, value, secret }) => newVariable(key, value ?? '', secret))
      variables.value = [...created, ...(state.value === 'empty' ? [] : variables.value)]
    } else {
      const [draft] = values
      variables.value = variables.value.map((row) =>
        row.id === variable.id && draft
          ? {
              ...row,
              key: draft.key,
              value: draft.value ?? row.value,
              secret: draft.secret,
              lastEditor: account.name,
              lastEditorAvatar: '',
              lastModified: sampleNow
            }
          : row
      )
    }
    if (state.value) clear()
  }

  const onSave = (_event: Event, payload: VariablesSavePayload) => {
    runSave(() => applySave(payload))
  }

  const onClone = (_event: Event, variable: VariablesVariable) => {
    const taken = new Set(variables.value.map((row) => row.key))
    let key = `${variable.key}_COPY`
    for (let n = 2; taken.has(key); n += 1) key = `${variable.key}_COPY_${n}`
    variables.value = [newVariable(key, variable.value, variable.secret), ...variables.value]
    toast.success(`${key} was created from ${variable.key}.`, { closable: true })
  }

  const onDelete = (_event: Event, variable: VariablesVariable) => {
    runDelete(() => {
      variables.value = variables.value.filter((row) => row.id !== variable.id)
    })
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
