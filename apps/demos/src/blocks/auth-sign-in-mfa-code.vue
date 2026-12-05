<script setup lang="ts">
  import MfaCodeCard from './auth-sign-in-mfa-code-card.vue'
  import SignInFrame from './auth-sign-in-sign-in-frame.vue'
</script>

<template>
  <SignInFrame>
    <MfaCodeCard />
  </SignInFrame>
</template>
