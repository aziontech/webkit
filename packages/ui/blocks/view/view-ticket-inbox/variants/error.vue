<script setup lang="ts">
  import { sampleViews } from '../sample'
  import ViewTicketInbox from '../view-ticket-inbox.vue'
</script>

<template>
  <ViewTicketInbox
    :views="sampleViews"
    error="The tickets could not be loaded. Nothing was changed; try again."
  />
</template>
