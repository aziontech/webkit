<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const region = ref('us-east-1')
  const options = [{ value: 'us-east-1' }, { value: 'us-west-2' }, { value: 'eu-west-1' }]
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label>Region</Field.Label>
    <Combobox
      v-model="region"
      :options="options"
      readonly
    />
    <Field.Description>The region is set when the workload is created.</Field.Description>
  </Field>
</template>
