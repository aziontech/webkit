<script setup>
  import Field from '@aziontech/ui/field'
  import OtpInput from '@aziontech/ui/otp-input'
  import { ref } from 'vue'

  const code = ref('')
</script>

<template>
  <Field
    invalid
    class="w-full max-w-(--container-xs)"
  >
    <Field.Label>Authentication code</Field.Label>
    <OtpInput v-model="code" />
    <Field.Error>That code is not valid. Enter the current code from your app.</Field.Error>
  </Field>
</template>
