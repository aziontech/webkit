<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import PageHeader from '@aziontech/ui/page-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import { signUpEmail } from './auth-sign-in.sample'
  import { fillEmail, resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'

  export interface CheckInboxProps {
    /** The address the verification link went to; empty, the sample address. */
    email?: string
    /** Another link is being sent: Resend email spins; when it ends the card confirms the new link. */
    loading?: boolean
    /** Where the product mark leads. */
    homeHref?: string
    /** Where the Documentation button leads. */
    docsHref?: string
    /** Where Return to sign in leads. */
    signInHref?: string
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: Partial<SignInCopy>
  }

  const props = withDefaults(defineProps<CheckInboxProps>(), {
    email: '',
    loading: false,
    homeHref: '/home',
    docsHref: '/docs',
    signInHref: '/login',
    labels: () => ({})
  })

  const emit = defineEmits<{
    resend: [event: MouseEvent, email: string]
  }>()

  const { locale } = useLocale()
  const copy = computed<SignInCopy>(() => ({
    ...resolveSignInCopy(locale.value),
    ...props.labels
  }))

  const address = computed(() => props.email || signUpEmail)
  const resent = ref(false)

  watch(
    () => props.loading,
    (now, before) => {
      if (before && !now) resent.value = true
    }
  )

  const resend = (event: MouseEvent) => {
    resent.value = false
    emit('resend', event, address.value)
  }
</script>

<template>
  <SignInFrame
    data-block="auth/auth-sign-in"
    :home-href="homeHref"
    :docs-href="docsHref"
    :labels="copy"
  >
    <div class="flex w-full flex-col items-center">
      <Card
        class="w-full max-w-(--container-sm)"
        :padded="false"
      >
        <template #default>
          <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-lg)">
            <PageHeader
              size="large"
              :title="copy.sentTitle"
              :description="copy.verifySent(address)"
            />

            <Alert
              v-if="resent"
              severity="success"
              size="small"
              :label="fillEmail(copy.resent, address)"
            />

            <div class="flex items-center gap-(--spacing-xs)">
              <p class="text-body-sm text-(--text-default)">{{ copy.didNotReceive }}</p>
              <Button
                type="button"
                :label="copy.resendEmail"
                variant="link"
                :loading="loading"
                @click="resend"
              />
            </div>

            <Button
              :label="copy.returnToSignIn"
              variant="secondary"
              size="large"
              class="w-full"
              :href="signInHref"
            />
          </div>
        </template>
      </Card>
    </div>
  </SignInFrame>
</template>
