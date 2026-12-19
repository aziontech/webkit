<script setup>
  import Field from '@aziontech/ui/field'
  import InputGroupInput from '@aziontech/ui/input-group-input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Select from '@aziontech/ui/select'
  import { ref, useId } from 'vue'

  const currency = ref('USD')
  const currencyId = useId()
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Amount</Field.Label>
    <InputGroupRoot>
      <Select
        v-model="currency"
        placeholder="USD"
        class="max-w-28 shrink-0"
      >
        <Select.Trigger
          :id="currencyId"
          aria-label="Currency"
        />
        <Select.Content>
          <Select.Item value="USD">USD</Select.Item>
          <Select.Item value="EUR">EUR</Select.Item>
          <Select.Item value="GBP">GBP</Select.Item>
        </Select.Content>
      </Select>
      <InputGroupInput placeholder="0.00" />
    </InputGroupRoot>
  </Field>
</template>
