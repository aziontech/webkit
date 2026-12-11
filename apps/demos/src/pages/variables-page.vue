<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import { sampleVariables } from '../blocks/edit-variables.sample'
  import EditVariables, {
    type VariablesSavePayload,
    type VariablesVariable
  } from '../blocks/edit-variables.vue'
  import { account } from '../lib/navigation'

  const variables = ref<VariablesVariable[]>(sampleVariables.map((item) => ({ ...item })))
  const loading = ref(false)
  const saving = ref(false)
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

  const edited = () => ({
    lastEditor: account.name,
    lastEditorAvatar: account.src,
    lastModified: new Date().toISOString()
  })

  const onSave = (_event: Event, { variable, values }: VariablesSavePayload) => {
    saving.value = true
    setTimeout(() => {
      if (variable) {
        const [draft] = values
        variables.value = variables.value.map((item) =>
          item.id === variable.id
            ? { ...item, ...edited(), key: draft.key, value: draft.value ?? item.value }
            : item
        )
      } else {
        variables.value = [
          ...values.map((draft, index): VariablesVariable => ({
            id: `v-${Date.now()}-${index}`,
            key: draft.key,
            value: draft.value ?? '',
            secret: draft.secret,
            ...edited()
          })),
          ...variables.value
        ]
      }
      saving.value = false
    }, 700)
  }

  const onClone = (_event: Event, variable: VariablesVariable) => {
    const copy: VariablesVariable = {
      ...variable,
      ...edited(),
      id: `v-${Date.now()}`,
      key: `${variable.key}_COPY`
    }
    variables.value = [copy, ...variables.value]
    toast.success(`${copy.key} created from ${variable.key}.`, { closable: true })
  }

  const onDelete = (_event: Event, variable: VariablesVariable) => {
    deleting.value = true
    setTimeout(() => {
      variables.value = variables.value.filter((item) => item.id !== variable.id)
      deleting.value = false
    }, 600)
  }
</script>

<template>
  <EditVariables
    :variables="variables"
    :loading="loading"
    :saving="saving"
    :deleting="deleting"
    @refresh="refresh"
    @retry="refresh"
    @save="onSave"
    @clone="onClone"
    @delete="onDelete"
  />
</template>
