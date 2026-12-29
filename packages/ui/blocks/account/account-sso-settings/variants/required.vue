<script setup lang="ts">
  import AccountSsoSettings from '../account-sso-settings.vue'
  import { samplePage } from '../sample'
</script>

<template>
  <AccountSsoSettings
    v-bind="samplePage"
    required
  />
</template>
