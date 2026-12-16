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
    { value: 'me-central', label: 'Middle East Central' },
    { value: 'ap-south', label: 'Asia Pacific South' },
    { value: 'ap-northeast', label: 'Asia Pacific Northeast' },
    { value: 'ap-southeast', label: 'Asia Pacific Southeast' },
    { value: 'af-south', label: 'Africa South' }
  ]
  const allRegions = regions.map((region) => region.value)
  const served = ref(allRegions.slice(0, 8))
  const cached = ref(allRegions.slice(0, 11))
</script>

<template>
  <div class="flex w-full max-w-(--container-lg) flex-col gap-(--spacing-lg)">
    <Field>
      <Field.Label>Served regions</Field.Label>
      <MultiSelect
        v-model="served"
        variant="chips"
        :chip-limit="8"
        :options="regions"
        placeholder="Select regions"
      >
        <MultiSelect.Trigger />
        <MultiSelect.Content />
      </MultiSelect>
      <Field.Description>Stays on one line and folds the rest into a count.</Field.Description>
    </Field>
    <Field>
      <Field.Label>Cached regions</Field.Label>
      <MultiSelect
        v-model="cached"
        variant="chips"
        :options="regions"
        placeholder="Select regions"
      >
        <MultiSelect.Trigger />
        <MultiSelect.Content />
      </MultiSelect>
      <Field.Description>Shows every region and scrolls inside the field.</Field.Description>
    </Field>
  </div>
</template>
