<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import type { AuthCodeFailure } from '../../blocks/auth-sign-in.use-code-check'
  import MfaCode from '../../blocks/auth-sign-in-mfa-code.vue'
  import type { MfaCodeValue } from '../../blocks/auth-sign-in-mfa-code-card.vue'
  import { answerLater, AUTH_PATHS, SIGNED_IN_PATH } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const account = computed(() => String(route.query.email ?? ''))
  const loading = ref(false)
  const error = ref<AuthCodeFailure | ''>('')
  const verified = ref(false)

  const failureOf = (code: string): AuthCodeFailure | '' =>
    /^0+$/.test(code) ? 'rejected' : /^9+$/.test(code) ? 'unreachable' : ''

  const verify = async (_event: Event, value: MfaCodeValue) => {
    loading.value = true
    error.value = ''
    const failure = await answerLater(failureOf(value.code))
    loading.value = false
    error.value = failure
    if (failure) return
    verified.value = true
    router.push(SIGNED_IN_PATH)
  }
</script>

<template>
  <MfaCode
    class="max-h-(--demo-viewport-height)"
    :account="account"
    :other-account-href="AUTH_PATHS.signIn"
    :loading="loading"
    :error="error"
    :verified="verified"
    home-href="/"
    docs-href="/docs"
    @verify="verify"
  />
</template>
