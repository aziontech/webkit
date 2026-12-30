<script setup lang="ts">
  import AccountSsoSettings from '../account-sso-settings.vue'
  import { useSampleSsoSettings } from '../sample-requests'

  const { page, on } = useSampleSsoSettings()
</script>

<template>
  <AccountSsoSettings
    v-bind="page"
    v-on="on"
  />
</template>
