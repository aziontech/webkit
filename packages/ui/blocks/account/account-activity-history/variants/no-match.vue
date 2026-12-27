<script setup lang="ts">
  import AccountActivityHistory from '../account-activity-history.vue'
  import { sampleEvents, sampleNow } from '../sample'
</script>

<template>
  <AccountActivityHistory
    :events="sampleEvents"
    :now="sampleNow"
    default-text="kubernetes"
  />
</template>
