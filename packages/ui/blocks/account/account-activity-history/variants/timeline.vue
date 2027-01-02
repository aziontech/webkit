<script setup lang="ts">
  import AccountActivityHistory from '../account-activity-history.vue'
  import { sampleHistory, sampleNow } from '../sample'
</script>

<template>
  <AccountActivityHistory
    view="timeline"
    :events="sampleHistory"
    :now="sampleNow"
  />
</template>
