<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import { sampleService } from '../blocks/edit-function.sample'
  import EditFunction, {
    type FunctionEditorService,
    type FunctionEditorValues
  } from '../blocks/edit-function.vue'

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
    :saving="saving"
    @submit="onSubmit"
  />
</template>
