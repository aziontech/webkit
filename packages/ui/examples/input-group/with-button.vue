<script setup>
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import InputGroupInput from '@aziontech/ui/input-group-input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Domain</Field.Label>
    <InputGroupRoot>
      <InputGroupInput placeholder="example.com" />
      <Button
        label="Search"
        variant="primary"
        size="medium"
      />
    </InputGroupRoot>
  </Field>
</template>
