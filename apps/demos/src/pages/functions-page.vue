<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'

  import { sampleService } from '../blocks/edit-function.sample'
  import EditFunction, {
    type FunctionEditorService,
    type FunctionEditorValues
  } from '../blocks/edit-function.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )

  const service = ref<FunctionEditorService>({ ...sampleService })
  const saving = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = (_event: Event, values: FunctionEditorValues) => {
    saving.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      service.value = { ...values }
      saving.value = false
      toast.success(`${values.name} saved.`, { closable: true })
    }, 700)
  }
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
