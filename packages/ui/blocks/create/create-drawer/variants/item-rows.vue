<script setup lang="ts">
  import OriginsPage from '../parts/origins-page.vue'
  import { sampleOrigins } from '../sample'
</script>

<template>
  <OriginsPage :default-origins="sampleOrigins" />
</template>
