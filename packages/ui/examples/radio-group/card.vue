<script setup>
  import CurrencyAmount from '@aziontech/ui/currency-amount'
  import Field from '@aziontech/ui/field'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import { ref, useId } from 'vue'

  const labelId = useId()

  const plans = [
    {
      value: 'hobby',
      label: 'Hobby',
      description: 'For learning and small personal projects.',
      price: '0'
    },
    {
      value: 'pro',
      label: 'Pro',
      description: 'For professional or commercial applications.',
      price: '20'
    },
    {
      value: 'scale',
      label: 'Scale',
      description: 'For businesses that need advanced security and compliance.',
      price: '200'
    }
  ]
  const plan = ref('pro')
</script>

<template>
  <Field.Set>
    <Field.Legend
      :id="labelId"
      type="label"
      >Plan</Field.Legend
    >
    <RadioGroup
      :aria-labelledby="labelId"
      v-model="plan"
      variant="card"
      orientation="horizontal"
      name="plan"
      :options="plans"
    >
      <template #tag="{ option }">
        <CurrencyAmount
          :value="option.price"
          prefix="$"
          suffix="per month"
          size="small"
        />
      </template>
    </RadioGroup>
  </Field.Set>
</template>
