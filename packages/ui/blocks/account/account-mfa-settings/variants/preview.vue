<script setup lang="ts">
  import AccountMfaSettings from '../account-mfa-settings.vue'
  import { useSampleMfaSettings } from '../sample-requests'

  const { page, on } = useSampleMfaSettings()
</script>

<template>
  <AccountMfaSettings
    v-bind="page"
    v-on="on"
  />
</template>
