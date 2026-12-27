<script setup lang="ts">
  import { sampleDeployment, sampleService } from '../sample'
  import StateAsyncSubmit from '../state-async-submit.vue'
</script>

<template>
  <StateAsyncSubmit
    :service="sampleService"
    :deployment="sampleDeployment"
  />
</template>
