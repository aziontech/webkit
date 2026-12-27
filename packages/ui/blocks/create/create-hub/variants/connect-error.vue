<script setup lang="ts">
  import CreateHub from '../create-hub.vue'
  import { sampleAccountName, sampleTemplates } from '../sample'
</script>

<template>
  <CreateHub
    :templates="sampleTemplates"
    :account-name="sampleAccountName"
    connect-error="GitHub didn't connect. The authorization window closed before GitHub answered."
  />
</template>
