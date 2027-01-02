<script setup lang="ts">
  import CreateTicket from '../create-ticket.vue'
  import { sampleCreated, sampleDirectory } from '../sample'
</script>

<template>
  <CreateTicket
    v-bind="sampleDirectory"
    :created="sampleCreated"
  />
</template>
