<script setup lang="ts">
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import MfaCodeCard, { type MfaCodeCardProps } from './auth-sign-in-mfa-code-card.vue'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'

  export interface MfaCodeProps extends MfaCodeCardProps {
    /** Where the product mark leads. */
    homeHref?: string
    /** Where the Documentation button leads. */
    docsHref?: string
  }

  const props = withDefaults(defineProps<MfaCodeProps>(), {
    account: '',
    otherAccountHref: '/login',
    labels: () => ({}),
    homeHref: '/home',
    docsHref: '/docs'
  })

  const emit = defineEmits<{
    verified: [code: string]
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
      :labels="labels"
      @verified="(code) => emit('verified', code)"
    />
  </SignInFrame>
</template>
