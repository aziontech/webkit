<script setup lang="ts">
  import OauthConsentCard from '../parts/oauth-consent-card.vue'
  import SignInFrame from '../parts/sign-in-frame.vue'
</script>

<template>
  <SignInFrame>
    <OauthConsentCard authorized-apps-href="https://example.com/account/authorized-apps" />
  </SignInFrame>
</template>
