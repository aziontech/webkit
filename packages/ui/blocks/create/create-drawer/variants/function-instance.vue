<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import FunctionInstanceDrawer from '../parts/function-instance-drawer.vue'
  import { type FunctionInstanceRecord, sampleFunctionInstances } from '../sample'

  const instances = ref<FunctionInstanceRecord[]>([...sampleFunctionInstances])
  const open = ref(false)
  const loading = ref(false)

  const onSubmit = (_event: Event, submitted: FunctionInstanceRecord) => {
    loading.value = true
    setTimeout(() => {
      const record = { ...submitted, id: submitted.id || `instance-${instances.value.length + 1}` }
      instances.value = submitted.id
        ? instances.value.map((item) => (item.id === record.id ? record : item))
        : [...instances.value, record]
      loading.value = false
      open.value = false
      toast.success(`${record.name} ${submitted.id ? 'saved' : 'added'}.`)
    }, 600)
  }
</script>

<template>
  <FunctionInstanceDrawer
    v-model:open="open"
    :instances="instances"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
