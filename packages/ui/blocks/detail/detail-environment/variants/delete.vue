<script setup lang="ts">
  import DetailEnvironment from '../detail-environment.vue'
  import { sampleEnvironmentPage } from '../sample'
</script>

<template>
  <DetailEnvironment
    v-bind="sampleEnvironmentPage"
    tab="settings"
    :delete-open="true"
  />
</template>
