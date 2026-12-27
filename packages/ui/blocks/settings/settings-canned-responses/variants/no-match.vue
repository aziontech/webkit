<script setup lang="ts">
  import type { PropertyFilterQuery } from '@aziontech/ui/use-collection'

  import { sampleNow, samplePlaceholders, sampleResponses } from '../sample'
  import SettingsCannedResponses from '../settings-canned-responses.vue'

  const query: PropertyFilterQuery = {
    tokens: [
      { propertyKey: 'folder', operator: '=', value: 'Billing' },
      { propertyKey: 'visibility', operator: '=', value: 'personal' }
    ],
    operation: 'and'
  }
</script>

<template>
  <SettingsCannedResponses
    :responses="sampleResponses"
    :placeholders="samplePlaceholders"
    :now="sampleNow"
    :default-query="query"
  />
</template>
