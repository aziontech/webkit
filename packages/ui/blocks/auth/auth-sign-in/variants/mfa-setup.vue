<script setup lang="ts">
  import MfaSetupCard from '../parts/mfa-setup-card.vue'
  import SignInFrame from '../parts/sign-in-frame.vue'
  import { mfaAccount, mfaSetupKey, recoveryCodes } from '../sample'
</script>

<template>
  <SignInFrame>
    <MfaSetupCard
      :account="mfaAccount"
      :setup-key="mfaSetupKey"
      :recovery-codes="recoveryCodes"
    />
  </SignInFrame>
</template>
