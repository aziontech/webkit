<script setup>
  import Field from '@aziontech/ui/field'
  import PhoneInput from '@aziontech/ui/phone-input'
  import { ref } from 'vue'

  const digits = ref('4155550100')
  const country = ref('US')
</script>

<template>
  <Field
    disabled
    class="max-w-(--container-xs)"
  >
    <Field.Label>Phone</Field.Label>
    <PhoneInput
      v-model="digits"
      v-model:country="country"
      name="phone"
    />
    <Field.Description>Saving your contact details.</Field.Description>
  </Field>
</template>
