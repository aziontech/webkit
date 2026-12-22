<script setup lang="ts">
  import DetailTicket from '../detail-ticket.vue'
  import { sampleNow, sampleSolvedActivity, sampleTicket } from '../sample'

  const ticket = { ...sampleTicket, status: 'Solved' as const, slaDueAt: null }
</script>

<template>
  <DetailTicket
    :ticket="ticket"
    :activity="sampleSolvedActivity"
    :now="sampleNow"
  />
</template>
