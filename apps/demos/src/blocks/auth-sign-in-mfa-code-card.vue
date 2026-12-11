<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Link from '@aziontech/ui/link'
  import OtpInput from '@aziontech/ui/otp-input'
  import PageHeader from '@aziontech/ui/page-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, onMounted, ref, useId } from 'vue'

  import { mfaAccount } from './auth-sign-in.sample'
  import { resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import { type AuthCodeFailure, useCodeCheck } from './auth-sign-in.use-code-check'
  import AuthCard from './auth-sign-in-auth-card.vue'

  /** The code the person entered and which kind it is. */
  export interface MfaCodeValue {
    /** The code as typed. */
    code: string
    /** `app` for the authenticator code, `recovery` for a recovery code. */
    type: 'app' | 'recovery'
  }

  export interface MfaCodeCardProps {
    /** The account signing in, named in the code help; empty, the sample account. */
    account?: string
    /** Where Sign in with another account leads. */
    otherAccountHref?: string
    /** The app is checking the code: the field locks and Verify spins. */
    loading?: boolean
    /** The app's answer: `rejected` (on the field), `unreachable` (a warning with Retry) or a message (a danger notice with Retry). */
    error?: AuthCodeFailure | (string & {})
    /** The app accepted the code: the card shows Signed in and locks. */
    verified?: boolean
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<SignInCopy>
  }

  const props = withDefaults(defineProps<MfaCodeCardProps>(), {
    account: '',
    otherAccountHref: '/login',
    loading: false,
    error: '',
    verified: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    verify: [event: Event, value: MfaCodeValue]
  }>()

  const account = computed(() => props.account || mfaAccount)

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))

  const codeId = useId()
  const codeEl = ref<{ focus: () => void } | null>(null)
  const recovery = ref(false)
  const code = ref('')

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

  const focusCode = () => nextTick(() => codeEl.value?.focus())
  onMounted(focusCode)

  const codeCheck = useCodeCheck({
    code,
    length: () => codeField.value.length,
    messages: codeField,
    focus: focusCode,
    loading: () => props.loading,
    error: () => props.error,
    blocked: () => props.verified,
    onSubmit: (event, entered) =>
      emit('verify', event, { code: entered, type: recovery.value ? 'recovery' : 'app' })
  })
  const { error: codeError, submit: verify } = codeCheck
  const onComplete = () => verify(new Event('complete'))

  const notice = computed(() => {
    if (props.loading || !props.error || props.error === 'rejected') return ''
    return props.error === 'unreachable' ? copy.value.codeUnreachable : props.error
  })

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
        v-if="verified"
        severity="success"
        size="small"
        :label="copy.signedIn"
      />
      <Alert
        key="alert-2"
        v-else-if="notice"
        :severity="error === 'unreachable' ? 'warning' : 'danger'"
        size="small"
      >
        {{ notice }}
        <template #actions>
          <Button
            :label="copy.retry"
            variant="secondary"
            size="small"
            @click="verify"
          />
        </template>
      </Alert>

      <form
        class="flex flex-col gap-(--spacing-lg)"
        novalidate
        :aria-busy="loading || undefined"
        @submit.prevent="verify"
      >
        <Field :invalid="!!codeError">
          <Field.Label :for="codeId">{{ codeField.name }}</Field.Label>
          <OtpInput
            :id="codeId"
            ref="codeEl"
            :key="recovery ? 'recovery' : 'app'"
            v-model="code"
            name="code"
            :length="codeField.length"
            :mode="recovery ? 'alphanumeric' : 'numeric'"
            :group="recovery ? 4 : 0"
            :disabled="loading || verified"
            @update:model-value="codeCheck.clearError"
            @complete="onComplete"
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
          :loading="loading"
          :disabled="verified"
        />
      </form>

      <div class="flex flex-col items-start gap-(--spacing-xs)">
        <Button
          type="button"
          :label="recovery ? copy.useAuthenticatorApp : copy.useRecoveryCode"
          variant="link"
          :disabled="loading || verified"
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
