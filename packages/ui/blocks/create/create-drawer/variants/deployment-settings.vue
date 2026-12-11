<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import DeploymentSettingsDrawer, {
    type DeploymentSettingsValues
  } from '../parts/deployment-settings-drawer.vue'

  const open = ref(false)
  const loading = ref(false)

  const onSubmit = (_event: Event, values: DeploymentSettingsValues) => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
      open.value = false
      toast.success(`${values.name} created.`)
    }, 500)
  }
</script>

<template>
  <DeploymentSettingsDrawer
    v-model:open="open"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
