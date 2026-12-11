<script setup lang="ts">
  import Field from '@aziontech/ui/field'
  import PasswordInput from '@aziontech/ui/password-input'
  import PasswordRequirements from '@aziontech/ui/password-requirements-root'

  import { ACCOUNT_CODE_COPY, PASSWORD_RULES } from '../lib/account-code'

  export interface AuthNewPasswordFieldProps {
    /** The id of the input. */
    id: string
    /** The field label. */
    label: string
    /** The validation message; empty shows none. */
    error?: string
  }

  withDefaults(defineProps<AuthNewPasswordFieldProps>(), { error: '' })

  const password = defineModel<string>({ default: '' })
</script>

<template>
  <Field
    required
    :invalid="!!error"
  >
    <Field.Label :for="id">{{ label }}</Field.Label>
    <PasswordInput
      :id="id"
      v-model="password"
      name="password"
      autocomplete="new-password"
    />
    <Field.Error v-if="error">{{ error }}</Field.Error>
    <PasswordRequirements
      :value="password"
      :requirements="PASSWORD_RULES"
      :title="ACCOUNT_CODE_COPY.requirementsTitle"
    />
  </Field>
</template>
