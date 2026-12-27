<script setup lang="ts">
  import CreateTicket from '../create-ticket.vue'
  import { sampleDirectory } from '../sample'
</script>

<template>
  <CreateTicket
    v-bind="sampleDirectory"
    :default-values="{ subject: 'Invoice shows the wrong billing address', cc: ['finance team'] }"
    default-submitted
  />
</template>
