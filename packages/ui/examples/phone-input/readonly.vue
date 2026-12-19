<script setup>
  import Field from '@aziontech/ui/field'
  import PhoneInput from '@aziontech/ui/phone-input'
  import { ref } from 'vue'

  const digits = ref('4155550100')
  const country = ref('US')
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label>Phone</Field.Label>
    <PhoneInput
      v-model="digits"
      v-model:country="country"
      name="phone"
      readonly
    />
    <Field.Description>Verified by the account owner. Ask them to change it.</Field.Description>
  </Field>
</template>
