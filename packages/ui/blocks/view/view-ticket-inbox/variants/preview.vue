<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { sampleAgents, sampleNow, sampleTicketsOf, sampleViews } from '../sample'
  import ViewTicketInbox from '../view-ticket-inbox.vue'

  const viewKey = ref('my-open')
  const tickets = computed(() => sampleTicketsOf(viewKey.value))
</script>

<template>
  <ViewTicketInbox
    v-model:view-key="viewKey"
    :tickets="tickets"
    :views="sampleViews"
    :agents="sampleAgents"
    :now="sampleNow"
  />
</template>
