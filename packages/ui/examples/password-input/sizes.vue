<script setup>
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PasswordInput from '@aziontech/ui/password-input'
  import { ref } from 'vue'

  const header = ref('Authorization')
  const token = ref('')
  const password = ref('')
</script>

<template>
  <div class="flex w-full max-w-(--container-sm) flex-col gap-(--layout-group-gap)">
    <div class="flex w-full min-w-0 items-center gap-(--spacing-xs)">
      <Input
        v-model="header"
        size="medium"
        class="min-w-0 flex-1"
        aria-label="Header name"
      />
      <PasswordInput
        v-model="token"
        size="medium"
        class="min-w-0 flex-1"
        autocomplete="off"
        monospace
        aria-label="Header value"
      />
    </div>
    <Field>
      <Field.Label>Password</Field.Label>
      <PasswordInput
        v-model="password"
        autocomplete="current-password"
      />
    </Field>
  </div>
</template>
