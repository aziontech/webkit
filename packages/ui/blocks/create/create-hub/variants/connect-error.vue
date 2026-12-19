<script setup lang="ts">
  import CreateHub from '../create-hub.vue'
  import { sampleTemplates } from '../sample'
</script>

<template>
  <CreateHub
    :templates="sampleTemplates"
    connect-error="GitHub didn't connect. The authorization window closed before GitHub answered."
  />
</template>
