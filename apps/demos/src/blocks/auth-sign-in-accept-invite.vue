<script setup lang="ts">
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick } from 'vue'

  import { type InviteCopy, resolveInviteCopy } from './auth-sign-in.invite-copy'
  import { resolveSignInCopy, type SignInCopy } from './auth-sign-in.sign-in-copy'
  import AcceptInviteCard, {
    type AcceptInviteValues,
    type AuthInvitation
  } from './auth-sign-in-accept-invite-card.vue'
  import RequestMissingCard from './auth-sign-in-request-missing-card.vue'
  import SignInFooter from './auth-sign-in-sign-in-footer.vue'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'

  /** The invite screen's copy, with the frame and terms strings it shares with sign in; pass any key to translate or reword it over the locale default. */
  export type AcceptInviteLabels = Partial<
    InviteCopy &
      Pick<
        SignInCopy,
        'console' | 'home' | 'documentation' | 'agreeStart' | 'terms' | 'and' | 'privacy'
      >
  >

  export interface AcceptInviteProps {
    /** The invitation the link resolved to; left out, the screen says the invitation was not found. */
    invitation?: AuthInvitation
    /** Accepting is in flight: the fieldset locks, the form is busy and Accept invitation spins. */
    loading?: boolean
    /** Why accepting failed, shown as a danger notice with Try again; empty shows none. */
    error?: string
    /** Where the product mark leads. */
    homeHref?: string
    /** Where the Documentation button leads. */
    docsHref?: string
    /** Where Sign in and Return to sign in lead. */
    signInHref?: string
    /** The terms of service page. */
    termsHref?: string
    /** The privacy policy page. */
    privacyHref?: string
    /** Focus the name field when the screen mounts. */
    autofocus?: boolean
    /** Copy that replaces the locale's defaults, key by key. */
    labels?: AcceptInviteLabels
  }

  const props = withDefaults(defineProps<AcceptInviteProps>(), {
    invitation: undefined,
    loading: false,
    error: '',
    homeHref: '/home',
    docsHref: '/docs',
    signInHref: '/login',
    termsHref: 'https://example.com/terms',
    privacyHref: 'https://example.com/privacy',
    autofocus: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    accept: [event: Event, values: AcceptInviteValues]
  }>()

  const { locale } = useLocale()
  const sharedKeys = [
    'console',
    'home',
    'documentation',
    'agreeStart',
    'terms',
    'and',
    'privacy'
  ] as const
  const signInCopy = computed<SignInCopy>(() => {
    const shared = sharedKeys.filter((key) => props.labels[key] !== undefined)
    return {
      ...resolveSignInCopy(locale.value),
      ...Object.fromEntries(shared.map((key) => [key, props.labels[key]]))
    }
  })
  const copy = computed<InviteCopy>(() => ({ ...resolveInviteCopy(locale.value), ...props.labels }))

  useEntryFocus(() => {
    if (!props.autofocus || !props.invitation || props.invitation.expired) return
    nextTick(() => document.getElementById('invite-name')?.focus())
  })
</script>

<template>
  <SignInFrame
    data-block="auth/auth-sign-in"
    :home-href="homeHref"
    :docs-href="docsHref"
    :labels="signInCopy"
  >
    <RequestMissingCard
      v-if="!invitation"
      :title="copy.missingTitle"
      :description="copy.missing"
      :action-label="copy.returnToSignIn"
      :action-href="signInHref"
    />
    <AcceptInviteCard
      v-else
      :invitation="invitation"
      :loading="loading"
      :error="error"
      :sign-in-href="signInHref"
      :labels="labels"
      @accept="(event, values) => emit('accept', event, values)"
    />

    <SignInFooter
      v-if="invitation && !invitation.expired"
      :prompt="copy.haveAccount"
      :link-label="copy.signIn"
      :link-href="signInHref"
      :terms="signInCopy"
      :terms-href="termsHref"
      :privacy-href="privacyHref"
    />
  </SignInFrame>
</template>
