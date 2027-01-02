<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import AddRecordDrawer, { type AddRecordValues } from '../parts/add-record-drawer.vue'
  import { sampleZone } from '../sample'

  const open = ref(false)
  const loading = ref(false)

  const onSubmit = (_event: Event, values: AddRecordValues) => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
      open.value = false
      toast.success(`${values.type} record ${values.name} added.`)
    }, 800)
  }
</script>

<template>
  <AddRecordDrawer
    :zone="sampleZone"
    v-model:open="open"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
