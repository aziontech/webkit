<script setup lang="ts">
  import AccountBilling from '../account-billing.vue'
  import { useSampleBilling } from '../sample-requests'

  const { page, on } = useSampleBilling()
</script>

<template>
  <AccountBilling
    v-bind="page"
    tab="payment-methods"
    v-on="on"
  />
</template>
