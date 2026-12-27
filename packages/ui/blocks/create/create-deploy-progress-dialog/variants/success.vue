<script setup lang="ts">
  import CreateDeployProgressDialog from '../create-deploy-progress-dialog.vue'
  import { sampleDeployedItems, sampleResourceName } from '../sample'
</script>

<template>
  <CreateDeployProgressDialog
    :items="sampleDeployedItems"
    :resource-name="sampleResourceName"
  />
</template>
