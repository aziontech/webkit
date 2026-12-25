<script setup>
  import Field from '@aziontech/ui/field'
  import RadioGroup from '@aziontech/ui/radio-group'
  import { ref, useId } from 'vue'

  const labelId = useId()

  const plan = ref('pro')
</script>

<template>
  <Field.Set>
    <Field.Legend
      :id="labelId"
      type="label"
      >Plan</Field.Legend
    >
    <Field.Description>Set by your organization owner.</Field.Description>
    <RadioGroup
      :aria-labelledby="labelId"
      v-model="plan"
      name="plan"
      readonly
    >
      <RadioGroup.Item value="free">Free</RadioGroup.Item>
      <RadioGroup.Item value="pro">Pro</RadioGroup.Item>
      <RadioGroup.Item value="enterprise">Enterprise</RadioGroup.Item>
    </RadioGroup>
  </Field.Set>
</template>
