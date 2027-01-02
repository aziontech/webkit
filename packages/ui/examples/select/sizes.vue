<script setup>
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const region = ref('')
  const regions = [
    { value: 'us-east-1', label: 'us-east-1' },
    { value: 'sa-east-1', label: 'sa-east-1' }
  ]
  const sizes = [
    { size: 'small', label: 'Region, small' },
    { size: 'medium', label: 'Region, medium' },
    { size: 'large', label: 'Region, large' }
  ]
</script>

<template>
  <div class="flex w-full max-w-70 flex-col gap-(--spacing-md)">
    <Field
      v-for="item in sizes"
      :key="item.size"
    >
      <Field.Label>{{ item.label }}</Field.Label>
      <Select
        v-model="region"
        :size="item.size"
        placeholder="Select a region"
      >
        <Select.Trigger />
        <Select.Content>
          <Select.Item
            v-for="option in regions"
            :key="option.value"
            :value="option.value"
            >{{ option.label }}</Select.Item
          >
        </Select.Content>
      </Select>
    </Field>
  </div>
</template>
