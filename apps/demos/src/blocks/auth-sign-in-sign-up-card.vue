<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import PageHeader from '@aziontech/ui/page-header'
  import Separator from '@aziontech/ui/separator'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { fillCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import {
    type CardNotice,
    emailError,
    newPasswordError,
    signUpFailureNotice
  } from './auth-sign-in.sign-in-rules'
  import { useSignInCopy } from './auth-sign-in.use-sign-in-copy'
  import type { SignInProvider, SignInValues } from './auth-sign-in.vue'
  import EmailField from './auth-sign-in-email-field.vue'
  import PasswordField from './auth-sign-in-password-field.vue'
  import SignInNotice from './auth-sign-in-sign-in-notice.vue'

  /** Why a sign-up did not go through: `email-taken` is answered like a new address, the others say what failed. */
  export type SignUpFailure =
    | 'email-taken'
    | 'service-unavailable'
    | 'server-error'
    | 'timeout'
    | 'rate-limited'

  export interface SignUpCardProps {
    /** The email the form opens on, such as the address a failed sign-up kept. */
    defaultEmail?: string
    /** Why the last request failed, a kind or a message, shown with Try again; `email-taken` answers as for a new address, so nobody can test which addresses have an account. */
    error?: SignUpFailure | (string & {})
    /** The sign-up request is in flight: the fieldset locks, the form is busy and Sign up spins; when it ends with no error the card says where the link went. */
    loading?: boolean
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<SignInCopy>
  }

  const props = withDefaults(defineProps<SignUpCardProps>(), {
    defaultEmail: '',
    error: '',
    loading: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'provider-click': [event: MouseEvent, provider: SignInProvider]
    submit: [event: Event, values: SignInValues]
  }>()

  const copy = useSignInCopy(() => props.labels)

  const email = ref(props.defaultEmail)
  const password = ref('')
  const errors = reactive({ email: '', password: '' })
  const sentNotice = (address: string): CardNotice => ({
    severity: 'success',
    label: fillCopy(copy.value.signUpSent, { address })
  })

  let lastProvider: SignInProvider | null = null

  const outcome = () => {
    if (props.error && props.error !== 'email-taken')
      return signUpFailureNotice(props.error, copy.value)
    return lastProvider ? null : sentNotice(email.value.trim())
  }

  const cardNotice = ref<CardNotice | null>(props.error ? outcome() : null)
  const verifying = computed(() => props.loading)

  watch(
    () => props.loading,
    (now, before) => {
      if (before && !now) cardNotice.value = outcome()
    }
  )
  watch(
    () => props.error,
    (next) => {
      if (next) cardNotice.value = outcome()
      else if (cardNotice.value?.retry && !props.loading) cardNotice.value = null
    }
  )

  const onEmailInput = () => {
    errors.email = ''
    cardNotice.value = null
  }

  const signUp = (event: Event) => {
    if (verifying.value) return
    errors.email = emailError(email.value, copy.value)
    errors.password = newPasswordError(password.value, copy.value)
    if (errors.email || errors.password) {
      cardNotice.value = null
      const id = errors.email ? 'signup-email' : 'signup-password'
      nextTick(() => document.getElementById(id)?.focus())
      return
    }
    lastProvider = null
    emit('submit', event, { email: email.value.trim(), password: password.value })
  }

  const continueWith = (event: MouseEvent, provider: SignInProvider) => {
    lastProvider = provider
    emit('provider-click', event, provider)
  }

  const onRetry = (event: MouseEvent) =>
    lastProvider ? continueWith(event, lastProvider) : signUp(event)

  const onSubmit = (event: Event) => {
    if (verifying.value) return
    cardNotice.value = null
    signUp(event)
  }

  const providers = computed<{ id: SignInProvider; name: string; icon: string }[]>(() => [
    { id: 'google', name: copy.value.continueWithGoogle, icon: 'az-color az-google' },
    { id: 'github', name: copy.value.continueWithGithub, icon: 'az az-github' }
  ])
</script>

<template>
  <Card
    class="w-full max-w-(--container-sm)"
    :padded="false"
  >
    <template #default>
      <form
        class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)"
        :aria-label="copy.signUpTitle"
        :aria-busy="verifying || undefined"
        novalidate
        @submit.prevent="onSubmit"
      >
        <PageHeader
          :title="copy.signUpTitle"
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

        <div class="flex flex-col gap-(--spacing-sm)">
          <Button
            v-for="provider in providers"
            :key="provider.id"
            type="button"
            :label="provider.name"
            variant="outline"
            size="large"
            :icon="provider.icon"
            class="w-full"
            :disabled="verifying"
            @click="(event: MouseEvent) => continueWith(event, provider.id)"
          />
        </div>

        <Separator :label="copy.or" />

        <fieldset
          class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
          :disabled="verifying"
        >
          <legend class="sr-only">{{ copy.accountCredentials }}</legend>

          <EmailField
            id="signup-email"
            v-model="email"
            name="email"
            :label="copy.workEmail"
            :placeholder="copy.emailPlaceholder"
            autocomplete="email"
            :error="errors.email"
            @update:model-value="onEmailInput"
          />

          <PasswordField
            id="signup-password"
            v-model="password"
            name="password"
            :label="copy.password"
            autocomplete="new-password"
            :placeholder="copy.createPasswordPlaceholder"
            :error="errors.password"
            show-requirements
            @update:model-value="errors.password = ''"
          />
        </fieldset>

        <Button
          :label="copy.signUp"
          variant="primary"
          size="large"
          class="w-full"
          type="submit"
          :loading="verifying"
        />
      </form>
    </template>
  </Card>
</template>
