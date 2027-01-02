<script setup lang="ts">
  import AccountUsers from '../account-users.vue'
  import { useSampleUsers } from '../sample-requests'

  const { page, on } = useSampleUsers()
  page.users = page.users.slice(0, 1)
</script>

<template>
  <AccountUsers
    v-bind="page"
    v-on="on"
  />
</template>
