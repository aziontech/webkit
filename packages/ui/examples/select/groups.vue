<script setup>
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'
  import { ref } from 'vue'

  const value = ref('')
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
  <div class="w-[280px]">
    <Field>
      <Field.Label>Region</Field.Label>
      <Select
        v-model="value"
        placeholder="Select a region"
      >
        <Select.Trigger />
        <Select.Content>
          <Select.Group
            v-for="g in groups"
            :key="g.label"
            :label="g.label"
          >
            <Select.Item
              v-for="o in g.options"
              :key="o.value"
              :value="o.value"
              >{{ o.label }}</Select.Item
            >
          </Select.Group>
        </Select.Content>
      </Select>
    </Field>
  </div>
</template>
