<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Link from '@aziontech/ui/link'
  import Separator from '@aziontech/ui/separator'
  import { nextTick, onMounted, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import type { SignInProvider } from '../../blocks/auth-sign-in.vue'
  import EmailField from '../../blocks/auth-sign-in-email-field.vue'
  import SignInFrame from '../../blocks/auth-sign-in-sign-in-frame.vue'
  import AuthSignUpTerms from '../../components/auth-sign-up-terms.vue'
  import AuthStepCard from '../../components/auth-step-card.vue'
  import { ACCOUNT_CODE_COPY, emailError } from '../../lib/account-code'
  import { answerLater, AUTH_PATHS } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const email = ref(String(route.query.email ?? ''))
  const error = ref('')
  const loading = ref(false)
  const pendingProvider = ref<SignInProvider | ''>('')

  const providers: { id: SignInProvider; label: string; icon: string }[] = [
    { id: 'google', label: ACCOUNT_CODE_COPY.continueWithGoogle, icon: 'az-color az-google' },
    { id: 'github', label: ACCOUNT_CODE_COPY.continueWithGithub, icon: 'az az-github' }
  ]

  const focusEmail = () => nextTick(() => document.getElementById('signup-email')?.focus())

  onMounted(focusEmail)

  const submit = async () => {
    if (loading.value || pendingProvider.value) return
    error.value = emailError(email.value)
    if (error.value) {
      focusEmail()
      return
    }
    loading.value = true
    await answerLater(true)
    loading.value = false
    router.push({ path: AUTH_PATHS.verify, query: { email: email.value.trim() } })
  }

  const continueWith = async (provider: SignInProvider) => {
    if (loading.value || pendingProvider.value) return
    pendingProvider.value = provider
    await answerLater(true)
    pendingProvider.value = ''
    router.push('/app/onboarding')
  }
</script>

<template>
  <SignInFrame
    home-href="/"
    docs-href="/docs"
  >
    <AuthStepCard :title="ACCOUNT_CODE_COPY.signUpTitle">
      <div class="flex flex-col gap-(--spacing-sm)">
        <Button
          v-for="provider in providers"
          :key="provider.id"
          type="button"
          :label="provider.label"
          variant="outline"
          size="large"
          :icon="provider.icon"
          class="w-full"
          :loading="pendingProvider === provider.id"
          :disabled="loading || (!!pendingProvider && pendingProvider !== provider.id)"
          @click="continueWith(provider.id)"
        />
      </div>

      <Separator :label="ACCOUNT_CODE_COPY.or" />

      <form
        class="flex flex-col gap-(--spacing-lg)"
        novalidate
        :aria-busy="loading || undefined"
        @submit.prevent="submit"
      >
        <fieldset
          class="m-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="loading"
        >
          <legend class="sr-only">{{ ACCOUNT_CODE_COPY.signUpTitle }}</legend>
          <EmailField
            id="signup-email"
            v-model="email"
            name="email"
            :label="ACCOUNT_CODE_COPY.email"
            autocomplete="email"
            :error="error"
            @update:model-value="error = ''"
          />
        </fieldset>
        <Button
          type="submit"
          :label="ACCOUNT_CODE_COPY.continue"
          variant="primary"
          size="large"
          class="w-full"
          :loading="loading"
          :disabled="!!pendingProvider"
        />
      </form>
    </AuthStepCard>

    <AuthSignUpTerms />

    <p class="flex items-center justify-center gap-(--spacing-xs) pt-(--spacing-md) text-body-sm">
      <span class="text-(--text-default)">{{ ACCOUNT_CODE_COPY.haveAccount }}</span>
      <Link
        inline
        :href="AUTH_PATHS.signIn"
        >{{ ACCOUNT_CODE_COPY.signIn }}</Link
      >
    </p>
  </SignInFrame>
</template>
