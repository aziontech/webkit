<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const region = ref('')
  const options = [{ value: 'us-east-1' }, { value: 'us-west-2' }, { value: 'eu-west-1' }]
</script>

<template>
  <Field
    class="max-w-(--container-xs)"
    invalid
  >
    <Field.Label>Region</Field.Label>
    <Combobox
      v-model="region"
      :options="options"
      placeholder="Select a region"
    />
    <Field.Error>Choose a region.</Field.Error>
  </Field>
</template>
