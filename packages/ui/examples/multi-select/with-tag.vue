<script setup>
  import Field from '@aziontech/ui/field'
  import MultiSelect from '@aziontech/ui/multi-select'
  import Tag from '@aziontech/ui/tag'
  import { ref } from 'vue'

  const value = ref([])
  const regions = [
    { value: 'us-east-1', label: 'US East (us-east-1)', tag: 'Recommended' },
    { value: 'us-west-2', label: 'US West (us-west-2)' },
    { value: 'sa-east-1', label: 'South America (sa-east-1)' },
    { value: 'eu-central-1', label: 'Europe Central (eu-central-1)', tag: 'New' }
  ]
</script>

<template>
  <Field class="w-full max-w-70">
    <Field.Label>Regions</Field.Label>
    <MultiSelect
      v-model="value"
      placeholder="Select regions"
    >
      <MultiSelect.Trigger />
      <MultiSelect.Content>
        <MultiSelect.Item
          v-for="region in regions"
          :key="region.value"
          :value="region.value"
        >
          {{ region.label }}
          <template
            v-if="region.tag"
            #tag
          >
            <Tag
              :label="region.tag"
              severity="info"
              size="small"
            />
          </template>
        </MultiSelect.Item>
      </MultiSelect.Content>
    </MultiSelect>
  </Field>
</template>
