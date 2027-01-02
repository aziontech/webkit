<script setup lang="ts">
  import CreateWizard from '../create-wizard.vue'
  import { sampleWizard } from '../sample'
</script>

<template>
  <CreateWizard
    v-bind="sampleWizard"
    default-step="settings"
    default-policy="acme-production"
    :default-values="{ name: 'office-ranges' }"
  />
</template>
