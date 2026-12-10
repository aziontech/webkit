<script setup lang="ts">
  import DetailEnvironment from '../detail-environment.vue'
  import { sampleEnvironment } from '../sample'

  const environment = {
    ...sampleEnvironment,
    name: 'preview',
    id: '4417219',
    deploymentSetting: null,
    ipAllowlist: [],
    branchTracking: null,
    description: ''
  }
</script>

<template>
  <DetailEnvironment
    :environment="environment"
    :deployments="[]"
    :domains="[]"
  />
</template>
