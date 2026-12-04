<script setup>
  import Field from '@aziontech/ui/field'
  import InputGroup from '@aziontech/ui/input-group'

  const sizes = [
    { size: 'small', label: 'Domain, small' },
    { size: 'medium', label: 'Domain, medium' },
    { size: 'large', label: 'Domain, large' }
  ]
</script>

<template>
  <div class="flex w-full max-w-(--container-xs) flex-col gap-(--spacing-md)">
    <Field
      v-for="item in sizes"
      :key="item.size"
    >
      <Field.Label>{{ item.label }}</Field.Label>
      <InputGroup
        dir="ltr"
        :size="item.size"
      >
        <InputGroup.Addon>https://</InputGroup.Addon>
        <InputGroup.Input placeholder="example" />
        <InputGroup.Addon>.com</InputGroup.Addon>
      </InputGroup>
    </Field>
  </div>
</template>
