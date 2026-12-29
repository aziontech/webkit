<script setup lang="ts">
  import AccountSsoSettings from '../account-sso-settings.vue'
  import { sampleDomainPending, samplePage } from '../sample'
</script>

<template>
  <AccountSsoSettings
    v-bind="samplePage"
    :domain="sampleDomainPending"
    :test="{ status: 'pending' }"
  />
</template>
