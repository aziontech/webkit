<script setup lang="ts">
  import { sampleLargeUploads } from '../sample'
  import StateProjectIntake from '../state-project-intake.vue'
</script>

<template>
  <StateProjectIntake :uploads="sampleLargeUploads" />
</template>
