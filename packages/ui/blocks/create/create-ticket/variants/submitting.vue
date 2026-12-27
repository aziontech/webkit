<script setup lang="ts">
  import CreateTicket from '../create-ticket.vue'
  import { sampleDirectory, sampleValues } from '../sample'
</script>

<template>
  <CreateTicket
    v-bind="sampleDirectory"
    :default-values="sampleValues"
    submitting
  />
</template>
