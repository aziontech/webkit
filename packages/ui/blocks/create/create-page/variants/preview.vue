<script setup lang="ts">
  import CreatePage from '../create-page.vue'
  import { sampleAccount } from '../sample'
</script>

<template>
  <CreatePage :account="sampleAccount" />
</template>
