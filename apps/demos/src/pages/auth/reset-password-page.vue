<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Link from '@aziontech/ui/link'
  import { nextTick, onMounted, onScopeDispose, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import EmailField from '../../blocks/auth-sign-in-email-field.vue'
  import SignInFrame from '../../blocks/auth-sign-in-sign-in-frame.vue'
  import AuthCodeCard from '../../components/auth-code-card.vue'
  import AuthNewPasswordField from '../../components/auth-new-password-field.vue'
  import AuthStepCard from '../../components/auth-step-card.vue'
  import {
    ACCOUNT_CODE_COPY,
    answerCode,
    emailError,
    markPasswordUpdated,
    passwordError
  } from '../../lib/account-code'
  import { answerLater, AUTH_PATHS } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const CODE_HANDOFF = 1000

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const step = ref<'request' | 'code' | 'password'>('request')
  const email = ref(String(route.query.email ?? ''))
  const emailMessage = ref('')
  const requesting = ref(false)

  const code = ref('')
  const codeError = ref('')
  const handingOff = ref(false)
  let handoff: ReturnType<typeof setTimeout> | undefined

  const password = ref('')
  const passwordMessage = ref('')
  const resetting = ref(false)

  onScopeDispose(() => clearTimeout(handoff))

  const focus = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  onMounted(() => focus('reset-email'))

  watch(code, (next) => {
    if (next) codeError.value = ''
  })

  const request = async () => {
    if (requesting.value) return
    emailMessage.value = emailError(email.value)
    if (emailMessage.value) {
      focus('reset-email')
      return
    }
    requesting.value = true
    await answerLater(true)
    requesting.value = false
    code.value = ''
    step.value = 'code'
  }

  const openPassword = () => {
    handingOff.value = true
    handoff = setTimeout(() => {
      handingOff.value = false
      step.value = 'password'
      focus('reset-password')
    }, CODE_HANDOFF)
  }

  const cancelHandoff = () => {
    clearTimeout(handoff)
    handingOff.value = false
  }

  const openRequest = () => {
    cancelHandoff()
    step.value = 'request'
    focus('reset-email')
  }

  const reset = async () => {
    if (resetting.value) return
    passwordMessage.value = passwordError(password.value)
    if (passwordMessage.value) {
      focus('reset-password')
      return
    }
    resetting.value = true
    const accepted = await answerCode(code.value)
    if (!accepted) {
      resetting.value = false
      code.value = ''
      codeError.value = ACCOUNT_CODE_COPY.invalidCode
      step.value = 'code'
      return
    }
    markPasswordUpdated()
    router.push({ path: AUTH_PATHS.twoStep, query: { email: email.value.trim() } })
  }
</script>

<template>
  <SignInFrame
    home-href="/"
    docs-href="/docs"
  >
    <template v-if="step === 'request'">
      <AuthStepCard :title="ACCOUNT_CODE_COPY.resetTitle">
        <template #description>{{ ACCOUNT_CODE_COPY.resetDescription }}</template>
        <form
          class="flex flex-col gap-(--spacing-lg)"
          novalidate
          :aria-busy="requesting || undefined"
          @submit.prevent="request"
        >
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="requesting"
          >
            <legend class="sr-only">{{ ACCOUNT_CODE_COPY.resetTitle }}</legend>
            <EmailField
              id="reset-email"
              v-model="email"
              name="email"
              :label="ACCOUNT_CODE_COPY.email"
              autocomplete="email"
              :error="emailMessage"
              @update:model-value="emailMessage = ''"
            />
          </fieldset>
          <Button
            type="submit"
            :label="ACCOUNT_CODE_COPY.sendCode"
            variant="primary"
            size="large"
            class="w-full"
            :loading="requesting"
          />
        </form>
      </AuthStepCard>
    </template>

    <AuthCodeCard
      v-else-if="step === 'code'"
      v-model="code"
      :email="email.trim()"
      :lead="ACCOUNT_CODE_COPY.resetLead"
      :submit-label="ACCOUNT_CODE_COPY.continue"
      :error="codeError"
      :checking="handingOff"
      @submit="openPassword"
      @use-different-email="openRequest"
    />

    <AuthStepCard
      v-else
      :title="ACCOUNT_CODE_COPY.newPasswordTitle"
    >
      <form
        class="flex flex-col gap-(--spacing-lg)"
        novalidate
        :aria-busy="resetting || undefined"
        @submit.prevent="reset"
      >
        <fieldset
          class="m-0 flex min-w-0 flex-col border-0 p-0"
          :disabled="resetting"
        >
          <legend class="sr-only">{{ ACCOUNT_CODE_COPY.newPasswordTitle }}</legend>
          <AuthNewPasswordField
            id="reset-password"
            v-model="password"
            :label="ACCOUNT_CODE_COPY.newPassword"
            :error="passwordMessage"
            @update:model-value="passwordMessage = ''"
          />
        </fieldset>
        <Button
          type="submit"
          :label="ACCOUNT_CODE_COPY.resetPassword"
          variant="primary"
          size="large"
          class="w-full"
          :loading="resetting"
        />
      </form>
    </AuthStepCard>

    <span class="pt-(--spacing-md) text-body-sm">
      <Link
        inline
        :href="AUTH_PATHS.signIn"
        >{{ ACCOUNT_CODE_COPY.backToSignIn }}</Link
      >
    </span>
  </SignInFrame>
</template>
