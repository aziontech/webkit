<script setup lang="ts">
  import AccountUserProfile from '../account-user-profile.vue'
  import { useSampleProfile } from '../sample-requests'

  const { page, on } = useSampleProfile()
</script>

<template>
  <AccountUserProfile
    v-bind="page"
    active-tab="notifications"
    v-on="on"
  />
</template>
