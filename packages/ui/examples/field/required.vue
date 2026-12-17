<script setup>
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const name = ref('')
</script>

<template>
  <Field
    required
    class="max-w-(--container-xs)"
  >
    <Field.Label hint="The name appears in the console and in the application's default domain.">
      Application name
    </Field.Label>
    <Input
      v-model="name"
      placeholder="my-application"
    />
    <Field.Description>Lowercase letters, numbers and hyphens.</Field.Description>
  </Field>
</template>
