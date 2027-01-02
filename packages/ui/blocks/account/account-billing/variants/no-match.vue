<script setup lang="ts">
  import AccountBilling from '../account-billing.vue'
  import { useSampleBilling } from '../sample-requests'

  const { page, on } = useSampleBilling()
</script>

<template>
  <AccountBilling
    v-bind="page"
    tab="invoices"
    :default-query="{
      tokens: [{ propertyKey: 'status', operator: '=', value: 'overdue' }],
      operation: 'and'
    }"
    v-on="on"
  />
</template>
