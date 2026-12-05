<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PageHeader from '@aziontech/ui/page-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { resolveSignInCopy } from '../../blocks/auth-sign-in.sign-in-copy'
  import { newPasswordError } from '../../blocks/auth-sign-in.sign-in-rules'
  import AuthCard from '../../blocks/auth-sign-in-auth-card.vue'
  import PasswordField from '../../blocks/auth-sign-in-password-field.vue'
  import SignInFooter from '../../blocks/auth-sign-in-sign-in-footer.vue'
  import SignInFrame from '../../blocks/auth-sign-in-sign-in-frame.vue'
  import SignInNotice from '../../blocks/auth-sign-in-sign-in-notice.vue'
  import {
    answerLater,
    AUTH_PATHS,
    fillInvitation,
    findInvitation,
    resolveInviteCopy,
    SIGNED_IN_PATH
  } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const { locale } = useLocale()
  const signInCopy = computed(() => resolveSignInCopy(locale.value))
  const copy = computed(() => resolveInviteCopy(locale.value))

  const invitation = computed(() => findInvitation(String(route.params.token ?? '')))

  const heading = computed(() => {
    const current = invitation.value
    if (!current) return { title: '', description: '' }
    return {
      title: fillInvitation(copy.value.title, current),
      description: current.expired ? '' : fillInvitation(copy.value.description, current)
    }
  })

  const expiredNotice = computed(() =>
    invitation.value?.expired
      ? {
          severity: 'warning' as const,
          label: fillInvitation(copy.value.expired, invitation.value)
        }
      : null
  )

  const name = ref('')
  const password = ref('')
  const errors = reactive({ name: '', password: '' })
  const accepting = ref(false)

  const focusField = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const accept = async () => {
    if (accepting.value) return
    errors.name = name.value.trim() ? '' : copy.value.nameRequired
    errors.password = newPasswordError(password.value, signInCopy.value)
    if (errors.name || errors.password) {
      focusField(errors.name ? 'invite-name' : 'invite-password')
      return
    }
    accepting.value = true
    await answerLater(true)
    accepting.value = false
    router.push(SIGNED_IN_PATH)
  }
</script>

<template>
  <SignInFrame
    home-href="/"
    docs-href="/docs"
    :labels="signInCopy"
  >
    <AuthCard>
      <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)">
        <PageHeader
          size="large"
          :title="heading.title"
          :description="heading.description"
        />

        <SignInNotice
          v-if="expiredNotice"
          :notice="expiredNotice"
          :retry-label="signInCopy.retry"
          :loading="false"
        />

        <Button
          v-if="expiredNotice"
          :label="copy.returnToSignIn"
          variant="secondary"
          size="large"
          class="w-full"
          :href="AUTH_PATHS.signIn"
        />

        <form
          v-else
          class="flex flex-col gap-(--spacing-lg)"
          :aria-label="copy.form"
          :aria-busy="accepting || undefined"
          novalidate
          @submit.prevent="accept"
        >
          <fieldset
            class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
            :disabled="accepting"
          >
            <legend class="sr-only">{{ copy.form }}</legend>

            <Field
              required
              :invalid="!!errors.name"
            >
              <Field.Label for="invite-name">{{ copy.name }}</Field.Label>
              <Input
                id="invite-name"
                v-model="name"
                name="name"
                size="large"
                autocomplete="name"
                class="w-full"
                @update:model-value="errors.name = ''"
              />
              <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
            </Field>

            <PasswordField
              id="invite-password"
              v-model="password"
              name="password"
              :label="signInCopy.password"
              autocomplete="new-password"
              :placeholder="signInCopy.createPassword"
              :error="errors.password"
              show-requirements
              @update:model-value="errors.password = ''"
            />
          </fieldset>

          <Button
            :label="copy.accept"
            variant="primary"
            size="large"
            class="w-full"
            type="submit"
            :loading="accepting"
          />
        </form>
      </div>
    </AuthCard>

    <SignInFooter
      v-if="!expiredNotice"
      :prompt="copy.haveAccount"
      :link-label="copy.signIn"
      :link-href="AUTH_PATHS.signIn"
      :terms="signInCopy"
    />
  </SignInFrame>
</template>
