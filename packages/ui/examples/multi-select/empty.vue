<script setup>
  import MultiSelect from '@aziontech/ui/multi-select'
  import { ref } from 'vue'

  const value = ref([])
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
        empty-title="No domains yet"
        empty-description="Add a domain to pick it here."
      />
    </MultiSelect>
  </div>
</template>
