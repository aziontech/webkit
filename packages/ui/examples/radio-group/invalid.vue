<script setup>
  import Field from '@aziontech/ui/field'
  import RadioGroup from '@aziontech/ui/radio-group'
  import { ref } from 'vue'

  const region = ref()
</script>

<template>
  <Field
    invalid
    required
    class="max-w-(--container-sm)"
  >
    <Field.Title>
      Region
      <span
        aria-hidden="true"
        class="text-(--text-default)"
        >*</span
      >
    </Field.Title>
    <RadioGroup
      v-model="region"
      name="region"
    >
      <RadioGroup.Item value="us-east">US East</RadioGroup.Item>
      <RadioGroup.Item value="eu-west">EU West</RadioGroup.Item>
      <RadioGroup.Item value="ap-south">Asia Pacific South</RadioGroup.Item>
    </RadioGroup>
    <Field.Error>Choose where to store your data.</Field.Error>
  </Field>
</template>
