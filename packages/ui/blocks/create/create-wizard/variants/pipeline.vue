<script setup lang="ts">
  import CreateWizard from '../create-wizard.vue'
  import { sampleStages, sampleWizard } from '../sample'

  const values = {
    name: 'office-ranges',
    items: '13335\n53331\n64512\n64513\n65001\n65002\n65010'
  }
</script>

<template>
  <CreateWizard
    v-bind="sampleWizard"
    default-step="review"
    default-policy="acme-staging"
    :default-values="values"
    :stages="sampleStages"
    loading
  />
</template>
