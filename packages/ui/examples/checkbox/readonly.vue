<script setup>
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const usageReports = ref(true)
</script>

<template>
  <Field
    orientation="horizontal"
    class="max-w-(--container-xs)"
  >
    <Checkbox
      v-model="usageReports"
      readonly
      name="usage-reports"
    />
    <Field.Content>
      <Field.Label>Weekly usage reports</Field.Label>
      <Field.Description>Set by your organization owner.</Field.Description>
    </Field.Content>
  </Field>
</template>
