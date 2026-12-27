<script setup lang="ts">
  import { sampleService } from '../sample'
  import StateAsyncSubmit from '../state-async-submit.vue'
</script>

<template>
  <StateAsyncSubmit :service="sampleService" />
</template>
