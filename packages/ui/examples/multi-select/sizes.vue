<script setup>
  import Field from '@aziontech/ui/field'
  import MultiSelectContent from '@aziontech/ui/multi-select-content'
  import MultiSelectItem from '@aziontech/ui/multi-select-item'
  import MultiSelectRoot from '@aziontech/ui/multi-select-root'
  import MultiSelectTrigger from '@aziontech/ui/multi-select-trigger'
  import { ref } from 'vue'

  const regions = ref([])
  const options = [
    { value: 'us-east-1', label: 'us-east-1' },
    { value: 'sa-east-1', label: 'sa-east-1' }
  ]
  const sizes = [
    { size: 'small', label: 'Regions, small' },
    { size: 'medium', label: 'Regions, medium' },
    { size: 'large', label: 'Regions, large' }
  ]
</script>

<template>
  <div class="flex w-full max-w-70 flex-col gap-(--spacing-md)">
    <Field
      v-for="item in sizes"
      :key="item.size"
    >
      <Field.Label>{{ item.label }}</Field.Label>
      <MultiSelectRoot
        v-model="regions"
        :size="item.size"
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
  </div>
</template>
