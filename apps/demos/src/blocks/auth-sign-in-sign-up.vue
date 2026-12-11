<script setup lang="ts">
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import type { SignInProvider, SignInValues } from './auth-sign-in.vue'
  import SignInFooter from './auth-sign-in-sign-in-footer.vue'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'
  import SignUpCard, { type SignUpCardProps } from './auth-sign-in-sign-up-card.vue'

  export interface SignUpProps extends SignUpCardProps {
    /** Where the product mark leads. */
    homeHref?: string
    /** Where the Documentation button leads. */
    docsHref?: string
    /** Where the Sign in link leads. */
    signInHref?: string
    /** The terms of service page. */
    termsHref?: string
    /** The privacy policy page. */
    privacyHref?: string
  }

  const props = withDefaults(defineProps<SignUpProps>(), {
    defaultEmail: '',
    error: '',
    loading: false,
    labels: () => ({}),
    homeHref: '/home',
    docsHref: '/docs',
    signInHref: '/login',
    termsHref: 'https://example.com/terms',
    privacyHref: 'https://example.com/privacy'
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
      :labels="labels"
      @provider-click="(event, provider) => emit('provider-click', event, provider)"
      @submit="(event, values) => emit('submit', event, values)"
    />
    <SignInFooter
      :prompt="copy.haveAccount"
      :link-label="copy.signIn"
      :link-href="signInHref"
      :terms="copy"
      :terms-href="termsHref"
      :privacy-href="privacyHref"
    />
  </SignInFrame>
</template>
