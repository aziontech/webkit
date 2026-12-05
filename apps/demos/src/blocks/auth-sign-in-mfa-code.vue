<script setup lang="ts">
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { resolveSignInCopy } from './auth-sign-in.sign-in-copy'
  import MfaCodeCard, { type MfaCodeCardProps } from './auth-sign-in-mfa-code-card.vue'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'

  interface MfaCodeProps extends MfaCodeCardProps {
    /** Where the product mark leads. */
    homeHref?: string
    /** Where the Documentation button leads. */
    docsHref?: string
  }

  withDefaults(defineProps<MfaCodeProps>(), {
    otherAccountHref: '/login',
    homeHref: '/home',
    docsHref: '/docs'
  })

  const emit = defineEmits<{
    verified: [code: string]
  }>()

  const { locale } = useLocale()
  const copy = computed(() => resolveSignInCopy(locale.value))
</script>

<template>
  <SignInFrame
    :home-href="homeHref"
    :docs-href="docsHref"
    :labels="copy"
  >
    <MfaCodeCard
      :account="account"
      :other-account-href="otherAccountHref"
      @verified="(code) => emit('verified', code)"
    />
  </SignInFrame>
</template>
