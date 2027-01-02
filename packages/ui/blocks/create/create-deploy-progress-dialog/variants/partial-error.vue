<script setup lang="ts">
  import CreateDeployProgressDialog from '../create-deploy-progress-dialog.vue'
  import { samplePartialItems, sampleResourceName } from '../sample'
</script>

<template>
  <CreateDeployProgressDialog
    :items="samplePartialItems"
    :resource-name="sampleResourceName"
  />
</template>
