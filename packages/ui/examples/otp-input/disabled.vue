<script setup>
  import Field from '@aziontech/ui/field'
  import OtpInput from '@aziontech/ui/otp-input'
  import { ref } from 'vue'

  const code = ref('482913')
</script>

<template>
  <Field
    disabled
    class="w-full max-w-(--container-xs)"
  >
    <Field.Label>Authentication code</Field.Label>
    <OtpInput v-model="code" />
    <Field.Description>Checking the code.</Field.Description>
  </Field>
</template>
