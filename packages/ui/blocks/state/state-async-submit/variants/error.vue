<script setup lang="ts">
  import { sampleError, sampleFailedSteps, sampleService } from '../sample'
  import StateAsyncSubmit from '../state-async-submit.vue'
</script>

<template>
  <StateAsyncSubmit
    :service="sampleService"
    :error="sampleError"
    error-summary="The routing rules were refused."
    :steps="sampleFailedSteps"
  />
</template>
