<script setup lang="ts">
  import AccountUsers from '../account-users.vue'
  import { useSampleUsers } from '../sample-requests'

  const { page, on } = useSampleUsers()
</script>

<template>
  <AccountUsers
    v-bind="page"
    default-edit-role-id="u-2"
    v-on="on"
  />
</template>
