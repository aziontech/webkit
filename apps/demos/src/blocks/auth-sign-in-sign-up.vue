<script setup lang="ts">
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { resolveSignInCopy } from './auth-sign-in.sign-in-copy'
  import type { SignInProvider, SignInValues } from './auth-sign-in.vue'
  import SignInFooter from './auth-sign-in-sign-in-footer.vue'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'
  import SignUpCard, { type SignUpCardProps } from './auth-sign-in-sign-up-card.vue'

  interface SignUpProps extends SignUpCardProps {
    /** Where the product mark leads. */
    homeHref?: string
    /** Where the Documentation button leads. */
    docsHref?: string
    /** Where the Sign in link leads. */
    signInHref?: string
  }

  withDefaults(defineProps<SignUpProps>(), {
    defaultEmail: '',
    error: '',
    loading: false,
    homeHref: '/home',
    docsHref: '/docs',
    signInHref: '/login'
  })

  const emit = defineEmits<{
    'provider-click': [event: MouseEvent, provider: SignInProvider]
    submit: [event: Event, values: SignInValues]
  }>()

  const { locale } = useLocale()
  const copy = computed(() => resolveSignInCopy(locale.value))
</script>

<template>
  <SignInFrame
    data-block="auth/auth-sign-in"
    :home-href="homeHref"
    :docs-href="docsHref"
    :labels="copy"
  >
    <SignUpCard
      :default-email="defaultEmail"
      :error="error"
      :loading="loading"
      @provider-click="(event, provider) => emit('provider-click', event, provider)"
      @submit="(event, values) => emit('submit', event, values)"
    />
    <SignInFooter
      :prompt="copy.haveAccount"
      :link-label="copy.signIn"
      :link-href="signInHref"
      :terms="copy"
    />
  </SignInFrame>
</template>
