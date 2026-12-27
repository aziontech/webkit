<script setup lang="ts">
  import AccountUsers from '../account-users.vue'
  import { useSampleUsers } from '../sample-requests'

  const { page, on } = useSampleUsers()
</script>

<template>
  <AccountUsers
    v-bind="page"
    default-invite-open
    v-on="on"
  />
</template>
