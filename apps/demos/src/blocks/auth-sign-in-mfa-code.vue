<script setup lang="ts">
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { mfaAccount } from './auth-sign-in.sample'
  import { resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import MfaCodeCard, { type MfaCodeCardProps, type MfaCodeValue } from './auth-sign-in-mfa-code-card.vue'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'

  export interface MfaCodeProps extends MfaCodeCardProps {
    /** Where the product mark leads. */
    homeHref?: string
    /** Where the Documentation button leads. */
    docsHref?: string
  }

  const props = withDefaults(defineProps<MfaCodeProps>(), {
    account: mfaAccount,
    otherAccountHref: '/login',
    loading: false,
    error: '',
    verified: false,
    labels: () => ({}),
    homeHref: '/home',
    docsHref: '/docs'
  })

  const emit = defineEmits<{
    verify: [event: Event, value: MfaCodeValue]
  }>()

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))
</script>

<template>
  <SignInFrame
    data-block="auth/auth-sign-in"
    :home-href="homeHref"
    :docs-href="docsHref"
    :labels="copy"
  >
    <MfaCodeCard
      :account="account"
      :other-account-href="otherAccountHref"
      :loading="loading"
      :error="error"
      :verified="verified"
      :labels="labels"
      @verify="(event, value) => emit('verify', event, value)"
    />
  </SignInFrame>
</template>
