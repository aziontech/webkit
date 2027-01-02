<script setup lang="ts">
  import OauthConsentCard from '../parts/oauth-consent-card.vue'
  import SignInFrame from '../parts/sign-in-frame.vue'
  import { oauthClient, oauthScopes, signedInAccount } from '../sample'
</script>

<template>
  <SignInFrame>
    <OauthConsentCard
      :client="oauthClient"
      :account="signedInAccount"
      :scopes="oauthScopes"
      authorized-apps-href="https://example.com/account/authorized-apps"
    />
  </SignInFrame>
</template>
