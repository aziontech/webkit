<script setup>
  import Field from '@aziontech/ui/field'
  import PhoneInput from '@aziontech/ui/phone-input'
  import { ref } from 'vue'

  const digits = ref('415555')
  const country = ref('US')
</script>

<template>
  <Field
    invalid
    class="max-w-(--container-xs)"
  >
    <Field.Label>Phone</Field.Label>
    <PhoneInput
      v-model="digits"
      v-model:country="country"
      name="phone"
    />
    <Field.Error>Enter the full number, with 10 digits for the United States.</Field.Error>
  </Field>
</template>
