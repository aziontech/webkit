<script setup lang="ts">
  import DetailTicket from '../detail-ticket.vue'
  import { sampleTicketPage } from '../sample'
</script>

<template>
  <DetailTicket v-bind="sampleTicketPage" />
</template>
