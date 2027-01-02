<script setup>
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const value = ref('')
  const options = [
    { value: 'us-east-1', label: 'US East (us-east-1)' },
    { value: 'us-west-2', label: 'US West (us-west-2)' },
    { value: 'sa-east-1', label: 'South America (sa-east-1)' },
    { value: 'eu-central-1', label: 'Europe Central (eu-central-1)' }
  ]
</script>

<template>
  <Field
    disabled
    class="w-full max-w-(--container-xs)"
  >
    <Field.Label>Region</Field.Label>
    <Select
      v-model="value"
      disabled
      placeholder="Select a region"
    >
      <Select.Trigger />
      <Select.Content>
        <Select.Item
          v-for="o in options"
          :key="o.value"
          :value="o.value"
          >{{ o.label }}</Select.Item
        >
      </Select.Content>
    </Select>
  </Field>
</template>
