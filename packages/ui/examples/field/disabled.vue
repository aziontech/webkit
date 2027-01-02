<script setup>
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const region = ref('us-east-1')
</script>

<template>
  <Field
    disabled
    class="max-w-(--container-xs)"
  >
    <Field.Label>Region</Field.Label>
    <Input v-model="region" />
    <Field.Description
      >The region cannot change after the application is created.</Field.Description
    >
  </Field>
</template>
