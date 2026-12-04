<script setup>
  import Field from '@aziontech/ui/field'
  import MultiSelectContent from '@aziontech/ui/multi-select-content'
  import MultiSelectItem from '@aziontech/ui/multi-select-item'
  import MultiSelectRoot from '@aziontech/ui/multi-select-root'
  import MultiSelectTrigger from '@aziontech/ui/multi-select-trigger'
  import { ref } from 'vue'

  const regions = ref(['us-east-1'])
  const options = [
    { value: 'us-east-1', label: 'US East (us-east-1)' },
    { value: 'us-west-2', label: 'US West (us-west-2)' },
    { value: 'sa-east-1', label: 'South America (sa-east-1)' },
    { value: 'eu-central-1', label: 'Europe Central (eu-central-1)' }
  ]
</script>

<template>
  <Field class="w-full max-w-70">
    <Field.Label>Regions</Field.Label>
    <MultiSelectRoot
      v-model="regions"
      placeholder="Select regions"
    >
      <MultiSelectTrigger />
      <MultiSelectContent>
        <MultiSelectItem
          v-for="option in options"
          :key="option.value"
          :value="option.value"
          >{{ option.label }}</MultiSelectItem
        >
      </MultiSelectContent>
    </MultiSelectRoot>
  </Field>
</template>
