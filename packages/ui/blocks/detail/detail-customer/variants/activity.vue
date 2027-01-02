<script setup lang="ts">
  import DetailCustomer from '../detail-customer.vue'
  import { sampleCustomerPage } from '../sample'
</script>

<template>
  <DetailCustomer
    v-bind="sampleCustomerPage"
    tab="activity"
  />
</template>
