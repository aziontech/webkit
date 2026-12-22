<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import PageHeader from '@aziontech/ui/page-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import { signUpEmail } from './auth-sign-in.sample'
  import { fillCopy, resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import { type CardNotice, signUpFailureNotice } from './auth-sign-in.sign-in-rules'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'
  import SignInNotice from './auth-sign-in-sign-in-notice.vue'
  import type { SignUpFailure } from './auth-sign-in-sign-up-card.vue'

  export interface CheckInboxProps {
    /** The address the verification link went to; empty, the sample address. */
    email?: string
    /** Another link is being sent: Resend email spins; when it ends with no error the card confirms the new link. */
    loading?: boolean
    /** Why the last resend failed, a kind or a message, shown with Try again. */
    error?: Exclude<SignUpFailure, 'email-taken'> | (string & {})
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
    error: '',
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
  const outcome = (): CardNotice | null =>
    props.error
      ? signUpFailureNotice(props.error, copy.value)
      : {
          severity: 'success',
          label: fillCopy(copy.value.resent, { email: address.value })
        }

  const cardNotice = ref<CardNotice | null>(props.error ? outcome() : null)

  watch(
    () => props.loading,
    (now, before) => {
      if (before && !now) cardNotice.value = outcome()
    }
  )
  watch(
    () => props.error,
    (next) => {
      if (next) cardNotice.value = outcome()
      else if (cardNotice.value?.retry && !props.loading) cardNotice.value = null
    }
  )

  const requestResend = (event: MouseEvent) => emit('resend', event, address.value)

  const resend = (event: MouseEvent) => {
    cardNotice.value = null
    requestResend(event)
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
              :description="fillCopy(copy.verifySent, { address })"
            />

            <SignInNotice
              v-if="cardNotice"
              :key="cardNotice.label"
              :notice="cardNotice"
              :retry-label="copy.retry"
              :loading="loading"
              @retry="requestResend"
            />

            <p class="text-body-sm text-(--text-default)">
              {{ copy.didNotReceive }}
              <Button
                type="button"
                :label="copy.resendEmail"
                variant="link"
                inline
                :loading="loading"
                @click="resend"
              />
            </p>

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
