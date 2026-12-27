<script setup lang="ts">
  import CreateTicket from '../create-ticket.vue'
  import { sampleDirectory } from '../sample'
</script>

<template>
  <CreateTicket
    :account-name="sampleDirectory.accountName"
    loading
  />
</template>
