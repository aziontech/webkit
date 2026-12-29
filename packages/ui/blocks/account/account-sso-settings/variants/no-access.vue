<script setup lang="ts">
  import AccountSsoSettings from '../account-sso-settings.vue'
</script>

<template>
  <AccountSsoSettings :error="{ status: 403, detail: 'Forbidden' }" />
</template>
