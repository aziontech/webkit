<script setup>
  import MultiSelect from '@aziontech/ui/multi-select'
  import { ref } from 'vue'

  const value = ref(['us-east-1', 'eu-west-1'])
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
    <MultiSelect
      v-model="value"
      :options="options"
      placeholder="Select regions"
      aria-label="Regions"
    >
      <MultiSelect.Trigger />
      <MultiSelect.Content />
    </MultiSelect>
  </div>
</template>
