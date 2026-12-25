<script setup>
  import DatePickerRoot from '@aziontech/ui/date-picker-root'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const date = ref(new Date(2026, 9, 8))
</script>

<template>
  <Field
    class="max-w-fit"
    disabled
  >
    <Field.Label>Start date</Field.Label>
    <DatePickerRoot
      v-model="date"
      disabled
    />
  </Field>
</template>
