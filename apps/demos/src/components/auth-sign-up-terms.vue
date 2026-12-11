<script setup lang="ts">
  import Link from '@aziontech/ui/link'

  import { ACCOUNT_CODE_COPY } from '../lib/account-code'

  export interface AuthSignUpTermsProps {
    /** The terms of service page. */
    termsHref?: string
    /** The privacy policy page. */
    privacyHref?: string
  }

  withDefaults(defineProps<AuthSignUpTermsProps>(), {
    termsHref: 'https://example.com/terms',
    privacyHref: 'https://example.com/privacy'
  })
</script>

<template>
  <p class="w-full max-w-(--container-sm) text-center text-body-sm text-(--text-muted)">
    <span class="block">{{ ACCOUNT_CODE_COPY.agreeStart }}</span>
    <Link
      inline
      :href="termsHref"
      target="_blank"
      >{{ ACCOUNT_CODE_COPY.terms }}</Link
    >
    {{ ACCOUNT_CODE_COPY.and }}
    <Link
      inline
      :href="privacyHref"
      target="_blank"
      >{{ ACCOUNT_CODE_COPY.privacy }}</Link
    >
  </p>
</template>
