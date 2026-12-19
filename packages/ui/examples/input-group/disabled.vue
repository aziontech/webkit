<script setup>
  import Field from '@aziontech/ui/field'
  import InputGroup from '@aziontech/ui/input-group'
</script>

<template>
  <Field
    class="w-full max-w-(--container-xs)"
    disabled
  >
    <Field.Label>Domain</Field.Label>
    <InputGroup
      dir="ltr"
      :disabled="true"
    >
      <InputGroup.Addon>https://</InputGroup.Addon>
      <InputGroup.Input placeholder="example" />
      <InputGroup.Addon>.com</InputGroup.Addon>
    </InputGroup>
  </Field>
</template>
