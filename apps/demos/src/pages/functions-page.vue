<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import { sampleFields, sampleService } from '../blocks/edit-function.sample'
  import EditFunction, {
    type FunctionEditorField,
    type FunctionEditorService,
    type FunctionEditorValues
  } from '../blocks/edit-function.vue'

  const service = ref<FunctionEditorService>({ ...sampleService })
  const fields = ref<FunctionEditorField[]>([...sampleFields])
  const saving = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = (_event: Event, values: FunctionEditorValues) => {
    saving.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      const { fields: savedFields, ...savedService } = values
      service.value = savedService
      fields.value = savedFields
      saving.value = false
      toast.success(`${values.name} was saved.`, { closable: true })
    }, 700)
  }
</script>

<template>
  <EditFunction
    :service="service"
    :fields="fields"
    :saving="saving"
    @submit="onSubmit"
  />
</template>
