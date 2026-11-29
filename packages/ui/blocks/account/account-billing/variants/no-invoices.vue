<script setup lang="ts">
  import AccountBilling, { type BillingSubscription } from '../account-billing.vue'

  const newSubscription: BillingSubscription = {
    plan: 'Pro',
    startedAt: new Date(Date.UTC(2026, 10, 3)),
    nextChargeAt: new Date(Date.UTC(2026, 11, 3)),
    nextChargeAmount: 25
  }
</script>

<template>
  <AccountBilling
    :invoices="[]"
    :subscription="newSubscription"
  />
</template>
