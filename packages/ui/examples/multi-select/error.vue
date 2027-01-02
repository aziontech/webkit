<script setup>
  import MultiSelect from '@aziontech/ui/multi-select'
  import { ref } from 'vue'

  const value = ref([])
  const loading = ref(false)
  const error = ref('Could not load the domains.')
  const onRetry = () => {
    error.value = ''
    loading.value = true
  }
</script>

<template>
  <div class="w-full max-w-80">
    <MultiSelect
      v-model="value"
      :options="[]"
      placeholder="Select domains"
      aria-label="Domains"
    >
      <MultiSelect.Trigger />
      <MultiSelect.Content
        :loading="loading"
        :error="error"
        @retry="onRetry"
      />
    </MultiSelect>
  </div>
</template>
