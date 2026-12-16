<script setup lang="ts">
  import Alert, { type AlertSeverity } from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import PageHeader from '@aziontech/ui/page-header'
  import Separator from '@aziontech/ui/separator'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { fillCopy, resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import { emailError, newPasswordError } from './auth-sign-in.sign-in-rules'
  import type { SignInProvider, SignInValues } from './auth-sign-in.vue'
  import EmailField from './auth-sign-in-email-field.vue'
  import PasswordField from './auth-sign-in-password-field.vue'

  /** A sign-up the server refused; the card answers it like a new address. */
  export type SignUpFailure = 'email-taken'

  export interface SignUpCardProps {
    /** The email the form opens on, such as the address a failed sign-up kept. */
    defaultEmail?: string
    /** The address is already registered: the card answers exactly as for a new one, so nobody can test which addresses have an account. */
    error?: SignUpFailure | ''
    /** The sign-up request is in flight: the fieldset locks, the form is busy and Sign up spins; when it ends the card says where the link went. */
    loading?: boolean
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<SignInCopy>
  }

  interface SignUpNotice {
    severity: AlertSeverity
    label: string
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

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))

  const email = ref(props.defaultEmail)
  const password = ref('')
  const errors = reactive({ email: '', password: '' })
  const sentNotice = (address: string): SignUpNotice => ({
    severity: 'success',
    label: fillCopy(copy.value.signUpSent, { address })
  })

  const cardNotice = ref<SignUpNotice | null>(
    props.error === 'email-taken' ? sentNotice(props.defaultEmail) : null
  )
  const verifying = computed(() => props.loading)

  watch(
    () => props.loading,
    (now, before) => {
      if (before && !now) cardNotice.value = sentNotice(email.value.trim())
    }
  )
  watch(
    () => props.error,
    (next) => {
      if (next === 'email-taken') cardNotice.value = sentNotice(email.value.trim())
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
    cardNotice.value = null
    if (errors.email || errors.password) {
      const id = errors.email ? 'signup-email' : 'signup-password'
      nextTick(() => document.getElementById(id)?.focus())
      return
    }
    emit('submit', event, { email: email.value.trim(), password: password.value })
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
        @submit.prevent="signUp"
      >
        <PageHeader
          :title="copy.signUpTitle"
          size="large"
        />

        <Alert
          v-if="cardNotice"
          :key="cardNotice.label"
          :severity="cardNotice.severity"
          size="small"
        >
          {{ cardNotice.label }}
        </Alert>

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
            @click="(event: MouseEvent) => emit('provider-click', event, provider.id)"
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
