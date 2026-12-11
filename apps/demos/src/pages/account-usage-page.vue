<script setup lang="ts">
  import { useRouter } from 'vue-router'

  import AccountUsage from '../blocks/account-usage.vue'

  const router = useRouter()
</script>

<template>
  <AccountUsage @change-plan="router.push('/app/account/billing/change-plan')" />
</template>
