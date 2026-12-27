<script setup lang="ts">
  import CreateTicket from '../create-ticket.vue'
  import { sampleDirectory } from '../sample'
</script>

<template>
  <CreateTicket v-bind="sampleDirectory" />
</template>
