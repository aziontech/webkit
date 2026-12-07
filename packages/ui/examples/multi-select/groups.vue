<script setup>
  import Field from '@aziontech/ui/field'
  import MultiSelectContent from '@aziontech/ui/multi-select-content'
  import MultiSelectGroup from '@aziontech/ui/multi-select-group'
  import MultiSelectItem from '@aziontech/ui/multi-select-item'
  import MultiSelectRoot from '@aziontech/ui/multi-select-root'
  import MultiSelectTrigger from '@aziontech/ui/multi-select-trigger'
  import { ref } from 'vue'

  const value = ref([])
  const groups = [
    {
      label: 'Americas',
      options: [
        { value: 'us-east-1', label: 'US East (us-east-1)' },
        { value: 'sa-east-1', label: 'South America (sa-east-1)' }
      ]
    },
    {
      label: 'Europe',
      options: [
        { value: 'eu-central-1', label: 'Europe Central (eu-central-1)' },
        { value: 'eu-west-1', label: 'Europe West (eu-west-1)' }
      ]
    }
  ]
</script>

<template>
  <Field class="w-full max-w-70">
    <Field.Label>Regions</Field.Label>
    <MultiSelectRoot
      v-model="value"
      placeholder="Select regions"
    >
      <MultiSelectTrigger />
      <MultiSelectContent>
        <MultiSelectGroup
          v-for="g in groups"
          :key="g.label"
          :label="g.label"
        >
          <MultiSelectItem
            v-for="o in g.options"
            :key="o.value"
            :value="o.value"
            >{{ o.label }}</MultiSelectItem
          >
        </MultiSelectGroup>
      </MultiSelectContent>
    </MultiSelectRoot>
  </Field>
</template>
