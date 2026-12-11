<script setup>
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import InputGroup from '@aziontech/ui/input-group'
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Amount</Field.Label>
    <InputGroup>
      <InputGroup.Addon>$</InputGroup.Addon>
      <InputGroup.Input placeholder="0.00" />
      <Button
        label="Send"
        variant="primary"
        size="medium"
      />
    </InputGroup>
  </Field>
</template>
