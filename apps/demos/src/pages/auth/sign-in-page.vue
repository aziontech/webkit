<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import AuthSignIn, {
    type SignInFailure,
    type SignInProvider,
    type SignInStep,
    type SignInValues
  } from '../../blocks/auth-sign-in.vue'
  import { answerLater, answerSignIn, AUTH_PATHS, DEMO_ACCOUNT } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const router = useRouter()
  useInAppLinks()

  const step = ref<SignInStep>('email')
  const email = ref('')
  const loading = ref(false)
  const error = ref<SignInFailure | ''>('')

  watch(step, (next, previous) => {
    if (next !== 'reset') return
    step.value = previous
    router.push({
      path: AUTH_PATHS.forgotPassword,
      query: email.value ? { email: email.value } : {}
    })
  })

  const signIn = async (_event: Event, values: SignInValues) => {
    loading.value = true
    error.value = ''
    const failure = await answerSignIn(values)
    loading.value = false
    if (failure) error.value = failure
    else router.push({ path: AUTH_PATHS.twoStep, query: { email: values.email } })
  }

  const signInWith = async (_event: MouseEvent, _provider: SignInProvider) => {
    loading.value = true
    error.value = ''
    await answerLater(true)
    loading.value = false
    router.push({ path: AUTH_PATHS.twoStep, query: { email: DEMO_ACCOUNT } })
  }
</script>

<template>
  <AuthSignIn
    v-model:step="step"
    :loading="loading"
    :error="error"
    home-href="/"
    docs-href="/docs"
    :sign-up-href="AUTH_PATHS.signUp"
    @continue="(_event, address) => (email = address)"
    @submit="signIn"
    @provider-click="signInWith"
  />
</template>
