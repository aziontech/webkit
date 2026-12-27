<script setup lang="ts">
  import CreateDeployTemplate from '../create-deploy-template.vue'
  import { sampleAccount, sampleTemplate } from '../sample'
</script>

<template>
  <CreateDeployTemplate
    :template="sampleTemplate"
    :account="sampleAccount"
  />
</template>
