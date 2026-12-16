<script setup>
  import CopyButton from '@aziontech/ui/copy-button'
  import Field from '@aziontech/ui/field'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import PasswordInput from '@aziontech/ui/password-input'

  const token = 'azn_7Kq0lO1Il9xR4vT2mW8pZ3'
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Personal token</Field.Label>
    <InputGroupRoot>
      <PasswordInput
        :model-value="token"
        autocomplete="off"
        :spellcheck="false"
        size="medium"
        readonly
        monospace
        class="min-w-0 flex-1"
      >
        <template #leading>
          <i class="az az-key" />
        </template>
      </PasswordInput>
      <CopyButton
        :value="token"
        aria-label="Copy the personal token"
        copied-label="Token copied"
        size="small"
      />
    </InputGroupRoot>
    <Field.Description>Shown once. Copy it to your secret manager now.</Field.Description>
  </Field>
</template>
