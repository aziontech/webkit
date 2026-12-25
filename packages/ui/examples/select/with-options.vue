<script setup>
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const value = ref('us-east-1')
  const options = [
    { value: 'us-east-1', label: 'US East', group: 'Americas' },
    { value: 'us-west-1', label: 'US West', group: 'Americas' },
    { value: 'sa-east-1', label: 'South America', group: 'Americas' },
    { value: 'eu-west-1', label: 'Europe West', group: 'Europe' },
    { value: 'eu-central-1', label: 'Europe Central', group: 'Europe', disabled: true }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-xs)">
    <Select
      v-model="value"
      :options="options"
      placeholder="Select a region"
      aria-label="Region"
    >
      <Select.Trigger />
      <Select.Content />
    </Select>
  </div>
</template>
