<script setup lang="ts">
  import type { SignInCopy } from './auth-sign-in.sign-in-copy'
  import PasswordField from './auth-sign-in-password-field.vue'

  export interface NewPasswordStepProps {
    /** The card copy in the app's language. */
    copy: SignInCopy
  }

  defineProps<NewPasswordStepProps>()

  const newPassword = defineModel<string>('newPassword', { required: true })
  const confirmPassword = defineModel<string>('confirmPassword', { required: true })
  const newPasswordError = defineModel<string>('newPasswordError', { required: true })
  const confirmPasswordError = defineModel<string>('confirmPasswordError', { required: true })
</script>

<template>
  <div class="flex flex-col gap-(--spacing-lg)">
    <PasswordField
      id="new-password"
      v-model="newPassword"
      name="new-password"
      :label="copy.newPassword"
      autocomplete="new-password"
      :placeholder="copy.newPasswordPlaceholder"
      :error="newPasswordError"
      show-requirements
      @update:model-value="newPasswordError = ''"
    />

    <PasswordField
      id="confirm-password"
      v-model="confirmPassword"
      name="confirm-password"
      :label="copy.confirmPassword"
      autocomplete="new-password"
      :placeholder="copy.confirmPasswordPlaceholder"
      :error="confirmPasswordError"
      @update:model-value="confirmPasswordError = ''"
    />
  </div>
</template>
