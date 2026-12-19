<script setup lang="ts">
  import Button from '@aziontech/ui/button'

  import type { SignInCopy } from './auth-sign-in.sign-in-copy'

  export interface SentStepProps {
    /** The card copy in the app's language. */
    copy: SignInCopy
  }

  defineProps<SentStepProps>()

  const emit = defineEmits<{
    resend: [event: MouseEvent]
    'open-reset': [event: MouseEvent]
  }>()
</script>

<template>
  <div class="flex flex-col gap-(--spacing-xs)">
    <p class="text-body-sm text-(--text-default)">
      {{ copy.didNotReceive }}
      <Button
        type="button"
        :label="copy.resendEmail"
        variant="link"
        inline
        @click="(event: MouseEvent) => emit('resend', event)"
      />
    </p>
    <p class="text-body-sm text-(--text-default)">
      {{ copy.alreadyOpened }}
      <Button
        type="button"
        :label="copy.setNewPassword"
        variant="link"
        inline
        @click="(event: MouseEvent) => emit('open-reset', event)"
      />
    </p>
  </div>
</template>
