<script setup lang="ts">
  import type { SignInCopy } from './auth-sign-in.sign-in-copy'
  import EmailField from './auth-sign-in-email-field.vue'
  import StepBack from './auth-sign-in-step-back.vue'

  export interface ResetStepProps {
    /** The card copy in the app's language. */
    copy: SignInCopy
  }

  defineProps<ResetStepProps>()

  const emit = defineEmits<{
    back: [event: MouseEvent]
  }>()

  const email = defineModel<string>({ required: true })
  const error = defineModel<string>('error', { required: true })
</script>

<template>
  <div class="flex flex-col gap-(--spacing-lg)">
    <StepBack
      :label="copy.backToSignIn"
      :text="copy.backToSignIn"
      @back="(event: MouseEvent) => emit('back', event)"
    />

    <EmailField
      id="reset-email"
      v-model="email"
      name="reset-email"
      :label="copy.email"
      :placeholder="copy.emailPlaceholder"
      autocomplete="email"
      :error="error"
      @update:model-value="error = ''"
    />
  </div>
</template>
