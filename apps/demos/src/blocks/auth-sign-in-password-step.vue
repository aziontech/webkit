<script setup lang="ts">
  import Button from '@aziontech/ui/button'

  import type { SignInCopy } from './auth-sign-in.sign-in-copy'
  import PasswordField from './auth-sign-in-password-field.vue'
  import StepBack from './auth-sign-in-step-back.vue'

  export interface PasswordStepProps {
    /** The card copy in the app's language. */
    copy: SignInCopy
    /** The account email the password belongs to. */
    email: string
  }

  defineProps<PasswordStepProps>()

  const emit = defineEmits<{
    back: [event: MouseEvent]
    'forgot-password': [event: MouseEvent]
  }>()

  const password = defineModel<string>({ required: true })
  const error = defineModel<string>('error', { required: true })
</script>

<template>
  <div class="flex flex-col gap-(--spacing-lg)">
    <StepBack
      :label="copy.changeEmail"
      :text="email"
      username
      @back="(event: MouseEvent) => emit('back', event)"
    />

    <div class="flex flex-col items-start gap-(--spacing-xs)">
      <PasswordField
        id="login-password"
        v-model="password"
        class="w-full"
        name="password"
        :label="copy.password"
        autocomplete="current-password"
        :placeholder="copy.passwordPlaceholder"
        :error="error"
        @update:model-value="error = ''"
      />

      <span class="relative text-body-sm pointer-coarse:pt-(--spacing-2xs)">
        <Button
          type="button"
          :label="copy.forgotPassword"
          variant="link"
          inline
          class="after:absolute after:inset-x-0 after:-inset-y-0.5 pointer-coarse:after:-top-(--spacing-2xs) pointer-coarse:after:-bottom-(--spacing-md)"
          @click="(event: MouseEvent) => emit('forgot-password', event)"
        />
      </span>
    </div>
  </div>
</template>
