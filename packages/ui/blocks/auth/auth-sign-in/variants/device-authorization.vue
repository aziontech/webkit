<script setup lang="ts">
  import DeviceAuthorizationCard from '../parts/device-authorization-card.vue'
  import SignInFrame from '../parts/sign-in-frame.vue'
  import { deviceRequest, deviceScopes, signedInAccount } from '../sample'
</script>

<template>
  <SignInFrame>
    <DeviceAuthorizationCard
      :request="deviceRequest"
      :account="signedInAccount"
      :scopes="deviceScopes"
    />
  </SignInFrame>
</template>
