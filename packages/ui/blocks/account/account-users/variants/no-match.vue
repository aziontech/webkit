<script setup lang="ts">
  import AccountUsers from '../account-users.vue'
  import { useSampleUsers } from '../sample-requests'

  const { page, on } = useSampleUsers()
</script>

<template>
  <AccountUsers
    v-bind="page"
    :default-query="{ tokens: [{ operator: ':', value: 'kubernetes' }], operation: 'and' }"
    v-on="on"
  />
</template>
