<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import PageHeader from '@aziontech/ui/page-header'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, onScopeDispose, ref } from 'vue'

  import { fillEmail, resolveSignInCopy } from './auth-sign-in.sign-in-copy'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'

  interface CheckInboxProps {
    /** The address the verification link went to. */
    email: string
    /** Where the product mark leads. */
    homeHref?: string
    /** Where the Documentation button leads. */
    docsHref?: string
    /** Where Return to sign in leads. */
    signInHref?: string
  }

  const props = withDefaults(defineProps<CheckInboxProps>(), {
    homeHref: '/home',
    docsHref: '/docs',
    signInHref: '/login'
  })

  const emit = defineEmits<{
    resend: [email: string]
  }>()

  const { locale } = useLocale()
  const copy = computed(() => resolveSignInCopy(locale.value))

  const resending = ref(false)
  const resent = ref(false)
  let resendTimer: ReturnType<typeof setTimeout> | undefined

  onScopeDispose(() => clearTimeout(resendTimer))

  const resend = () => {
    resending.value = true
    resent.value = false
    emit('resend', props.email)
    clearTimeout(resendTimer)
    resendTimer = setTimeout(() => {
      resending.value = false
      resent.value = true
    }, 600)
  }
</script>

<template>
  <SignInFrame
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
              :description="fillEmail(copy.verifyDescription, email)"
            />

            <Alert
              v-if="resent"
              severity="success"
              size="small"
              :label="fillEmail(copy.resent, email)"
            />

            <div class="flex items-center gap-(--spacing-xs)">
              <p class="text-body-sm text-(--text-default)">{{ copy.didNotReceive }}</p>
              <Button
                type="button"
                :label="copy.resendEmail"
                variant="link"
                :loading="resending"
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
