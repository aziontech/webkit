<script setup lang="ts">
  import DetailTicket from '../detail-ticket.vue'
  import { sampleSolvedActivity, sampleTicket, sampleTicketPage } from '../sample'

  const ticket = { ...sampleTicket, status: 'Solved' as const, slaDueAt: null }
</script>

<template>
  <DetailTicket
    v-bind="sampleTicketPage"
    :ticket="ticket"
    :activity="sampleSolvedActivity"
  />
</template>
