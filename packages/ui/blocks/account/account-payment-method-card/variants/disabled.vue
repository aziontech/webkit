<script setup lang="ts">
  import AccountPaymentMethodCard from '../account-payment-method-card.vue'
  import { sampleCard } from '../sample'
</script>

<template>
  <AccountPaymentMethodCard
    :card="sampleCard"
    disabled
  />
</template>
