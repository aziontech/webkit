<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import PageHeader from '@aziontech/ui/page-header'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { fillCopy, resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import { type CardNotice, emailError, newPasswordError, noticeFor } from './auth-sign-in.sign-in-rules'
  import { stepHeading, stepPrimaryAction } from './auth-sign-in.sign-in-step'
  import EmailField from './auth-sign-in-email-field.vue'
  import LastUsedTag from './auth-sign-in-last-used-tag.vue'
  import NewPasswordStep from './auth-sign-in-new-password-step.vue'
  import PasswordStep from './auth-sign-in-password-step.vue'
  import ResetStep from './auth-sign-in-reset-step.vue'
  import SentStep from './auth-sign-in-sent-step.vue'
  import SignInCard from './auth-sign-in-sign-in-card.vue'
  import SignInFooter from './auth-sign-in-sign-in-footer.vue'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'
  import SignInNotice from './auth-sign-in-sign-in-notice.vue'
  import SignInProviders from './auth-sign-in-sign-in-providers.vue'

  /** The step the card shows. */
  export type SignInStep = 'email' | 'password' | 'reset' | 'sent' | 'new-password'

  /** An identity provider offered over the email field. */
  export type SignInProvider = 'google' | 'github'

  /** A way to sign in: the email form or an identity provider. */
  export type SignInMethod = 'email' | SignInProvider

  /** A sign-in failure with its own copy, severity and Try again rule. */
  export type SignInFailure =
    | 'bad-credentials'
    | 'service-unavailable'
    | 'server-error'
    | 'timeout'
    | 'locked'
    | 'rate-limited'

  /** A neutral or success outcome with its own copy. */
  export type SignInNoticeKind =
    | 'session-expired'
    | 'signed-in'
    | 'password-updated'
    | 'link-expired'

  /** The card's copy; pass any key to translate or reword it over the locale default. */
  export type SignInLabels = Partial<SignInCopy>

  /** The credentials the form sends. */
  export interface SignInValues {
    /** The account email. */
    email: string
    /** The account password. */
    password: string
  }

  export interface SignInProps {
    /** Values the fields open on, such as the email of an expired session. */
    defaultValues?: Partial<SignInValues>
    /** A request is in flight: the step locks, the form is busy and the primary action spins. */
    loading?: boolean
    /** Why the last request failed: a failure kind with its own copy, or a message shown as a danger notice with Try again. */
    error?: SignInFailure | (string & {})
    /** A non-error outcome for the notice: a notice kind with its own copy, or a message shown as info. */
    notice?: SignInNoticeKind | (string & {})
    /** The identity providers are still loading; skeleton bars hold their place. */
    providersLoading?: boolean
    /** The method this browser signed in with last time, which carries the Last used tag; empty shows no tag. */
    lastUsed?: SignInMethod | ''
    /** Where the product mark leads. */
    homeHref?: string
    /** Where the Documentation button leads. */
    docsHref?: string
    /** Where the Sign up link leads. */
    signUpHref?: string
    /** The terms of service page. */
    termsHref?: string
    /** The privacy policy page. */
    privacyHref?: string
    /** Focus the step's field when the screen mounts; turn off when the screen is embedded in a longer page. */
    autofocus?: boolean
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: SignInLabels
  }

  const props = withDefaults(defineProps<SignInProps>(), {
    defaultValues: () => ({}),
    loading: false,
    error: '',
    notice: '',
    providersLoading: false,
    lastUsed: '',
    homeHref: '/home',
    docsHref: '/docs',
    signUpHref: '/signup',
    termsHref: 'https://example.com/terms',
    privacyHref: 'https://example.com/privacy',
    autofocus: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'provider-click': [event: MouseEvent, provider: SignInProvider]
    continue: [event: Event, email: string]
    submit: [event: Event, values: SignInValues]
    'reset-request': [event: Event, email: string]
    resend: [event: MouseEvent, email: string]
    'password-reset': [event: Event, password: string]
  }>()

  const step = defineModel<SignInStep>('step', { default: 'email' })

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))

  const badCredentials = () => props.error === 'bad-credentials'
  const noticeFromProps = () =>
    badCredentials() ? null : noticeFor(props.error, props.notice, copy.value)

  const returnStep = ref<SignInStep>('email')
  const email = ref(props.defaultValues.email ?? '')
  const password = ref(props.defaultValues.password ?? '')
  const resetEmail = ref(props.defaultValues.email ?? '')
  const newPassword = ref('')
  const confirmPassword = ref('')
  const cardNotice = ref<CardNotice | null>(noticeFromProps())
  const verifying = computed(() => props.loading)
  const errors = reactive({
    email: '',
    password: badCredentials() ? copy.value.badCredentials : '',
    resetEmail: '',
    newPassword: '',
    confirmPassword: ''
  })

  const heading = computed(() => stepHeading(step.value, copy.value, resetEmail.value))
  const primaryAction = computed(() => stepPrimaryAction(step.value, copy.value))

  const STEP_FIELDS: Record<SignInStep, string> = {
    email: 'login-email',
    password: 'login-password',
    reset: 'reset-email',
    sent: 'reset-sent',
    'new-password': 'new-password'
  }

  let pendingFocus = ''
  let openedStep = step.value
  let resending = false
  let lastRequest: ((event: MouseEvent) => void) | null = null

  const focusPending = () => {
    const field = pendingFocus ? document.getElementById(pendingFocus) : null
    if (!field || field.matches(':disabled')) return
    pendingFocus = ''
    field.focus()
  }

  const focusField = (id: string) => {
    pendingFocus = id
    void nextTick(focusPending)
  }

  const enterStep = (next: SignInStep) => {
    openedStep = next
    resending = false
    lastRequest = null
    focusField(STEP_FIELDS[next])
  }

  const goTo = (next: SignInStep) => {
    cardNotice.value = null
    step.value = next
    enterStep(next)
  }

  watch(step, (next) => {
    if (next !== openedStep) enterStep(next)
  })

  const rejectEntry = (field: string) => {
    cardNotice.value = null
    focusField(field)
  }

  const resentNotice = (): CardNotice => ({
    severity: 'success',
    label: fillCopy(copy.value.resent, { email: resetEmail.value })
  })

  const showOutcome = () => {
    const resent = resending && !props.loading && !props.error
    cardNotice.value = resent ? resentNotice() : noticeFromProps()
    if (!badCredentials()) return
    password.value = ''
    errors.password = copy.value.badCredentials
    focusField('login-password')
  }

  useEntryFocus(() => {
    if (!props.autofocus) return
    if (step.value === 'email' || step.value === 'password') focusField(`login-${step.value}`)
  })

  watch([() => props.error, () => props.notice], () => {
    if (!props.loading || props.error || props.notice) showOutcome()
  })
  watch(
    () => props.loading,
    (now, before) => {
      if (now && resending && !cardNotice.value?.retry) cardNotice.value = null
      if (!before || now) return
      showOutcome()
      resending = false
      void nextTick(focusPending)
    }
  )

  const backToEmail = () => {
    password.value = ''
    errors.password = ''
    goTo('email')
  }

  const forgotPassword = () => {
    returnStep.value = step.value === 'password' ? 'password' : 'email'
    resetEmail.value = email.value
    errors.resetEmail = ''
    errors.password = ''
    goTo('reset')
  }

  const backToSignIn = () => goTo(returnStep.value)

  const requestProvider = (event: MouseEvent, provider: SignInProvider) => {
    lastRequest = (again) => requestProvider(again, provider)
    emit('provider-click', event, provider)
  }

  const requestContinue = (event: Event) => {
    lastRequest = requestContinue
    emit('continue', event, email.value.trim())
  }

  const requestReset = (event: Event) => {
    lastRequest = requestReset
    emit('reset-request', event, resetEmail.value.trim())
  }

  const requestResend = async (event: MouseEvent) => {
    lastRequest = requestResend
    resending = true
    emit('resend', event, resetEmail.value)
    await nextTick()
    if (resending && !props.loading && !props.error) showOutcome()
  }

  const resendEmail = (event: MouseEvent) => {
    cardNotice.value = null
    void requestResend(event)
  }

  const openResetLink = () => {
    newPassword.value = ''
    confirmPassword.value = ''
    errors.newPassword = ''
    errors.confirmPassword = ''
    goTo('new-password')
  }

  const signIn = (event: Event) => {
    errors.password = password.value ? '' : copy.value.passwordRequired
    if (errors.password) {
      rejectEntry('login-password')
      return
    }
    lastRequest = signIn
    emit('submit', event, { email: email.value.trim(), password: password.value })
  }

  const submitEmail = (event: Event) => {
    errors.email = emailError(email.value, copy.value)
    if (errors.email) rejectEntry('login-email')
    else {
      goTo('password')
      requestContinue(event)
    }
  }

  const submitReset = (event: Event) => {
    errors.resetEmail = emailError(resetEmail.value, copy.value)
    if (errors.resetEmail) rejectEntry('reset-email')
    else {
      goTo('sent')
      requestReset(event)
    }
  }

  const submitNewPassword = (event: Event) => {
    errors.newPassword = newPasswordError(newPassword.value, copy.value)
    errors.confirmPassword = !confirmPassword.value
      ? copy.value.confirmRequired
      : confirmPassword.value === newPassword.value
        ? ''
        : copy.value.mismatch
    if (errors.newPassword || errors.confirmPassword)
      rejectEntry(errors.newPassword ? 'new-password' : 'confirm-password')
    else {
      email.value = resetEmail.value
      password.value = ''
      returnStep.value = 'password'
      lastRequest = submitNewPassword
      emit('password-reset', event, newPassword.value)
    }
  }

  const stepActions: Record<SignInStep, (event: Event) => void> = {
    email: submitEmail,
    password: signIn,
    reset: submitReset,
    'new-password': submitNewPassword,
    sent: backToSignIn
  }

  const onPrimary = (event: Event) => {
    if (verifying.value) return
    resending = false
    cardNotice.value = null
    stepActions[step.value](event)
  }

  const onRetry = (event: MouseEvent) => {
    const fallback = step.value === 'sent' ? requestReset : stepActions[step.value]
    ;(lastRequest ?? fallback)(event)
  }
</script>

<template>
  <SignInFrame
    data-block="auth/auth-sign-in"
    :home-href="homeHref"
    :docs-href="docsHref"
    :labels="copy"
  >
    <SignInCard
      :label="copy.form"
      :busy="verifying"
      @submit="onPrimary"
    >
      <PageHeader
        :title="heading.title"
        :description="heading.description"
        size="large"
      />

      <SignInNotice
        v-if="cardNotice"
        :key="cardNotice.label"
        :notice="cardNotice"
        :retry-label="copy.retry"
        :loading="verifying"
        @retry="onRetry"
      />

      <fieldset
        class="m-0 flex min-w-0 flex-col border-0 p-0"
        :disabled="verifying"
      >
        <legend class="sr-only">{{ heading.title }}</legend>
        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
          @enter="focusPending"
        >
          <div
            v-if="step === 'email'"
            class="flex min-w-0 flex-col"
          >
            <SignInProviders
              :copy="copy"
              :loading="providersLoading"
              :last-used="lastUsed"
              @provider-click="requestProvider"
            />

            <div>
              <EmailField
                id="login-email"
                v-model="email"
                name="email"
                :label="copy.email"
                :placeholder="copy.emailPlaceholder"
                autocomplete="username"
                :error="errors.email"
                @update:model-value="errors.email = ''"
              />
            </div>
          </div>

          <PasswordStep
            v-else-if="step === 'password'"
            v-model="password"
            v-model:error="errors.password"
            :copy="copy"
            :email="email"
            @back="backToEmail"
            @forgot-password="forgotPassword"
          />

          <ResetStep
            v-else-if="step === 'reset'"
            v-model="resetEmail"
            v-model:error="errors.resetEmail"
            :copy="copy"
            @back="backToSignIn"
          />

          <NewPasswordStep
            v-else-if="step === 'new-password'"
            v-model:new-password="newPassword"
            v-model:confirm-password="confirmPassword"
            v-model:new-password-error="errors.newPassword"
            v-model:confirm-password-error="errors.confirmPassword"
            :copy="copy"
          />

          <SentStep
            v-else
            :copy="copy"
            @resend="resendEmail"
            @open-reset="openResetLink"
          />
        </Transition>
      </fieldset>

      <div class="relative">
        <Button
          :label="primaryAction.label"
          :variant="primaryAction.variant"
          size="large"
          class="w-full"
          type="submit"
          :loading="verifying"
        />

        <LastUsedTag
          v-if="step === 'email' && lastUsed === 'email'"
          :label="copy.lastUsed"
        />
      </div>
    </SignInCard>

    <SignInFooter
      :prompt="copy.noAccount"
      :link-label="copy.signUp"
      :link-href="signUpHref"
      :show-terms="step === 'email' || step === 'password'"
      :terms="copy"
      :terms-href="termsHref"
      :privacy-href="privacyHref"
    />
  </SignInFrame>
</template>
