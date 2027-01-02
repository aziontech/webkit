<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const region = ref('us-east-1')
  const options = [{ value: 'us-east-1' }, { value: 'us-west-2' }, { value: 'eu-west-1' }]
</script>

<template>
  <Field
    class="max-w-(--container-xs)"
    disabled
  >
    <Field.Label>Region</Field.Label>
    <Combobox
      v-model="region"
      :options="options"
    />
  </Field>
</template>
