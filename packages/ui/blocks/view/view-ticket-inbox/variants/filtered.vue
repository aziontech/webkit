<script setup lang="ts">
  import type { PropertyFilterQuery } from '@aziontech/ui/use-collection'

  import { sampleAgents, sampleNow, sampleTicketsOf, sampleViews } from '../sample'
  import ViewTicketInbox from '../view-ticket-inbox.vue'

  const query: PropertyFilterQuery = {
    tokens: [{ propertyKey: 'channel', operator: '=', value: 'Phone' }],
    operation: 'and'
  }
</script>

<template>
  <ViewTicketInbox
    :tickets="sampleTicketsOf('my-open')"
    :views="sampleViews"
    :agents="sampleAgents"
    :now="sampleNow"
    :default-query="query"
  />
</template>
