<script setup>
  import Field from '@aziontech/ui/field'
  import MultiSelect from '@aziontech/ui/multi-select'
  import { ref } from 'vue'

  const regions = [
    { value: 'us-east', label: 'US East' },
    { value: 'us-west', label: 'US West' },
    { value: 'ca-central', label: 'Canada Central' },
    { value: 'sa-east', label: 'South America East' },
    { value: 'eu-central', label: 'EU Central' },
    { value: 'eu-west', label: 'EU West' },
    { value: 'eu-north', label: 'EU North' },
    { value: 'ap-south', label: 'Asia Pacific South' }
  ]
  const served = ref(['us-east', 'us-west', 'eu-central', 'eu-west', 'ap-south'])
</script>

<template>
  <div class="w-full max-w-80">
    <Field>
      <Field.Label>Served regions</Field.Label>
      <MultiSelect
        v-model="served"
        variant="chips"
        :chip-limit="3"
        :options="regions"
        placeholder="Select regions"
      >
        <MultiSelect.Trigger />
        <MultiSelect.Content />
      </MultiSelect>
      <Field.Description>Stays on one line and folds the rest into a count.</Field.Description>
    </Field>
  </div>
</template>
