<script setup>
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const accepted = ref(false)
</script>

<template>
  <Field
    orientation="horizontal"
    invalid
    class="max-w-(--container-xs)"
  >
    <Checkbox
      v-model="accepted"
      name="terms"
    />
    <Field.Content>
      <Field.Label>I accept the terms of service</Field.Label>
      <Field.Error>Accept the terms to continue.</Field.Error>
    </Field.Content>
  </Field>
</template>
