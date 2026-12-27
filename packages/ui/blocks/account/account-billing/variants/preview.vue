<script setup lang="ts">
  import AccountBilling from '../account-billing.vue'
  import { useSampleBilling } from '../sample-requests'

  const { page, on } = useSampleBilling()
</script>

<template>
  <AccountBilling
    v-bind="page"
    v-on="on"
  />
</template>
