<script setup>
  import Field from '@aziontech/ui/field'
  import PhoneInput from '@aziontech/ui/phone-input'
  import { ref } from 'vue'

  const small = ref('')
  const medium = ref('')
  const large = ref('')
</script>

<template>
  <div class="flex w-full max-w-(--container-xs) flex-col gap-(--spacing-md)">
    <Field>
      <Field.Label>Phone, small</Field.Label>
      <PhoneInput
        v-model="small"
        size="small"
      />
    </Field>
    <Field>
      <Field.Label>Phone, medium</Field.Label>
      <PhoneInput
        v-model="medium"
        size="medium"
      />
    </Field>
    <Field>
      <Field.Label>Phone, large</Field.Label>
      <PhoneInput
        v-model="large"
        size="large"
      />
    </Field>
  </div>
</template>
