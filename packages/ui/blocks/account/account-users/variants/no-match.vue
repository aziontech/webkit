<script setup lang="ts">
  import AccountUsers from '../account-users.vue'
</script>

<template>
  <AccountUsers
    :default-query="{ tokens: [{ operator: ':', value: 'kubernetes' }], operation: 'and' }"
  />
</template>
