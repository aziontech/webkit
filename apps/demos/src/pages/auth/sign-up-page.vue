<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import type { SignInProvider, SignInValues } from '../../blocks/auth-sign-in.vue'
  import SignUp from '../../blocks/auth-sign-in-sign-up.vue'
  import { answerLater, AUTH_PATHS, DEMO_ACCOUNT } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const router = useRouter()
  useInAppLinks()

  const loading = ref(false)

  const verify = async (email: string) => {
    loading.value = true
    await answerLater(true)
    loading.value = false
    router.push({ path: AUTH_PATHS.verify, query: { email } })
  }

  const signUp = (_event: Event, values: SignInValues) => verify(values.email)

  const signUpWith = (_event: MouseEvent, _provider: SignInProvider) => verify(DEMO_ACCOUNT)
</script>

<template>
  <SignUp
    class="max-h-(--demo-viewport-height)"
    :loading="loading"
    home-href="/"
    docs-href="/docs"
    :sign-in-href="AUTH_PATHS.signIn"
    @submit="signUp"
    @provider-click="signUpWith"
  />
</template>
