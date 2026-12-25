<script setup>
  import DatePickerRoot from '@aziontech/ui/date-picker-root'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const date = ref(null)
</script>

<template>
  <Field
    class="max-w-fit"
    invalid
  >
    <Field.Label>Start date</Field.Label>
    <DatePickerRoot v-model="date" />
    <Field.Error>Choose a start date.</Field.Error>
  </Field>
</template>
