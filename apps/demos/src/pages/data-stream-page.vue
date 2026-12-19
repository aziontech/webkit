<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import DataStreamPage from '../blocks/edit-resource-data-stream-page.vue'

  const saving = ref(false)

  const onSubmit = () => {
    saving.value = true
    setTimeout(() => {
      saving.value = false
      toast.success('The stream settings were saved.', { closable: true })
    }, 700)
  }
</script>

<template>
  <DataStreamPage
    :loading="saving"
    @submit="onSubmit"
  />
</template>
