<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Link from '@aziontech/ui/link'
  import { computed, nextTick, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import SignInFrame from '../../blocks/auth-sign-in-sign-in-frame.vue'
  import AuthCodeCard from '../../components/auth-code-card.vue'
  import AuthNewPasswordField from '../../components/auth-new-password-field.vue'
  import AuthSignUpTerms from '../../components/auth-sign-up-terms.vue'
  import AuthStepCard from '../../components/auth-step-card.vue'
  import { ACCOUNT_CODE_COPY, answerCode, passwordError } from '../../lib/account-code'
  import { answerLater, AUTH_PATHS } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const email = computed(() => String(route.query.email ?? ''))

  const step = ref<'code' | 'details'>('code')
  const code = ref('')
  const codeError = ref('')
  const checking = ref(false)
  const codeCard = ref<InstanceType<typeof AuthCodeCard> | null>(null)

  const name = ref('')
  const password = ref('')
  const creating = ref(false)
  const errors = reactive({ name: '', password: '' })

  watch(code, (next) => {
    if (next) codeError.value = ''
  })

  const verify = async (value: string) => {
    checking.value = true
    const accepted = await answerCode(value)
    checking.value = false
    if (!accepted) {
      codeError.value = ACCOUNT_CODE_COPY.invalidCode
      code.value = ''
      codeCard.value?.focus()
      return
    }
    step.value = 'details'
    nextTick(() => document.getElementById('signup-name')?.focus())
  }

  const create = async () => {
    if (creating.value) return
    errors.name = name.value.trim() ? '' : ACCOUNT_CODE_COPY.nameRequired
    errors.password = passwordError(password.value)
    if (errors.name || errors.password) {
      const id = errors.name ? 'signup-name' : 'signup-password'
      nextTick(() => document.getElementById(id)?.focus())
      return
    }
    creating.value = true
    await answerLater(true)
    router.push('/app/onboarding')
  }

  const useDifferentEmail = () =>
    router.push({ path: AUTH_PATHS.signUp, query: { email: email.value } })
</script>

<template>
  <SignInFrame
    home-href="/"
    docs-href="/docs"
  >
    <AuthCodeCard
      v-if="step === 'code'"
      ref="codeCard"
      v-model="code"
      :email="email"
      :lead="ACCOUNT_CODE_COPY.signUpLead"
      :submit-label="ACCOUNT_CODE_COPY.verify"
      :error="codeError"
      :checking="checking"
      @submit="verify"
      @use-different-email="useDifferentEmail"
    />

    <AuthStepCard
      v-else
      :title="ACCOUNT_CODE_COPY.finishTitle"
    >
      <form
        class="flex flex-col gap-(--spacing-lg)"
        novalidate
        :aria-busy="creating || undefined"
        @submit.prevent="create"
      >
        <fieldset
          class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
          :disabled="creating"
        >
          <legend class="sr-only">{{ ACCOUNT_CODE_COPY.finishTitle }}</legend>
          <Field
            required
            :invalid="!!errors.name"
          >
            <Field.Label for="signup-name">{{ ACCOUNT_CODE_COPY.fullName }}</Field.Label>
            <Input
              id="signup-name"
              v-model="name"
              name="name"
              size="large"
              autocomplete="name"
              class="w-full"
              :invalid="!!errors.name"
              @update:model-value="errors.name = ''"
            />
            <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
          </Field>

          <AuthNewPasswordField
            id="signup-password"
            v-model="password"
            :label="ACCOUNT_CODE_COPY.password"
            :error="errors.password"
            @update:model-value="errors.password = ''"
          />
        </fieldset>

        <Button
          type="submit"
          :label="ACCOUNT_CODE_COPY.createAccount"
          variant="primary"
          size="large"
          class="w-full"
          :loading="creating"
        />
      </form>
    </AuthStepCard>

    <AuthSignUpTerms />

    <span
      v-if="step === 'code'"
      class="pt-(--spacing-md) text-body-sm"
    >
      <Link
        inline
        :href="AUTH_PATHS.signUp"
        >{{ ACCOUNT_CODE_COPY.otherSignUpOptions }}</Link
      >
    </span>
  </SignInFrame>
</template>
