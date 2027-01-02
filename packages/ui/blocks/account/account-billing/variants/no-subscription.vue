<script setup lang="ts">
  import AccountBilling from '../account-billing.vue'
  import { samplePaymentInformation, sampleUpdatedAt } from '../sample'
</script>

<template>
  <AccountBilling
    :subscription="null"
    :invoices="[]"
    :payment-methods="[]"
    :payment-information="samplePaymentInformation"
    :updated-at="sampleUpdatedAt"
  />
</template>
