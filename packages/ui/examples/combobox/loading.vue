<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const region = ref('')
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label>Region</Field.Label>
    <Combobox
      v-model="region"
      :options="[]"
      loading
    />
  </Field>
</template>
