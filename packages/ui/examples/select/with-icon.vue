<script setup>
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const value = ref('')
  const origins = [
    { value: 'web-server', label: 'Web server', icon: 'az az-server' },
    { value: 'object-storage', label: 'Object Storage', icon: 'az az-object-storage' },
    { value: 'load-balancer', label: 'Load Balancer', icon: 'az az-load-balancer' }
  ]
</script>

<template>
  <Field class="w-full max-w-70">
    <Field.Label>Origin type</Field.Label>
    <Select
      v-model="value"
      placeholder="Select an origin type"
    >
      <Select.Trigger />
      <Select.Content>
        <Select.Item
          v-for="origin in origins"
          :key="origin.value"
          :value="origin.value"
          :icon="origin.icon"
          >{{ origin.label }}</Select.Item
        >
      </Select.Content>
    </Select>
  </Field>
</template>
