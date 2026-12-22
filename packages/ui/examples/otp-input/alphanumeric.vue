<script setup>
  import Field from '@aziontech/ui/field'
  import OtpInput from '@aziontech/ui/otp-input'
  import { ref } from 'vue'

  const recovery = ref('')
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Recovery code</Field.Label>
    <OtpInput
      v-model="recovery"
      mode="alphanumeric"
      :length="8"
      :group="4"
    />
    <Field.Description
      >One of the 8-character codes you saved when you set up MFA.</Field.Description
    >
  </Field>
</template>
