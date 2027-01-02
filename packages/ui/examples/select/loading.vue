<script setup>
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const value = ref('')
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
      <Select.Content loading />
    </Select>
  </div>
</template>
