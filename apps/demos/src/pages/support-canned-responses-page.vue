<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'

  import { samplePlaceholders } from '../blocks/settings-canned-responses.sample'
  import SettingsCannedResponses, {
    type CannedResponsesResponse,
    type CannedResponsesValues
  } from '../blocks/settings-canned-responses.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import {
    createResponse,
    duplicateResponse,
    removeResponse,
    responses,
    SUPPORT_NOW,
    updateResponse
  } from '../lib/support'

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refreshRun } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const blank = computed(() => ['loading', 'empty', 'error'].includes(state.value))
  const shownResponses = computed(() => (blank.value ? [] : responses.value))
  const saving = ref(false)
  const editorOpen = ref(false)
  const editingKey = ref<string | null>(null)
  const refresh = () => refreshRun(clear)

  const save = (apply: () => string) => {
    saving.value = true
    setTimeout(() => {
      const message = apply()
      saving.value = false
      if (state.value) clear()
      toast.success(message, { closable: true })
    }, 500)
  }

  const onCreate = (_event: Event, values: CannedResponsesValues) =>
    save(() => `${createResponse(values).title} created.`)

  const onUpdate = (
    _event: Event,
    response: CannedResponsesResponse,
    values: CannedResponsesValues
  ) =>
    save(() => {
      updateResponse(response.id, values)
      return `${values.title} saved.`
    })

  const onDuplicate = (_event: Event, response: CannedResponsesResponse) => {
    const copy = duplicateResponse(response.id)
    if (copy) toast.success(`${copy.title} created.`, { closable: true })
  }

  const onRemove = (_event: Event, response: CannedResponsesResponse) => {
    removeResponse(response.id)
    toast.success(`${response.title} deleted.`, { closable: true })
  }
</script>

<template>
  <SettingsCannedResponses
    v-model:editor-open="editorOpen"
    v-model:editing-key="editingKey"
    :responses="shownResponses"
    :placeholders="samplePlaceholders"
    :now="SUPPORT_NOW"
    :loading="loading"
    :error="error"
    :saving="saving"
    @create="onCreate"
    @update="onUpdate"
    @duplicate="onDuplicate"
    @remove="onRemove"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
