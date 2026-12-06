<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import type { FunctionInstanceRecord } from '../lib/function-instance'
  import FunctionInstanceDrawer from '../parts/function-instance-drawer.vue'
  import { sampleFunctionInstances, sampleFunctions } from '../sample'

  const instances = ref<FunctionInstanceRecord[]>([...sampleFunctionInstances])
  const open = ref(false)
  const saving = ref(false)

  const onSubmit = (_event: Event, submitted: FunctionInstanceRecord) => {
    saving.value = true
    setTimeout(() => {
      const record = { ...submitted, id: submitted.id || `instance-${instances.value.length + 1}` }
      instances.value = submitted.id
        ? instances.value.map((item) => (item.id === record.id ? record : item))
        : [...instances.value, record]
      saving.value = false
      open.value = false
      toast.success(`${record.name} ${submitted.id ? 'saved' : 'added'}.`)
    }, 600)
  }

  const deleting = ref<FunctionInstanceRecord | null>(null)
  const confirmOpen = ref(false)
  const onDelete = (_event: Event, record: FunctionInstanceRecord) => {
    deleting.value = record
    confirmOpen.value = true
  }
  const confirmDelete = () => {
    const record = deleting.value
    if (!record) return
    instances.value = instances.value.filter((item) => item.id !== record.id)
    confirmOpen.value = false
    toast.success(`${record.name} deleted.`)
  }
</script>

<template>
  <FunctionInstanceDrawer
    v-model:open="open"
    :instances="instances"
    :functions="sampleFunctions"
    :saving="saving"
    @submit="onSubmit"
    @delete="onDelete"
  />
  <ConfirmDialog
    v-model:open="confirmOpen"
    title="Delete function instance"
    :description="`${deleting?.name ?? ''} stops running on this resource. The function itself is kept.`"
    variant="danger"
    confirm-label="Delete function instance"
    cancel-label="Cancel"
    @confirm="confirmDelete"
  />
</template>
