<script setup>
  import Field from '@aziontech/ui/field'
  import OtpInput from '@aziontech/ui/otp-input'
  import { ref } from 'vue'

  const code = ref('')
</script>

<template>
  <Field>
    <Field.Label>Verification code</Field.Label>
    <OtpInput
      v-model="code"
      :group="3"
    />
    <Field.Description>We sent a 6-digit code to the email on the account.</Field.Description>
  </Field>
</template>
