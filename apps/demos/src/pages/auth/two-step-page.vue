<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import MfaCode from '../../blocks/auth-sign-in-mfa-code.vue'
  import { ACCOUNT_CODE_COPY, takePasswordUpdated } from '../../lib/account-code'
  import { answerLater, AUTH_PATHS, SIGNED_IN_PATH } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const account = computed(() => String(route.query.email ?? ''))

  const enter = async () => {
    await answerLater(true)
    await router.push(SIGNED_IN_PATH)
    if (takePasswordUpdated()) {
      toast.success(ACCOUNT_CODE_COPY.passwordUpdated, {
        description: ACCOUNT_CODE_COPY.otherSessionsSignedOut
      })
    }
  }
</script>

<template>
  <MfaCode
    :account="account"
    :other-account-href="AUTH_PATHS.signIn"
    home-href="/"
    docs-href="/docs"
    @verified="enter"
  />
</template>
