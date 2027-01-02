<script setup>
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
</script>

<template>
  <Field
    readonly
    class="max-w-(--container-xs)"
  >
    <Field.Label>Account ID</Field.Label>
    <Input
      model-value="4417"
      :spellcheck="false"
      readonly
      monospace
    />
    <Field.Description>Assigned when the account was created.</Field.Description>
  </Field>
</template>
