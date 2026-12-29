<script setup lang="ts">
  import AccountSsoSettings from '../account-sso-settings.vue'
  import { sampleServiceProvider } from '../sample'
</script>

<template>
  <AccountSsoSettings
    :service-provider="sampleServiceProvider"
    editing
  />
</template>
