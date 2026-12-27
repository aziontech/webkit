<script setup lang="ts">
  import AccountMfaSettings from '../account-mfa-settings.vue'
  import { sampleMembers } from '../sample'
</script>

<template>
  <AccountMfaSettings
    :members="sampleMembers"
    required
  />
</template>
