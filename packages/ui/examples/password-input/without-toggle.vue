<script setup>
  import Field from '@aziontech/ui/field'
  import PasswordInput from '@aziontech/ui/password-input'
  import { ref } from 'vue'

  const code = ref('')
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Recovery code</Field.Label>
    <PasswordInput
      v-model="code"
      :toggleable="false"
      autocomplete="off"
    />
    <Field.Description>Shown once when you set up two-factor authentication.</Field.Description>
  </Field>
</template>
