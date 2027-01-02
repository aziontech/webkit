<script setup>
  import CopyButton from '@aziontech/ui/copy-button'
  import Field from '@aziontech/ui/field'
  import InputGroup from '@aziontech/ui/input-group'

  const command = 'azion deploy --name acme-store'
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Deploy command</Field.Label>
    <InputGroup>
      <InputGroup.Input
        :model-value="command"
        readonly
        :spellcheck="false"
      />
      <CopyButton
        :value="command"
        aria-label="Copy the deploy command"
        copied-label="Command copied"
        size="small"
      />
    </InputGroup>
  </Field>
</template>
