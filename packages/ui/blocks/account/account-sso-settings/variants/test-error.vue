<script setup lang="ts">
  import AccountSsoSettings from '../account-sso-settings.vue'
  import { samplePage, sampleTestFailed } from '../sample'
</script>

<template>
  <AccountSsoSettings
    v-bind="samplePage"
    :test="sampleTestFailed"
  />
</template>
