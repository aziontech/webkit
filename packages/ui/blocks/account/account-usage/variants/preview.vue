<script setup lang="ts">
  import AccountUsage from '../account-usage.vue'
  import { sampleLimits, samplePlan } from '../sample'
</script>

<template>
  <AccountUsage
    :limits="sampleLimits"
    :plan="samplePlan"
  />
</template>
