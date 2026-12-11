<script setup lang="ts">
  import { ref } from 'vue'

  import EditVariables from '../blocks/edit-variables.vue'

  const loading = ref(false)
  const saving = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onRefresh = () => {
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onSave = () => {
    saving.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      saving.value = false
    }, 600)
  }
</script>

<template>
  <EditVariables
    :loading="loading"
    :saving="saving"
    @refresh="onRefresh"
    @save="onSave"
  />
</template>
