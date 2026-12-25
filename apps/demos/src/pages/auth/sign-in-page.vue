<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { type RouteLocationNormalizedLoaded, useRoute, useRouter } from 'vue-router'

  import AuthSignIn, {
    type SignInFailure,
    type SignInNoticeKind,
    type SignInProvider,
    type SignInStep,
    type SignInValues
  } from '../../blocks/auth-sign-in.vue'
  import {
    answerLater,
    answerSignIn,
    AUTH_PATHS,
    DEMO_ACCOUNT,
    EXPIRED_TOKEN
  } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const STEP_PATHS: Record<SignInStep, string> = {
    email: AUTH_PATHS.signIn,
    password: AUTH_PATHS.signIn,
    reset: AUTH_PATHS.forgotPassword,
    sent: AUTH_PATHS.forgotPassword,
    'new-password': AUTH_PATHS.resetPassword
  }

  const linkExpired = (location: RouteLocationNormalizedLoaded) =>
    location.path === AUTH_PATHS.resetPassword && location.query.token === EXPIRED_TOKEN

  const stepOf = (location: RouteLocationNormalizedLoaded): SignInStep => {
    if (linkExpired(location) || location.path === AUTH_PATHS.forgotPassword) return 'reset'
    if (location.path === AUTH_PATHS.resetPassword) return 'new-password'
    return 'email'
  }

  const step = ref<SignInStep>(stepOf(route))
  const loading = ref(false)
  const error = ref<SignInFailure | ''>('')
  const notice = ref<SignInNoticeKind | ''>(linkExpired(route) ? 'link-expired' : '')

  watch(step, (next) => {
    if (STEP_PATHS[next] !== route.path) router.replace(STEP_PATHS[next])
  })

  watch(
    () => route.fullPath,
    () => {
      const ours = Object.values(STEP_PATHS).includes(route.path)
      if (!ours || STEP_PATHS[step.value] === route.path) return
      step.value = stepOf(route)
      error.value = ''
      notice.value = linkExpired(route) ? 'link-expired' : ''
    }
  )

  const startRequest = () => {
    loading.value = true
    error.value = ''
    notice.value = ''
  }

  const signIn = async (_event: Event, values: SignInValues) => {
    startRequest()
    const failure = await answerSignIn(values)
    loading.value = false
    if (failure) error.value = failure
    else router.push({ path: AUTH_PATHS.twoStep, query: { email: values.email || DEMO_ACCOUNT } })
  }

  const signInWith = async (_event: MouseEvent, _provider: SignInProvider) => {
    startRequest()
    await answerLater(true)
    loading.value = false
    router.push({ path: AUTH_PATHS.twoStep, query: { email: DEMO_ACCOUNT } })
  }

  const resetPassword = async () => {
    startRequest()
    await answerLater(true)
    loading.value = false
    step.value = 'password'
    notice.value = 'password-updated'
  }
</script>

<template>
  <AuthSignIn
    class="max-h-(--demo-viewport-height)"
    v-model:step="step"
    :loading="loading"
    :error="error"
    :notice="notice"
    home-href="/"
    docs-href="/docs"
    :sign-up-href="AUTH_PATHS.signUp"
    @submit="signIn"
    @provider-click="signInWith"
    @password-reset="resetPassword"
  />
</template>
