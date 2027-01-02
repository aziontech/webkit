<script setup lang="ts">
  import AccountUserProfile from '../account-user-profile.vue'
  import { useSampleProfile } from '../sample-requests'

  const { page, on } = useSampleProfile()
  page.securityPolicy = {
    ...page.securityPolicy,
    ssoManaged: true,
    ssoProvider: 'Okta',
    mfaEnabled: true,
    mfaEnforced: true
  }
</script>

<template>
  <AccountUserProfile
    v-bind="page"
    active-tab="security"
    v-on="on"
  />
</template>
