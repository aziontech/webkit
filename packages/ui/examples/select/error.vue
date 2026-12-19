<script setup>
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const value = ref('')
  const loading = ref(false)
  const error = ref('Could not load the domains.')
  const onRetry = () => {
    error.value = ''
    loading.value = true
  }
</script>

<template>
  <div class="w-full max-w-80">
    <Select
      v-model="value"
      :options="[]"
      placeholder="Select a domain"
      aria-label="Domain"
    >
      <Select.Trigger />
      <Select.Content
        :loading="loading"
        :error="error"
        @retry="onRetry"
      />
    </Select>
  </div>
</template>
