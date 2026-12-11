<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import OtpInput from '@aziontech/ui/otp-input'
  import { nextTick, onMounted } from 'vue'

  import { ACCOUNT_CODE_COPY, CODE_LENGTH } from '../lib/account-code'
  import AuthStepCard from './auth-step-card.vue'

  export interface AuthCodeCardProps {
    /** The address the code went to, named in the lead. */
    email: string
    /** The first line of the lead. */
    lead: string
    /** The label of the action that sends the code. */
    submitLabel: string
    /** Why the last code was refused; empty shows none. */
    error?: string
    /** The code is being sent: the digits lock and the action spins. */
    checking?: boolean
  }

  const props = withDefaults(defineProps<AuthCodeCardProps>(), { error: '', checking: false })

  const emit = defineEmits<{
    submit: [code: string]
    'use-different-email': [event: MouseEvent]
  }>()

  const code = defineModel<string>({ default: '' })

  const focusCode = () => nextTick(() => document.getElementById('account-code')?.focus())

  onMounted(focusCode)

  const submit = (value: string) => {
    if (value.length === CODE_LENGTH && !props.checking) emit('submit', value)
  }

  defineExpose({ focus: focusCode })
</script>

<template>
  <AuthStepCard
    :title="ACCOUNT_CODE_COPY.checkEmail"
    :error="error"
  >
    <template #description>
      <span class="block">{{ lead }}</span>
      <span class="block"
        >{{ ACCOUNT_CODE_COPY.inboxAt }}
        <span class="break-words text-label-md text-(--text-default)">{{ email }}</span
        >.</span
      >
    </template>

    <form
      class="flex flex-col gap-(--spacing-lg)"
      novalidate
      @submit.prevent="submit(code)"
    >
      <Field>
        <OtpInput
          id="account-code"
          v-model="code"
          name="code"
          :aria-label="ACCOUNT_CODE_COPY.codeLabel"
          :length="CODE_LENGTH"
          :invalid="!!error"
          :disabled="checking"
          @complete="submit"
        />
        <Field.Description>{{ ACCOUNT_CODE_COPY.codeHelp }}</Field.Description>
      </Field>

      <div class="flex flex-col gap-(--spacing-sm)">
        <Button
          type="submit"
          :label="submitLabel"
          variant="primary"
          size="large"
          class="w-full"
          :loading="checking"
          :disabled="code.length < CODE_LENGTH"
        />
        <Button
          type="button"
          :label="ACCOUNT_CODE_COPY.useDifferentEmail"
          variant="ghost"
          size="medium"
          class="w-full"
          @click="(event: MouseEvent) => emit('use-different-email', event)"
        />
      </div>
    </form>
  </AuthStepCard>
</template>
