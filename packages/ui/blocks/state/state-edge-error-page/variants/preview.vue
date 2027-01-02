<script setup lang="ts">
  import { sampleEdgeRequest } from '../sample'
  import StateEdgeErrorPage from '../state-edge-error-page.vue'
</script>

<template>
  <StateEdgeErrorPage v-bind="sampleEdgeRequest" />
</template>
