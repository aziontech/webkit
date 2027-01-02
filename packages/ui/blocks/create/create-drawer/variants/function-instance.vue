<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import { DRAWER_COPY } from '../lib/drawer-copy'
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
      toast.success(submitted.id ? DRAWER_COPY.saved(record.name) : DRAWER_COPY.added(record.name))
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
    toast.success(DRAWER_COPY.deleted(record.name))
  }
</script>

<template>
  <FunctionInstanceDrawer
    v-model:open="open"
    data-block="create/create-drawer"
    :instances="instances"
    :functions="sampleFunctions"
    :saving="saving"
    @submit="onSubmit"
    @delete="onDelete"
  />
  <ConfirmDialog
    v-model:open="confirmOpen"
    data-block="create/create-drawer"
    :title="DRAWER_COPY.deleteFunctionInstance"
    :description="DRAWER_COPY.deleteInstanceConsequence(deleting?.name ?? '')"
    variant="danger"
    :confirm-label="DRAWER_COPY.deleteFunctionInstance"
    :cancel-label="DRAWER_COPY.cancel"
    @confirm="confirmDelete"
  />
</template>
