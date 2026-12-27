<script setup lang="ts">
  import AccountPaymentMethodCard from '../account-payment-method-card.vue'
  import { sampleCard } from '../sample'
</script>

<template>
  <AccountPaymentMethodCard
    :card="sampleCard"
    editing
    error="The card was declined, so the payment method was not changed. Check the number or use another card."
  />
</template>
