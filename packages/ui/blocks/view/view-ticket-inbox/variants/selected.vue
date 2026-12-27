<script setup lang="ts">
  import { sampleAgents, sampleNow, sampleTicketsOf, sampleViews } from '../sample'
  import ViewTicketInbox from '../view-ticket-inbox.vue'
</script>

<template>
  <ViewTicketInbox
    :tickets="sampleTicketsOf('my-open')"
    :views="sampleViews"
    :agents="sampleAgents"
    :now="sampleNow"
    :default-selected-keys="['4812', '4821', '4833']"
  />
</template>
