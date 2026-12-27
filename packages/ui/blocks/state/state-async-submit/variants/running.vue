<script setup lang="ts">
  import { sampleRunningSteps, sampleService } from '../sample'
  import StateAsyncSubmit from '../state-async-submit.vue'
</script>

<template>
  <StateAsyncSubmit
    :service="sampleService"
    loading
    :steps="sampleRunningSteps"
  />
</template>
