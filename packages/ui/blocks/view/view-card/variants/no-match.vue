<script setup lang="ts">
  import { sampleApplications } from '../sample'
  import ViewCard from '../view-card.vue'
</script>

<template>
  <ViewCard
    :applications="sampleApplications"
    default-text="kubernetes"
  />
</template>
