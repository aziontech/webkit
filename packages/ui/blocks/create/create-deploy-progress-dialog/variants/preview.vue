<script setup lang="ts">
  import CreateDeployProgressDialog from '../create-deploy-progress-dialog.vue'
  import { sampleResourceName, sampleRunningItems } from '../sample'
</script>

<template>
  <CreateDeployProgressDialog
    :items="sampleRunningItems"
    :resource-name="sampleResourceName"
  />
</template>
