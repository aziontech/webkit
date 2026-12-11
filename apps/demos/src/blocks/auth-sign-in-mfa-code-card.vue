<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Link from '@aziontech/ui/link'
  import OtpInput from '@aziontech/ui/otp-input'
  import PageHeader from '@aziontech/ui/page-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, onMounted, ref } from 'vue'

  import { mfaAccount } from './auth-sign-in.sample'
  import { resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import { useCodeCheck } from './auth-sign-in.use-code-check'
  import AuthCard from './auth-sign-in-auth-card.vue'

  export interface MfaCodeCardProps {
    /** The account signing in, named in the code help; empty, the sample account. */
    account?: string
    /** Where Sign in with another account leads. */
    otherAccountHref?: string
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<SignInCopy>
  }

  const props = withDefaults(defineProps<MfaCodeCardProps>(), {
    account: '',
    otherAccountHref: '/login',
    labels: () => ({})
  })

  const emit = defineEmits<{
    verified: [code: string]
  }>()

  const account = computed(() => props.account || mfaAccount)

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))

  const recovery = ref(false)
  const code = ref('')
  const signedIn = ref(false)

  const codeField = computed(() =>
    recovery.value
      ? {
          name: copy.value.recoveryCode,
          length: 8,
          hint: copy.value.recoveryCodeDescription,
          empty: copy.value.recoveryCodeEmpty,
          short: copy.value.recoveryCodeShort,
          rejected: copy.value.recoveryCodeRejected
        }
      : {
          name: copy.value.authenticationCode,
          length: 6,
          hint: copy.value.appCodeDescription(account.value),
          empty: copy.value.appCodeEmpty,
          short: copy.value.appCodeShort,
          rejected: copy.value.appCodeRejected
        }
  )

  const focusCode = () => nextTick(() => document.getElementById('mfa-code')?.focus())
  onMounted(focusCode)

  const codeCheck = useCodeCheck({
    code,
    length: () => codeField.value.length,
    messages: codeField,
    focus: focusCode,
    onAccepted: (accepted) => {
      signedIn.value = true
      emit('verified', accepted)
    }
  })
  const { error: codeError, checking: verifying, unreachable, check: verify } = codeCheck

  const switchMethod = () => {
    recovery.value = !recovery.value
    codeCheck.reset()
    focusCode()
  }
</script>

<template>
  <AuthCard>
    <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)">
      <PageHeader
        size="large"
        :title="copy.verifyTitle"
        :description="recovery ? copy.verifyRecoveryDescription : copy.verifyAppDescription"
      />

      <Alert
        key="alert-1"
        v-if="signedIn"
        severity="success"
        size="small"
        :label="copy.signedIn"
      />
      <Alert
        key="alert-2"
        v-else-if="unreachable"
        severity="warning"
        size="small"
      >
        {{ copy.codeUnreachable }}
        <template #actions>
          <Button
            :label="copy.retry"
            variant="secondary"
            size="small"
            :loading="verifying"
            @click="verify"
          />
        </template>
      </Alert>

      <form
        class="flex flex-col gap-(--spacing-lg)"
        novalidate
        @submit.prevent="verify"
      >
        <Field :invalid="!!codeError">
          <Field.Label for="mfa-code">{{ codeField.name }}</Field.Label>
          <OtpInput
            id="mfa-code"
            :key="recovery ? 'recovery' : 'app'"
            v-model="code"
            name="code"
            :length="codeField.length"
            :mode="recovery ? 'alphanumeric' : 'numeric'"
            :group="recovery ? 4 : 0"
            :disabled="verifying || signedIn"
            @update:model-value="codeCheck.clearError"
            @complete="verify"
          />
          <Field.Description>{{ codeField.hint }}</Field.Description>
          <Field.Error v-if="codeError">{{ codeError }}</Field.Error>
        </Field>

        <Button
          type="submit"
          :label="copy.verify"
          variant="primary"
          size="large"
          class="w-full"
          :loading="verifying"
          :disabled="signedIn"
        />
      </form>

      <div class="flex flex-col items-start gap-(--spacing-xs)">
        <Button
          type="button"
          :label="recovery ? copy.useAuthenticatorApp : copy.useRecoveryCode"
          variant="link"
          @click="switchMethod"
        />
        <span class="text-body-sm">
          <Link
            inline
            :href="otherAccountHref"
            >{{ copy.anotherAccount }}</Link
          >
        </span>
      </div>
    </div>
  </AuthCard>
</template>
