<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import MfaCode from '../../blocks/auth-sign-in-mfa-code.vue'
  import { answerLater, AUTH_PATHS, SIGNED_IN_PATH } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const account = computed(() => String(route.query.email ?? ''))

  const enter = async () => {
    await answerLater(true)
    router.push(SIGNED_IN_PATH)
  }
</script>

<template>
  <MfaCode
    class="max-h-(--demo-viewport-height)"
    :account="account"
    :other-account-href="AUTH_PATHS.signIn"
    home-href="/"
    docs-href="/docs"
    @verified="enter"
  />
</template>
