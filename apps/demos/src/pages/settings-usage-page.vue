<script setup lang="ts">
  import { useRouter } from 'vue-router'

  import { sampleLimits, samplePlan } from '../blocks/account-usage.sample'
  import AccountUsage from '../blocks/account-usage.vue'

  const router = useRouter()
</script>

<template>
  <AccountUsage
    :limits="sampleLimits"
    :plan="samplePlan"
    @change-plan="router.push('/console/settings/billing')"
  />
</template>
